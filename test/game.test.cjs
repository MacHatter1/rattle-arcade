'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
require('../game/levels.js')
require('../game/programs.js')
require('../game/engine.js')

const game = ArcadeEngine
const levels = ArcadeLevels
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8')
const source = read('src/lib.rt')

const expected = {
  neon: [256, 31], cargo: [81, 36], club: [50, 9], tower: [81, 8], pirate: [33, 16],
  beat: [32, 6], coral: [162, 72], race: [288, 12], budget: [5151, 820], core: [404, 29],
}

test('all native snippets and raw bytes match the committed source and digest', () => {
  assert.deepEqual(levels.map(level => level.id), Object.keys(expected))
  assert.deepEqual(Object.keys(ArcadePrograms), Object.keys(expected))
  assert.equal([...source.matchAll(/^pub fn /gm)].length, levels.length * 2)
  const bytes = createHash('sha256')
  for (const level of levels) {
    const pair = ArcadePrograms[level.id]
    for (const state of ['weak', 'fixed']) {
      const args = level.fields.map(f => f.name + ': u8').join(', ')
      assert.ok(pair[state].includes('pub fn ' + level.id + '_' + state + '(' + args + ') -> u8'))
      assert.ok(source.includes(pair[state]), 'Stale source for ' + level.id)
    }
    const table = Buffer.from(pair.table, 'base64')
    assert.equal(table.length, 2 * game.count(level))
    bytes.update(table)
  }
  assert.equal(bytes.digest('hex') + '  -\n', read('replay/expected.sha256'))
})

test('negative control changes only the implementation, leaving the strong contract intact', () => {
  const good = read('controls/good/src/lib.rt').trim()
  const bad = read('controls/bad/src/lib.rt').trim()
  assert.equal(good, ArcadePrograms.neon.fixed)
  assert.equal(bad, good.replace('{ 224 } else', '{ 0 } else'))
  assert.notEqual(good, bad)
  for (const folder of ['', 'controls/bad/', 'controls/good/', 'replay/']) {
    assert.doesNotMatch(read(folder + 'BUILD.bazel'), /(?:unproved|proved\s*=\s*False|axioms\s*=)/)
    assert.doesNotMatch(read(folder + 'proofs/Lib.antt'), /\?|axiom/)
  }
})

for (const level of levels) {
  test(level.id + ' • full input space and relation', () => {
    const seen = new Set()
    let counterexample
    let failures = 0
    const initial = game.start(level)
    const first = game.lookup(level, initial)
    assert.equal(first.weak, first.fixed, 'The first screen should be a positive control')
    for (const input of game.cases(level)) {
      const index = game.indexOf(level, input)
      assert.deepEqual(game.unpack(level, index), input)
      assert.ok(!seen.has(index))
      seen.add(index)
      const { weak, fixed } = game.lookup(level, input)
      assert.equal(fixed, level.expected(...input), 'Unexpected repaired output for ' + input)
      assert.ok(level.allows(input, weak), 'Original broke its own rule for ' + input)
      assert.ok(level.allows(input, fixed), 'Repair must imply weak rule for ' + input)
      if (weak !== fixed) {
        failures++
        counterexample ??= input
        assert.notEqual(level.format(input, weak), level.format(input, fixed))
      }
    }
    assert.deepEqual([seen.size, failures], expected[level.id])
    assert.deepEqual(game.summary(level), { total: seen.size, wrong: failures })
    assert.ok(counterexample)
    let passes = 0
    for (const repair of level.repairs) {
      const witness = game.testRepair(level, counterexample, repair)
      if (witness === null) {
        passes++
        // Independently check that the joint condition singles out just
        // the one expected output on each row of the catalog.
        for (const input of game.cases(level)) {
          const set = []
          for (let y = 0; y < 256; y++) if (level.allows(input, y) && repair.test(input, y)) set.push(y)
          assert.deepEqual(set, [game.lookup(level, input).fixed])
        }
      } else {
        const { input, output, kind } = witness
        assert.ok(game.valid(level, input))
        const accepts = level.allows(input, output) && repair.test(input, output)
        assert.equal(accepts, kind === 'accept')
        assert.equal(output === level.expected(...input), kind === 'reject')
      }
    }
    assert.equal(passes, 1)
  })
}

test('reject invalid input tuples and malformed shared URLs', () => {
  const neon = levels[0]
  const cargo = levels[1]
  assert.deepEqual(game.parseHash('#neon/255', levels), { level: neon, input: [255] })
  assert.deepEqual(game.parseHash('#cargo/9,1', levels), { level: cargo, input: [9, 1] })
  for (const hash of ['#cargo/9,,1', '#cargo/1,', '#cargo/1', '#cargo/0,1', '#cargo/9,123']) {
    assert.deepEqual(game.parseHash(hash, levels), { level: cargo, input: null })
  }
  for (const hash of ['', '#nope', '#<img>', '#cargo/-1,2', '#neon/10?score=10']) {
    assert.equal(game.parseHash(hash, levels), null)
  }
  for (const input of [null, {}, [1, 2], [], ['4'], [1.5], [-1], [256], [Infinity], [NaN]]) {
    assert.equal(game.valid(neon, input), false)
    assert.throws(() => game.lookup(neon, input), RangeError)
  }
  assert.throws(() => game.unpack(neon, 256), RangeError)
})

test('CSV export includes every case and no guessed contract evidence', () => {
  for (const level of levels) {
    const [header, ...rows] = game.csv(level).trimEnd().split('\r\n')
    const names = level.fields.map(field => field.name)
    assert.deepEqual(header.split(','), [...names, 'original', 'fixed', 'original_contract_holds', 'original_matches_intent'])
    assert.equal(rows.length, game.count(level))
    const failures = rows.filter(row => row.endsWith(',true,false'))
    assert.equal(failures.length, expected[level.id][1])
    for (const [i, row] of rows.entries()) {
      const values = game.unpack(level, i)
      const pair = game.lookup(level, values)
      assert.deepEqual(row.split(',').map(String), [...values, pair.weak, pair.fixed, true, pair.weak === pair.fixed].map(String))
    }
  }
})
