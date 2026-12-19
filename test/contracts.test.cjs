/* A deliberately small finite interpretation of exactly the notation in
 * these puzzles. This checks the link from the source to the game rules.
 * It is neither an AnTT checker nor a parser for general Rattle programs.
 * Unknown notation fails, and the source is never passed to eval(). */
'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')
require('../game/levels.js')
require('../game/engine.js')
require('../game/programs.js')

const operators = new Map([
  ['→', [1, (x, y) => !x || y]],
  ['⊎', [2, (x, y) => x || y]],
  ['×', [3, (x, y) => x && y]],
  ['≡', [4, (x, y) => x === y]],
  ['≤', [4, (x, y) => x <= y]],
  ['<', [4, (x, y) => x < y]],
  ['+', [5, (x, y) => x + y]],
  ['-', [5, (x, y) => Math.max(0, x - y)]],
  ['/', [6, (x, y) => Math.floor(x / y)]],
])

function interpret(text, names) {
  const parts = text.match(/\w+|[^\s\w]/gu)
  let index = 0

  function atom() {
    const token = parts[index++]
    if (token === '(') {
      const expr = parse()
      assert.equal(parts[index++], ')')
      return expr
    }
    if (token === 'cond') {
      const condition = atom(), yes = atom(), no = atom()
      return values => condition(values) ? yes(values) : no(values)
    }
    if (token === 'ltb') {
      const a = atom(), b = atom()
      return values => a(values) < b(values)
    }
    if (/^\d+$/.test(token)) {
      const number = Number(token)
      return () => number
    }
    assert.ok(names.includes(token), 'Unexpected contract term ' + token)
    const idx = names.indexOf(token)
    return values => values[idx]
  }

  function parse(min = 1) {
    let expr = atom()
    while (operators.has(parts[index])) {
      const [precedence, apply] = operators.get(parts[index])
      if (precedence < min) break
      const token = parts[index++]
      const left = expr
      const right = parse(token === '→' ? precedence : precedence + 1)
      expr = values => apply(left(values), right(values))
    }
    return expr
  }

  const expression = parse()
  assert.equal(index, parts.length, 'Unused term in ' + text)
  return expression
}

function compile(source, fields) {
  const requires = source.match(/requires \{ (.+) \}/)?.[1]
  const ensures = source.match(/ensures \{ (.+) \}/)[1]
  // The domains are products of individual byte bounds. Group each bound by
  // the variable it mentions, then compare all 256 possible values per axis.
  const limits = new Map(fields.map(field => [field.name, []]))
  for (const limit of requires?.split(' × ') || []) {
    const names = limit.match(/[a-z_]+/g)
    assert.equal(names.length, 1, 'Expected an independent input bound')
    const [name] = names
    limits.get(name).push(interpret(limit, [name]))
  }
  for (const field of fields) {
    for (let n = 0; n < 256; n++) {
      const accepts = limits.get(field.name).every(check => check([n]))
      assert.equal(accepts, n >= field.min && n <= field.max, 'Domain mismatch at ' + field.name + '=' + n)
    }
  }
  return interpret(ensures, [...fields.map(field => field.name), 'result'])
}

test('restricted contract model fails closed and uses natural-number subtraction', () => {
  assert.throws(() => interpret('unknown 7', []))
  assert.throws(() => interpret('x ≡ 1 missing', ['x']))
  assert.throws(() => interpret('x ≡ (3 + 2', ['x']))
  assert.equal(interpret('x - 3 ≡ 0', ['x'])([2]), true)
})

for (const level of ArcadeLevels) {
  test(level.id + ' • source predicates match the game for every byte output', () => {
    const pair = ArcadePrograms[level.id]
    const original = compile(pair.weak, level.fields)
    const stronger = compile(pair.fixed, level.fields)
    for (const input of ArcadeEngine.cases(level)) {
      const target = level.expected(...input)
      const values = [...input, 0]
      for (let y = 0; y < 256; y++) {
        values[input.length] = y
        assert.equal(original(values), level.allows(input, y))
        assert.equal(stronger(values), target === y)
      }
    }
  })
}
