/* Stages 8–10. Tie breaking, budget accounting and a stateful controller. */
(() => {
  'use strict'
  const { scenes, hash, ink, cream, lime, aqua, pink } = ArcadePixels
  const gold = '#ffd266'

  function car({ box, ellipse, poly, line, label }, x, y, blue) {
    const c = blue ? '#2778df' : '#ed464e'
    const shine = blue ? '#81d7fc' : '#ffaf6c'
    const shade = blue ? '#343984' : '#902645'
    ellipse(x, y + 10, 37, 5, '#2d2753')
    poly([[x - 33, y], [x - 14, y - 6], [x - 8, y - 17], [x + 6, y - 17], [x + 19, y - 5],
      [x + 33, y - 2], [x + 35, y + 7], [x - 34, y + 7]], ink)
    poly([[x - 31, y], [x - 14, y - 5], [x - 7, y - 16], [x + 6, y - 16], [x + 18, y - 4],
      [x + 31, y - 1], [x + 33, y + 5], [x - 31, y + 5]], c)
    poly([[x - 12, y - 5], [x - 7, y - 14], [x + 5, y - 14], [x + 15, y - 5]], '#182740')
    line(x + 3, y - 13, x + 12, y - 6, aqua)
    box(x - 2, y - 15, 2, 11, c)
    box(x - 26, y - 3, 50, 2, shine)
    box(x - 32, y + 4, 64, 2, shade)
    box(x + 27, y, 5, 2, cream)
    box(x - 32, y - 11, 15, 3, ink)
    box(x - 28, y - 8, 3, 8, ink)
    box(x - 4, y - 3, 11, 10, cream)
    label(blue ? 'B' : 'R', x + 1, y - 2, ink)
    for (const ax of [x - 20, x + 20]) {
      ellipse(ax, y + 6, 7, 7, ink)
      ellipse(ax, y + 6, 4, 4, '#786c92')
      ellipse(ax, y + 6, 2, 2, cream)
    }
  }

  function crown({ box, poly }, x, y) {
    poly([[x - 10, y - 10], [x - 4, y - 5], [x, y - 13], [x + 4, y - 5], [x + 11, y - 10], [x + 9, y], [x - 8, y]], gold)
    box(x - 8, y, 17, 2, '#f59436')
    box(x - 2, y - 6, 4, 4, '#df3359')
  }

  scenes.race = {
    background(draw) {
      const { box, gradient, poly, line, label, panel } = draw
      gradient(0, 72, ['#2e77bb', '#52c7dd', '#fff4bd'])
      for (let x = 0; x < 320; x += 30) {
        const y = hash(x + 90) * 18 + 4
        box(x, y, 35, 3, '#b3f7ea')
        box(x + 8, y - 2, 15, 3, '#b3f7ea')
      }
      poly([[0, 24], [22, 33], [58, 14], [115, 48], [212, 45], [255, 10], [278, 22], [320, 16], [320, 70], [0, 70]], '#31837a')
      poly([[0, 33], [22, 43], [68, 35], [119, 52], [232, 50], [320, 25], [320, 70], [0, 70]], '#265969')
      box(0, 56, 320, 17, '#69b74f')
      for (let i = 0; i < 125; i++) box(i * 3, 56 + hash(i + 180) * 13, 4, 2, '#47855c')
      box(0, 68, 320, 8, cream)
      for (let i = 0; i < 320; i += 22) box(i, 68, 11, 8, '#e34f53')
      box(0, 76, 320, 108, '#464659')
      box(0, 77, 320, 3, '#292d48')
      box(0, 125, 320, 3, '#696585')
      box(0, 181, 320, 11, '#62a759')
      for (let i = 0; i < 320; i += 22) box(i, 125, 13, 2, cream)
      for (let x = 0; x < 3; x++) for (let y = 0; y < 20; y++) {
        box(250 + x * 5, 79 + y * 5, 5, 5, (x + y) % 2 ? ink : cream)
      }
      box(247, 28, 4, 51, ink)
      box(248, 29, 2, 49, '#a9bee0')
      for (let x = 0; x < 8; x++) for (let y = 0; y < 5; y++) {
        box(251 + x * 5, 28 + y * 5 + 2 * Math.sin(x * 0.83), 5, 5, (x + y) % 2 ? cream : ink)
      }
      panel(70, 8, 151, 50, '#373759', '#8e7ab5')
      label('WINNER', 145, 18, '#dddbff')
      for (const x of [83, 203]) {
        box(x, 58, 5, 10, ink)
        line(x + 1, 59, x + 1, 67, '#bfc7d6')
      }
    },
    play(draw, [red, blue, champ], out, t) {
      const { box, label, sparkle, bevel } = draw
      const min = Math.min(red, blue)
      for (const [i, frame] of [[0, red], [1, blue]]) {
        const y = 105 + i * 52
        const x = 216 - (frame - min) * 11
        for (let j = 0; j < 4; j++) box(x - 41 - (t + j * 7) % 24, y - 7 + j * 5, 7, 1, '#8a879c')
        car(draw, x, y, i)
        if (champ === i) crown(draw, x - 21, y - 14)
        bevel(272, y - 13, 40, 23, ink)
        label(frame, 292, y - 8, cream, 2)
      }
      label(out ? 'BLUE' : 'RED', 145, 30, out ? '#5adaff' : '#ff796d', 2)
      if (t % 18 < 6) sparkle(106, 35, 2, gold)
      if (t % 18 > 10) sparkle(185, 35, 2, gold)
    },
  }

  function robot(draw, x, y, t) {
    const { box, line, bevel, ellipse, label } = draw
    // Antenna and side panels.
    box(x - 3, y - 24, 6, 22, ink)
    box(x - 1, y - 24, 2, 18, '#bc8fca')
    ellipse(x, y - 24, 6, 6, ink)
    ellipse(x, y - 24, 4, 4, t % 14 < 9 ? '#f75878' : '#fbba83')
    bevel(x - 50, y + 14, 100, 25, ink)
    bevel(x - 48, y + 16, 96, 21, '#cc6282', '#ffbd9e', '#872959')
    bevel(x - 42, y - 2, 84, 57, ink, ink, ink, 6)
    bevel(x - 40, y, 80, 53, '#cfb7c7', '#ffe8c7', '#755c89', 6)
    bevel(x - 34, y + 5, 68, 40, ink, '#7b739c', cream, 5)
    for (const offset of [-14, 14]) {
      if (t % 43 > 39) box(x + offset - 4, y + 23, 9, 2, aqua)
      else {
        box(x + offset - 4, y + 12, 9, 14, '#1aa6bb')
        box(x + offset - 3, y + 13, 7, 11, aqua)
        box(x + offset - 3, y + 13, 3, 4, cream)
      }
    }
    box(x - 6, y + 33, 12, 2, aqua)
    box(x - 8, y + 31, 2, 2, aqua)
    box(x + 6, y + 31, 2, 2, aqua)
    bevel(x - 25, y + 55, 50, 43, '#ad80a4', '#efd5b3', '#783569')
    bevel(x - 17, y + 60, 34, 21, ink)
    label('BOT', x, y + 67, gold)
    for (const dir of [-1, 1]) {
      line(x + dir * 26 - 5, y + 65, x + dir * 39 - 5, y + 81, ink, 10)
      line(x + dir * 26 - 3, y + 65, x + dir * 39 - 3, y + 81, '#8978a7', 6)
      ellipse(x + dir * 39, y + 86, 9, 7, ink)
      ellipse(x + dir * 39, y + 85, 7, 6, '#eca7a5')
    }
  }

  scenes.budget = {
    background(draw) {
      const { box, line, gradient, panel, bevel, label } = draw
      gradient(0, 192, ['#181936', '#463064', '#88436e', '#4c355c'])
      for (let i = 0; i < 7; i++) {
        const x = 10 + i * 47
        box(x, 0, 5, 108, '#2b1f48')
        for (let j = 0; j < 4; j++) {
          line(x - 12, j * 22 + 9, x + 15, j * 22, '#6b508a', 2)
          box(x - 13, j * 22 + 8, 4, 4, '#8776b9')
        }
      }
      bevel(18, 20, 286, 107, '#312447', '#9f76a0', ink)
      panel(26, 27, 266, 93, '#57416b', '#cf8da6')
      label('BUDGET  100', 159, 40, '#dfcefe')
      label('PAID', 235, 47, '#ffb5ad')
      box(0, 132, 320, 60, '#492b4b')
      box(0, 130, 320, 6, '#ba6681')
      box(0, 135, 320, 4, '#76385f')
      panel(17, 143, 285, 38, '#725174', '#cc819f')
      for (let j = 0; j < 8; j++) {
        const x = 273 + (j % 3) * 13
        bevel(x, 126 - j * 3, 16, 5, '#cf6438', '#ffda6f')
      }
    },
    play(draw, [spent, ask], out, t) {
      const { box, label, ellipse } = draw
      robot(draw, 66, 45, t)
      const sum = spent + out
      label(sum, 161, 62, sum <= 100 ? lime : pink, 3)
      label(out, 236, 62, gold, 2)
      label('REQUEST ' + ask, 190, 95, cream)
      for (let i = 0; i < 25; i++) {
        const x = 31 + i * 9
        const fill = Math.max(0, Math.min(4, sum - i * 4))
        box(x, 154, 7, 15, '#41344f')
        box(x, 154, Math.round(fill * 7 / 4), 15, sum > 100 ? pink : i * 4 >= spent ? gold : '#4fc7ae')
      }
      ellipse(277, 162, 9, 9, sum > 100 ? '#ac275a' : '#206f65')
      ellipse(277, 161, 6, 6, sum > 100 ? pink : lime)
    },
  }

  function pipe(draw, x) {
    const { box } = draw
    box(x, 0, 12, 192, '#172036')
    box(x + 2, 0, 8, 192, '#506781')
    box(x + 4, 0, 2, 192, '#96a4b3')
    for (let j = 0; j < 4; j++) {
      box(x - 3, 28 + j * 42, 18, 7, ink)
      box(x - 2, 29 + j * 42, 16, 2, '#7685a3')
    }
  }

  scenes.core = {
    background(draw) {
      const { box, line, bevel, ellipse, panel, label } = draw
      box(0, 0, 320, 192, '#203147')
      for (let y = 2; y < 192; y += 11) {
        box(0, y, 320, 3, '#101d36')
        box(0, y, 320, 1, '#354567')
      }
      for (const x of [7, 69, 233, 299]) pipe(draw, x)
      bevel(86, 14, 149, 164, '#465770', '#8291ab', '#0a1327', 8)
      for (const [r, c] of [[72, ink], [68, '#8e9bac'], [66, '#253448'], [61, '#161b38']]) ellipse(160, 95, r, r, c)
      for (let i = 0; i < 16; i++) {
        const theta = Math.PI / 8 * i
        const x = 160 + Math.cos(theta) * 65
        const y = 95 + Math.sin(theta) * 65
        ellipse(x, y, 2, 2, ink)
        box(x, y - 1, 1, 1, '#8293bd')
      }
      for (const x of [88, 219]) {
        for (const y of [21, 163]) {
          ellipse(x + 6, y, 3, 3, ink)
          line(x + 5, y + 1, x + 7, y - 1, '#718096')
        }
      }
      panel(23, 13, 43, 163, '#596582', '#9aacc4')
      label('TEMP', 44, 23, cream)
      panel(250, 23, 45, 62)
      label('FAN', 272, 33, '#ccbff4')
      panel(250, 104, 45, 58)
      label('FORCE', 272, 113, '#ccbff4')
    },
    play(draw, [heat, prior, force], out, t) {
      const { box, ellipse, poly, label, line } = draw
      const color = heat >= 70 ? '#fc627b' : heat <= 40 ? aqua : gold
      ellipse(160, 95, 57, 57, heat >= 70 ? '#731e45' : heat > 40 ? '#613345' : '#244669')
      for (let x = 0; x < 5; x++) {
        const theta = (out ? t / 7 : 0) + x * Math.PI * 2 / 5
        const blade = [[10, 0], [21, -11], [34, -14], [48, -13], [53, -7], [54, 1], [47, 16], [43, 18], [23, 7], [9, 8]]
        const verts = blade.map(([a, b]) => [
          160 + Math.cos(theta) * a - Math.sin(theta) * b,
          95 + Math.sin(theta) * a + Math.cos(theta) * b,
        ])
        poly(verts, out ? '#52b4b1' : '#768295')
        for (let i = 0; i < 4; i++) line(...verts[i], ...verts[i + 1], out ? aqua : '#c7dbda', 2)
      }
      ellipse(160, 95, 17, 17, ink)
      ellipse(160, 95, 14, 14, out ? '#227979' : '#425474')
      ellipse(160, 95, 8, 8, out ? aqua : '#8092b3')
      box(38, 39, 12, 100, '#344362')
      box(38, 139 - heat, 12, heat, color)
      for (let y = 39; y <= 139; y += 10) box(52, y, 4, 1, '#adbccd')
      for (const y of [69, 99]) box(33, y, 22, 1, cream)
      label(heat, 44, 151, color, 2)
      for (const [value, y] of [[out, 56], [force, 134]]) {
        ellipse(272, y, 10, 10, value ? '#347762' : '#683452')
        ellipse(272, y, 7, 7, value ? lime : pink)
        label(value ? 'ON' : 'OFF', 272, y + 13, value ? lime : pink)
      }
      label(prior ? 'WAS ON' : 'WAS OFF', 160, 166, cream)
    },
  }
})()
