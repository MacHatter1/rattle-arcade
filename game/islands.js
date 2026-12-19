/* Stages 5–7. Treasure, a physical beat machine and a sea chart. */
(() => {
  'use strict'
  const { scenes, hash, ink, cream, lime, aqua, pink } = ArcadePixels
  const gold = '#ffd657'

  function palm({ line, poly, ellipse }, x, y, dir, h) {
    for (let i = 0; i < h; i++) {
      const dx = dir * (i * i * 0.004)
      line(x + dx, y - i, x + dx + 6, y - i, i % 8 < 2 ? '#432139' : '#874038')
      line(x + dx + 5, y - i, x + dx + 6, y - i, '#c07538')
    }
    const cx = x + dir * h * h * 0.004
    const cy = y - h
    for (let i = 0; i < 7; i++) {
      const theta = (i - 3) * 0.66 + dir * 0.1
      const len = h * (0.38 + hash(i + 291) * 0.16)
      const dx = Math.sin(theta) * len
      const dy = -Math.cos(theta) * len * 0.6
      const fx = Math.cos(theta) * h / 12
      const fy = Math.sin(theta) * h / 10
      poly([[cx, cy], [cx + dx * 0.45 + fx, cy + dy * 0.5 + fy], [cx + dx, cy + dy + 7],
        [cx + dx * 0.55 - fx, cy + dy * 0.5 - fy]], i % 2 ? '#145850' : '#187658')
      line(cx, cy, cx + dx * 0.72, cy + dy * 0.75, '#43ac63')
    }
    ellipse(cx, cy + 2, 3, 3, '#58233d')
    ellipse(cx + 5, cy, 3, 3, '#6f3244')
  }

  function coin(draw, x, y) {
    const { ellipse, box } = draw
    ellipse(x, y + 1, 10, 3, '#99442f')
    ellipse(x, y, 10, 3, '#f49332')
    ellipse(x, y - 1, 10, 2, gold)
    box(x - 6, y - 2, 4, 1, cream)
    box(x - 5, y + 1, 2, 2, '#ffdf5f')
    box(x + 5, y + 1, 2, 2, '#ffc23f')
  }

  function pirate(draw, x, y, mirrored, color) {
    const { sprite } = draw
    const colors = { k: ink, o: '#f69a61', a: color, w: cream, r: '#cc4a4e', g: gold, s: '#8d4454' }
    sprite([
      '     kkkkk     ',
      '   kkkwwwkkk   ',
      '   kkwkwkwkk   ',
      '  kkkkwwwkkkk  ',
      'kkkkkkkwkkkkkkk',
      ' krrrrrrrrrrrk ',
      '  kooooookook  ',
      '  kkoookkkkkk  ',
      '  kokookkkookg ',
      '  kooossssoog  ',
      '   ksssssssk   ',
      '  kaakwwwkaak  ',
      ' kaaaawakaaaak ',
      ' kaaakwwwkaaak ',
      ' kokkgkkkgkkok ',
      ' kokaawwwaa ko ',
      '   kkkk kkkk   ',
      '   kkkk kkkkk  ',
    ], x, y, colors, 2, mirrored)
  }

  scenes.pirate = {
    background(draw) {
      const { box, ellipse, gradient, poly, bevel, line, label, panel } = draw
      gradient(0, 92, ['#342260', '#e26276', '#ffb45f', '#fff3af'])
      ellipse(159, 65, 32, 32, '#fff8bd')
      for (let i = 0; i < 11; i++) {
        const x = hash(i + 370) * 320
        const y = hash(i + 145) * 44 + 16
        box(x, y, 31, 2, '#ffbe93')
        box(x + 3, y - 2, 19, 2, '#ffbe93')
      }
      poly([[0, 77], [51, 53], [133, 88], [181, 89], [236, 59], [292, 83], [320, 56], [320, 105], [0, 105]], '#924361')
      gradient(90, 146, ['#fab47b', '#bd6984', '#674779', '#324e76'])
      for (let n = 0; n < 210; n++) {
        const x = hash(n + 2) * 320
        box(x, 90 + hash(n + 816) * 43, hash(n + 128) * 11, 1, Math.abs(x - 160) < 23 ? '#ffe595' : '#e69c96')
      }
      box(0, 133, 320, 59, '#e9a451')
      ellipse(38, 135, 87, 14, '#e9a451')
      ellipse(274, 135, 102, 15, '#e9a451')
      for (let i = 0; i < 160; i++) box(hash(i + 99) * 320, 138 + hash(i + 146) * 56, 1 + i % 5, 1, i % 2 ? '#c07745' : '#fcc170')
      palm(draw, 4, 135, 1, 94)
      palm(draw, 303, 135, -1, 87)
      // A weathered, open treasure chest with gold hardware.
      ellipse(160, 143, 58, 5, '#a25b43')
      bevel(118, 72, 83, 46, '#592636', ink, ink, 6)
      bevel(122, 77, 75, 37, '#652d3c', '#ed964d', '#d27638', 4)
      bevel(128, 82, 63, 27, ink)
      for (let i = 0; i < 24; i++) coin(draw, 137 + hash(i + 385) * 46, 92 + hash(i + 421) * 18)
      box(119, 107, 82, 36, '#4c2436')
      for (let i = 0; i < 4; i++) {
        box(121, 108 + i * 8, 78, 7, '#ad4a31')
        box(121, 108 + i * 8, 78, 2, '#dd6935')
      }
      for (const x of [128, 185]) {
        box(x, 106, 7, 35, '#ffc044')
        box(x, 107, 2, 33, '#ffdf6d')
        for (const y of [109, 135]) box(x + 2, y, 3, 3, '#94553d')
      }
      bevel(151, 109, 18, 17, '#f9bf41', '#fff18b', '#a75529')
      ellipse(160, 116, 3, 3, ink)
      line(160, 116, 160, 121, ink, 2)
      pirate(draw, 33, 106, false, '#e54b50')
      pirate(draw, 258, 106, true, '#3d6fa9')
      panel(119, 13, 82, 24, '#773b57', '#ffad79')
      label('TREASURE', 160, 21, gold)
    },
    play(draw, [coins], out, t) {
      const { box, label, sparkle, bevel } = draw
      for (const x of [85, 235]) {
        for (let j = 0; j < out; j++) coin(draw, x, 142 - j * 3)
        bevel(x - 19, 152, 38, 26, ink)
        label(out, x, 158, gold, 2)
        if (out && t % 22 < 8) sparkle(x - 3, 142 - out * 3 - 2, 2, cream)
      }
      if (t % 18 < 5) sparkle(171, 94, 2, cream)
      bevel(122, 155, 76, 19, ink)
      label(coins + ' COINS', 160, 161, cream)
      for (let i = 0; i < 4; i++) {
        const x = 72 + (i * 19 + Math.floor(t / 3)) % 155
        const y = 51 + i % 3 * 8
        box(x - 2, y, 2, 1, ink)
        box(x, y + 1, 1, 1, ink)
        box(x + 1, y, 2, 1, ink)
      }
    },
  }

  function speaker({ ellipse, box }, x, t) {
    for (const [r, c] of [[38, '#191539'], [36, '#44648a'], [34, '#0d1329'], [31, '#383968'], [28, '#262451'], [23, '#41416f'], [20, '#251f49'], [14, '#15153a'], [10 + t % 3, '#915de5'], [8, '#5c46ad']]) {
      ellipse(x, 71, r, r, c)
    }
    for (const dx of [-27, 26]) for (const dy of [-29, 27]) box(x + dx, 71 + dy, 3, 3, '#737bac')
  }

  scenes.beat = {
    background(draw) {
      const { box, gradient, line, bevel, label, panel } = draw
      gradient(0, 192, ['#16132f', '#702e98', '#ca4698', '#3a1c5b'])
      for (let i = 0; i < 32; i++) {
        const h = Math.floor(hash(i + 2) * 89 + 20)
        for (let k = 0; k < h; k += 5) box(i * 10, 126 - k, 8, 3, i % 2 ? '#591059' : '#813393')
      }
      for (let i = -5; i < 7; i++) line(160, 67, 160 + i * 60, 191, '#c86bde', 2)
      for (const y of [106, 124, 146, 174]) box(0, y, 320, 2, '#ee76ed')
      bevel(68, 3, 184, 33, ink, '#a772d4', ink, 5)
      bevel(75, 10, 170, 26, '#4b1b70')
      bevel(11, 19, 298, 149, '#170f32', '#371950', ink, 7)
      bevel(15, 21, 290, 139, '#342e5a', '#9786c7', '#211238', 5)
      box(16, 25, 288, 3, '#585285')
      panel(100, 32, 120, 77, '#644999', '#866acc')
      label('LOOP 08', 160, 43, pink)
      bevel(111, 55, 53, 40, '#232546')
      box(21, 115, 278, 2, '#17182b')
      box(21, 117, 278, 1, '#7964ae')
      box(38, 163, 26, 8, ink)
      box(253, 163, 26, 8, ink)
    },
    play(draw, [start, steps], out, t) {
      const { box, label, bevel } = draw
      speaker(draw, 60, t)
      speaker(draw, 260, t)
      for (let x = 0; x < 8; x++) {
        const h = 1 + Math.floor(hash(x + Math.floor(t / 2) * 53 + out * 64) * 8)
        for (let i = 0; i < h; i++) box(115 + x * 6, 91 - i * 4, 4, 3, i < 4 ? aqua : i < 6 ? gold : pink)
      }
      label(out, 189, 63, lime, 4)
      for (let i = 0; i < 8; i++) {
        const x = 24 + 35 * i
        bevel(x, 123, 27, 30, i === out ? lime : '#554787', i === out ? cream : '#9a7bd1', '#191737')
        label(i, x + 13, 130, i === out ? ink : cream, 2)
        if (i === start) box(x + 5, 156, 17, 3, pink)
      }
      bevel(105, 166, 111, 19, ink)
      label('START ' + start + '  /  +' + steps, 160, 172, pink)
    },
  }

  function island(draw, x, y, lighthouse) {
    const { box, ellipse, line, poly } = draw
    ellipse(x, y, 47, 19, '#2babc2')
    ellipse(x, y - 1, 42, 17, '#61dfd1')
    ellipse(x, y - 3, 35, 13, '#fff3a0')
    ellipse(x, y - 5, 32, 11, '#f4bd62')
    ellipse(x - 2, y - 8, 28, 9, '#52b464')
    if (lighthouse) {
      poly([[x - 6, y - 42], [x + 6, y - 42], [x + 10, y - 6], [x - 10, y - 6]], cream)
      for (const s of [0, 14]) box(x - 7, y - 35 + s, 15, 7, '#df475a')
      box(x - 11, y - 42, 22, 4, ink)
      box(x - 7, y - 51, 14, 9, ink)
      box(x - 5, y - 50, 10, 8, gold)
      poly([[x - 10, y - 51], [x, y - 57], [x + 10, y - 51]], '#ec5b51')
      box(x - 2, y - 12, 5, 6, ink)
    } else {
      palm(draw, x - 9, y - 9, -1, 34)
      palm(draw, x + 3, y - 6, 1, 26)
    }
    for (let j = 0; j < 4; j++) line(x - 20 + j * 10, y + 18, x - 14 + j * 10, y + 18, '#c8ffde')
  }

  function boat({ box, poly, line }, x, y) {
    poly([[x - 20, y - 4], [x + 19, y - 4], [x + 11, y + 6], [x - 12, y + 6]], '#402344')
    box(x - 19, y - 4, 37, 3, '#df654e')
    line(x, y - 33, x, y - 2, ink, 2)
    poly([[x - 15, y - 7], [x - 2, y - 29], [x - 2, y - 7]], cream)
    poly([[x + 3, y - 6], [x + 3, y - 26], [x + 16, y - 6]], '#ffcd72')
    box(x + 1, y - 33, 10, 5, pink)
  }

  scenes.coral = {
    background(draw) {
      const { box, gradient, ellipse, label, bevel, line } = draw
      gradient(0, 192, ['#155592', '#1c88ac', '#23a7b7', '#12648c'])
      for (let i = 0; i < 180; i++) {
        const x = hash(i + 183) * 320
        const y = hash(i + 20) * 192
        box(x, y, 6, 1, '#6ad9d7')
        box(x + 6, y - 1, 3, 1, '#6ad9d7')
      }
      for (let i = 0; i < 40; i++) {
        const x = hash(i + 25) * 320
        const y = hash(i + 161) * 192
        box(x, y, 7, 2, '#0b5989')
        box(x + 6, y - 1, 2, 4, '#0b5989')
      }
      island(draw, 99, 67, true)
      island(draw, 242, 142, false)
      ellipse(276, 35, 24, 24, ink)
      ellipse(276, 35, 22, 22, '#f6cd84')
      ellipse(276, 35, 19, 19, '#22557e')
      draw.poly([[276, 24], [271, 36], [281, 36]], '#fb687b')
      draw.poly([[276, 50], [271, 36], [281, 36]], cream)
      label('N', 276, 16, cream)
      line(260, 35, 267, 35, cream)
      line(285, 35, 292, 35, cream)
      bevel(8, 9, 51, 18, ink)
      label('NORTH', 33, 15, cream)
      bevel(269, 165, 45, 18, ink)
      label('SOUTH', 292, 171, cream)
    },
    play(draw, [n, s, dest], out, t) {
      const { box, ellipse, bevel, label } = draw
      const selected = n === s ? dest : Number(out === s)
      for (const [idx, endX, endY] of [[0, 96, 82], [1, 206, 150]]) {
        const color = selected === idx ? gold : '#97ddf1'
        for (let i = 0; i < 19; i++) {
          const a = (i / 19 + (selected === idx ? t / 160 : 0)) % 1
          const x = 55 + (endX - 55) * a
          const y = 144 + (endY - 144) * a - Math.sin(a * Math.PI) * 14
          box(x, y, 2, 2, color)
        }
      }
      boat(draw, 54, 144 + Math.round(Math.sin(t / 4)))
      for (const [id, x, y, value] of [[0, 154, 41, n], [1, 180, 166, s]]) {
        bevel(x, y, 42, 17, ink)
        label(value + ' NM', x + 21, y + 5, selected === id ? gold : cream)
      }
      const x = dest ? 199 : 145
      const y = dest ? 106 : 20
      ellipse(x, y, 6, 6, ink)
      ellipse(x, y, 4, 4, '#ff6591')
      draw.poly([[x - 5, y + 3], [x + 6, y + 3], [x, y + 13]], ink)
      draw.poly([[x - 3, y + 3], [x + 4, y + 3], [x, y + 9]], '#ff6591')
      ellipse(x, y, 1, 1, cream)
      bevel(12, 163, 82, 22, ink)
      label('QUOTE ' + out + ' NM', 53, 170, gold)
    },
  }
})()
