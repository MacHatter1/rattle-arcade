/* The browser runs finite lookups and relation checks. It never invokes a compiler. */
(() => {
  'use strict'

  const width = field => field.max - field.min + 1
  const count = level => level.fields.reduce((n, f) => n * width(f), 1)
  const start = level => level.fields.map(field => field.start)
  const valid = (level, input) => Array.isArray(input) && input.length === level.fields.length &&
    level.fields.every(({ min, max }, i) => Number.isInteger(input[i]) && input[i] >= min && input[i] <= max)

  function indexOf(level, input) {
    if (!valid(level, input)) throw new RangeError('Input outside the puzzle domain')
    return level.fields.reduce((n, field, i) => n * width(field) + input[i] - field.min, 0)
  }

  function unpack(level, n) {
    if (!Number.isInteger(n) || n < 0 || n >= count(level)) throw new RangeError('Unknown puzzle case')
    const result = Array(level.fields.length)
    for (let i = result.length - 1; i >= 0; i--) {
      const field = level.fields[i]
      result[i] = n % width(field) + field.min
      n = Math.floor(n / width(field))
    }
    return result
  }

  function *cases(level) {
    const size = count(level)
    for (let n = 0; n < size; n++) yield unpack(level, n)
  }

  function lookup(level, input) {
    const data = globalThis.ArcadePrograms[level.id]
    // Two consecutive bytes per input. The first belongs to the weak
    // function and the second to the repaired function.
    if (!data.bytes) data.bytes = atob(data.table)
    const pos = indexOf(level, input) * 2
    return { weak: data.bytes.charCodeAt(pos), fixed: data.bytes.charCodeAt(pos + 1) }
  }

  function witness(level, input, option) {
    const intended = level.expected(...input)
    const allows = y => level.allows(input, y) && option.test(input, y)
    if (!allows(intended)) return { input, output: intended, kind: 'reject' }
    const observed = lookup(level, input).weak
    if (observed !== intended && allows(observed)) return { input, output: observed, kind: 'accept' }
    for (let y = 0; y < 256; y++) {
      if (y !== intended && allows(y)) return { input, output: y, kind: 'accept' }
    }
    return null
  }

  // Try the player's own counterexample first. The winning condition is
  // exactness for every input/output, including outputs this code never emits.
  function testRepair(level, input, option) {
    const first = witness(level, input, option)
    if (first) return first
    for (const values of cases(level)) {
      const found = witness(level, values, option)
      if (found) return found
    }
    return null
  }

  function describe(level, input) {
    return level.fields.map(({ label, options }, i) =>
      label + ' ' + (options ? options[input[i]].toLowerCase() : input[i])
    ).join(', ')
  }

  function summary(level) {
    let wrong = 0
    for (const input of cases(level)) {
      const { weak, fixed } = lookup(level, input)
      if (weak !== fixed) wrong++
    }
    return { total: count(level), wrong }
  }

  function csv(level) {
    const fields = level.fields.map(field => field.name)
    const lines = [[...fields, 'original', 'fixed', 'original_contract_holds', 'original_matches_intent'].join(',')]
    for (const values of cases(level)) {
      const { weak, fixed } = lookup(level, values)
      lines.push([...values, weak, fixed, level.allows(values, weak), weak === level.expected(...values)].join(','))
    }
    return lines.join('\r\n') + '\r\n'
  }

  // Only a valid level and a complete tuple of unsigned integers can enter
  // through a shared link. A fragment never supplies code or completion state.
  function parseHash(hash, levels) {
    const m = /^#([a-z]+)(?:\/([0-9,]+))?$/.exec(hash)
    if (!m) return null
    const level = levels.find(item => item.id === m[1])
    if (!level) return null
    if (!m[2] || !/^\d+(,\d+)*$/.test(m[2])) return { level, input: null }
    const input = m[2].split(',').map(Number)
    return { level, input: valid(level, input) ? input : null }
  }

  globalThis.ArcadeEngine = {
    count, start, valid, indexOf, unpack, cases, lookup, testRepair, describe, summary, csv, parseHash,
  }
})()
