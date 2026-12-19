/*
 * The player-facing rules. expected() is an independent model of intent.
 * allows() mirrors the weak AnTT postcondition. Choices add a predicate
 * to that postcondition. The engine enumerates the whole finite relation.
 */
(() => {
  'use strict'
  const range = (name, label, min, max, start) => ({ name, label, min, max, start })
  const toggle = (name, label, options, start) => ({ ...range(name, label, 0, 1, start), options })
  const same = (label, formula) => ({ label, test: (inputs, y) => y === formula(...inputs) })
  const rule = (label, test) => ({ label, test })
  const number = (_, y) => String(y)

  globalThis.ArcadeLevels = [
    {
      id: 'neon', name: 'Neon blackout', difficulty: 'Easy',
      mission: 'The city should match your brightness setting up to a limit of 224. Find a setting that makes it go dark instead.',
      promise: 'Brightness never exceeds 224.',
      hint: 'What happens when you ask for more light than the city can handle?',
      lesson: 'A ceiling also permits zero. A real limiter preserves values below the cap and clips everything above it.',
      fields: [range('signal', 'Brightness', 0, 255, 216)],
      allows: (_, y) => y <= 224,
      expected: x => Math.min(x, 224),
      format: number,
      repairs: [
        rule('Never exceed the requested brightness.', ([x], y) => y <= x),
        same('Use the smaller of the setting and 224.', x => Math.min(x, 224)),
        rule('Always leave at least one light on.', (_, y) => y > 0),
      ],
    },
    {
      id: 'cargo', name: 'Ghost cargo', difficulty: 'Easy',
      mission: 'Sort two crates from light to heavy. The loader puts the lighter weight first. Can you make a weight disappear?',
      promise: 'The second weight is at least the first.',
      hint: 'Make the red crate heavier than the blue one.',
      lesson: 'Two equal copies of the lighter weight are sorted. To preserve both weights, the second slot must hold the larger one.',
      fields: [range('red', 'Red crate', 1, 9, 3), range('blue', 'Blue crate', 1, 9, 7)],
      allows: ([r, b], y) => y >= Math.min(r, b),
      expected: (r, b) => Math.max(r, b),
      format: ([r, b], y) => Math.min(r, b) + ' → ' + y,
      repairs: [
        rule('Use either input in the second slot.', ([r, b], y) => y === r || y === b),
        rule('Make the second crate strictly heavier.', ([r, b], y) => y > Math.min(r, b)),
        same('Put the larger weight in the second slot.', (r, b) => Math.max(r, b)),
      ],
    },
    {
      id: 'club', name: 'Midnight club', difficulty: 'Easy',
      mission: 'Only guests aged 16 or older with a valid wristband may enter. Find someone who slips past the door.',
      promise: 'The gate opens only for ages 16 and up.',
      hint: 'Try a guest who meets the age limit but has no wristband.',
      lesson: 'An age check covers only half the entry policy. A complete rule opens the gate exactly when both checks pass.',
      fields: [range('age', 'Guest age', 0, 24, 18), toggle('band', 'Wristband', ['Missing', 'Valid'], 1)],
      allows: ([age], y) => y <= 1 && (y !== 1 || age >= 16),
      expected: (age, band) => Number(age >= 16 && band === 1),
      format: (_, y) => y ? 'Open' : 'Closed',
      repairs: [
        same('Open exactly for guests 16+ with a band.', (age, band) => age >= 16 ? band : 0),
        rule('Keep the gate closed if the band is missing.', ([, band], y) => band === 1 || y === 0),
        same('Let every guest with a band in.', (_, band) => band),
      ],
    },
    {
      id: 'tower', name: 'Tower drift', difficulty: 'Medium',
      mission: 'Move the lift one floor toward its destination, or stay put on arrival. Find a trip that takes a wrong turn.',
      promise: 'Stay on floors 0–8 and move at most one floor.',
      hint: 'What should happen when the requested floor is already under your feet? Try this above ground level.',
      lesson: 'A speed limit says nothing about direction. Specify each case, including the one where the lift has already arrived.',
      fields: [range('floor', 'Current floor', 0, 8, 5), range('target', 'Destination', 0, 8, 7)],
      allows: ([floor], y) => y <= 8 && Math.abs(y - floor) <= 1,
      expected: (floor, target) => floor + Math.sign(target - floor),
      format: (_, y) => 'Floor ' + y,
      repairs: [
        rule('Stay put whenever the lift is at its target.', ([f, t], y) => f !== t || y === t),
        same('Take one step toward the target, staying if there.', (f, t) => f === t ? f : f + (t > f ? 1 : -1)),
        rule('Always move exactly one floor.', ([f], y) => Math.abs(f - y) === 1),
      ],
    },
    {
      id: 'pirate', name: 'Pirate split', difficulty: 'Medium',
      mission: 'Two pirates share as much loot as possible in equal whole coins. Leave any spare in the chest. Can you spend more than you have?',
      promise: 'Neither pirate gets more than the entire haul.',
      hint: 'A pair of pirates can split an even haul exactly. Try a different count.',
      lesson: 'Checking each share in isolation misses overspending. Rounding down pays the largest equal shares the chest can afford.',
      fields: [range('coins', 'Coins in chest', 0, 32, 16)],
      allows: ([coins], y) => y <= coins,
      expected: coins => Math.floor(coins / 2),
      format: (_, y) => y + ' each',
      repairs: [
        rule('Require the two shares to spend every coin.', ([coins], y) => y * 2 === coins),
        rule('Pay no more than half to either pirate.', ([coins], y) => y * 2 <= coins),
        rule('After both payouts, leave zero or one coin.', ([coins], y) => coins - y * 2 === 0 || coins - y * 2 === 1),
      ],
    },
    {
      id: 'beat', name: 'Lost beat', difficulty: 'Medium',
      mission: 'Advance around an eight-step loop numbered 0 to 7. Find a jump where the sequencer drops a beat.',
      promise: 'The playhead stays on a step from 0 to 7.',
      hint: 'Cross the end of the loop with steps left to travel.',
      lesson: 'A valid position can still be the wrong step. Wrapping must keep the distance left over after a full loop.',
      fields: [range('beat', 'Start step', 0, 7, 3), range('steps', 'Jump size', 1, 4, 3)],
      allows: (_, y) => y < 8,
      expected: (beat, steps) => (beat + steps) % 8,
      format: (_, y) => 'Step ' + y,
      repairs: [
        same('Subtract eight from the sum if it reaches eight.', (b, s) => b + s < 8 ? b + s : b + s - 8),
        rule('Never land on the starting step.', ([b], y) => y !== b),
        rule('After wrapping, land before the starting step.', ([b, s], y) => b + s < 8 || y < b),
      ],
    },
    {
      id: 'coral', name: 'Coral courier', difficulty: 'Medium',
      mission: 'The courier quotes the distance to the requested island. Find a trip where it quotes the other island instead.',
      promise: 'The quote matches one of the two routes.',
      hint: 'Ask for the longer route. The courier has a taste for shortcuts.',
      lesson: 'Returning a real route does not connect it to the order. The contract must name the requested destination.',
      fields: [range('north', 'North distance', 1, 9, 3), range('south', 'South distance', 1, 9, 8), toggle('dest', 'Destination', ['North', 'South'], 0)],
      allows: ([n, s], y) => y === n || y === s,
      expected: (n, s, d) => [n, s][d],
      format: (_, y) => y + ' nm',
      repairs: [
        rule('Do not underquote the shorter route.', ([n, s], y) => y >= Math.min(n, s)),
        same('Use the distance of the selected island.', (n, s, d) => d ? s : n),
        rule('Never quote the distance to the other island.', ([n, s, d], y) => y !== (d ? n : s)),
      ],
    },
    {
      id: 'race', name: 'Photo finish', difficulty: 'Hard',
      mission: 'The faster racer wins. If times match, the defending champion keeps the cup. Can you award it to the wrong racer?',
      promise: 'The winner is no slower than the other racer.',
      hint: 'Try a tie with Blue defending the cup.',
      lesson: 'Both racers count as fastest in a tie. The extra rule must break the tie without overturning clear wins.',
      fields: [range('red', 'Red time', 1, 12, 6), range('blue', 'Blue time', 1, 12, 9), toggle('champ', 'Champion', ['Red', 'Blue'], 0)],
      allows: ([r, b], y) => y === 0 ? r <= b : y === 1 && b <= r,
      expected: (r, b, c) => r === b ? c : Number(b < r),
      format: (_, y) => y ? 'Blue' : 'Red',
      repairs: [
        rule('On equal times, award the cup to the champion.', ([r, b, c], y) => r !== b || y === c),
        same('Always award the cup to the champion.', (_, __, c) => c),
        rule('The winner must finish strictly earlier.', ([r, b], y) => y === 0 ? r < b : b < r),
      ],
    },
    {
      id: 'budget', name: 'Bot budget', difficulty: 'Hard',
      mission: 'Pay a request in full if it fits both limits. Otherwise pay zero. Make the bot spend over 100 credits in total.',
      promise: 'Each payment is at most 40 credits and never exceeds the request.',
      hint: 'Leave less than 40 credits in the budget. Then ask for a payment the bot would usually approve.',
      lesson: 'A per-call limit ignores earlier spending. Include the running total and require the full payment whenever both limits allow it.',
      fields: [range('spent', 'Already spent', 0, 100, 56), range('ask', 'New request', 0, 50, 30)],
      allows: ([, ask], y) => y <= 40 && y <= ask,
      expected: (spent, ask) => ask <= Math.min(40, 100 - spent) ? ask : 0,
      format: ([spent], y) => spent + y + ' total',
      repairs: [
        rule('Never let total spending pass 100.', ([s], y) => s + y <= 100),
        same('Pay as much as both limits allow.', (s, a) => Math.min(40, 100 - s, a)),
        same('Pay in full within both caps, otherwise pay zero.', (s, a) => a <= 40 && s + a <= 100 ? a : 0),
      ],
    },
    {
      id: 'core', name: 'Critical mass', difficulty: 'Hard',
      mission: 'The fan starts at 70°, stops at 40° and keeps its state in between. Override forces it on. Make it stop too soon.',
      promise: 'The fan runs at 70° or more and whenever override is on.',
      hint: 'Turn override off, start with a running fan and try a temperature between the thresholds.',
      lesson: 'Two thresholds prevent rapid cycling. The middle zone needs memory, so the contract must refer to the previous state.',
      fields: [range('heat', 'Temperature', 0, 100, 82), toggle('prior', 'Previous fan', ['Off', 'On'], 1), toggle('override_on', 'Override', ['Off', 'On'], 0)],
      allows: ([heat, , force], y) => y <= 1 && (heat < 70 && !force || y === 1),
      expected: (heat, prior, force) => Number(!!force || heat >= 70 || heat > 40 && !!prior),
      format: (_, y) => y ? 'Running' : 'Stopped',
      repairs: [
        rule('Whenever override is off, keep a running fan on.', ([, p, f], y) => f === 1 || !p || y === 1),
        same('Without override, stop at 40° or less and keep the prior state from 41° to 69°.', (h, p, f) => f || h >= 70 ? 1 : h <= 40 ? 0 : p),
        rule('Above 40°, the fan must always run.', ([h], y) => h <= 40 || y === 1),
      ],
    },
  ]
})()
