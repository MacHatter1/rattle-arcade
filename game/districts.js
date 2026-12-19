/* Stages 2–4. A conveyor, a door policy and a one-tick lift simulation. */
(() => {
  'use strict'
  const { scenes, hash, ink, cream, lime, aqua, pink } = ArcadePixels

  function hazard({ box, poly }, y) {
    box(0, y, 320, 9, '#21223c')
    for (let x = -10; x < 330; x += 17) {
      poly([[x, y], [x + 9, y], [x + 1, y + 9], [x - 8, y + 9]], '#f8be5a')
    }
  }

  function crate({ box, line, bevel, label }, x, y, n, red) {
    const palette = red ? ['#d74b4f', '#ff9160', '#852c4a'] : ['#257dbb', '#51c6eb', '#203c83']
    bevel(x - 2, y - 2, 62, 62, ink)
    bevel(x, y, 58, 58, ...palette)
    for (let i = 7; i < 52; i += 7) box(x + 3, y + i, 52, 2, palette[2])
    line(x + 2, y + 2, x + 48, y + 48, palette[2], 7)
    line(x + 2, y + 2, x + 49, y + 49, palette[1], 5)
    line(x + 2, y + 48, x + 48, y + 2, palette[2], 7)
    line(x + 2, y + 48, x + 49, y + 2, palette[1], 5)
    for (const dx of [3, 50]) for (const dy of [3, 50]) box(x + dx, y + dy, 5, 5, ink)
    bevel(x + 12, y + 11, 34, 36, ink, palette[1], palette[2])
    label(n, x + 29, y + 19, cream, 3)
  }

  scenes.cargo = {
    background(draw) {
      const { box, line, bevel, gradient, label, poly, panel } = draw
      gradient(0, 192, ['#311747', '#ab4a52', '#ff9760', '#ffc85d', '#cb5647'])
      for (let x = 0; x <= 320; x += 22) {
        const y = Math.floor(54 + hash(x + 45) * 57)
        box(x, y, 20, 80, '#bb4d51')
        box(x, y + 2, 18, 1, '#ee815a')
        box(x + 5, y - 12, 6, 12, '#ba5053')
        for (let r = y + 5; r < 120; r += 6) box(x + 4, r, 11, 3, '#922c49')
      }
      for (const x of [17, 69, 232, 283]) {
        box(x, 0, 18, 135, '#442542')
        box(x + 3, 0, 12, 135, '#6f3547')
        for (let y = 5; y < 122; y += 14) line(x + 3, y, x + 13, y + 10, '#35253e', 2)
      }
      for (const x of [0, 244]) {
        box(x, 89, 76, 51, '#422741')
        for (let i = 0; i < 6; i++) box(x, 91 + i * 7, 76, 3, '#26304d')
      }
      box(0, 0, 320, 15, ink)
      box(0, 15, 320, 4, '#c16355')
      for (let i = 1; i < 320; i += 22) box(i, 1, 15, 8, '#552d49')
      for (const x of [48, 264]) {
        box(x, 16, 8, 13, ink)
        poly([[x - 9, 32], [x + 17, 32], [x + 48, 136], [x - 42, 136]], '#ffca7126')
        bevel(x - 12, 26, 32, 9, ink, '#b3635a')
        box(x - 8, 32, 24, 3, cream)
      }
      for (const x of [6, 272]) {
        for (let y = 54; y < 120; y += 25) {
          bevel(x, y, 42, 27, '#592b42', '#d36142', '#291936')
          box(x + 3, y + 3, 34, 5, '#d6853c')
          for (let j = 0; j < 6; j++) box(x + 5 + j * 5, y + 9, 3, 14, '#3e243a')
        }
      }
      panel(101, 9, 118, 35, '#963746', '#f89862')
      label('SORT', 160, 20, '#ffc466', 2)
      box(0, 138, 320, 54, '#292447')
      box(0, 137, 320, 4, '#825268')
      hazard(draw, 165)
      for (let x = 0; x <= 320; x += 21) {
        draw.ellipse(x, 152, 10, 10, ink)
        draw.ellipse(x, 151, 8, 8, '#60445d')
        draw.ellipse(x, 151, 5, 5, '#342742')
        box(x - 2, 149, 5, 5, '#946276')
      }
      for (let x = 5; x < 320; x += 30) box(x, 179, 24, 7, ink)
    },
    play(draw, [r, b], result, t) {
      const { box, line, label } = draw
      const firstRed = r <= b
      crate(draw, 82, 78, Math.min(r, b), firstRed)
      crate(draw, 180, 78, result, result === r && !firstRed)
      for (let i = 0; i < 3; i++) {
        const x = 144 + 11 * i
        const c = Math.floor(t / 3) % 3 === i ? cream : '#d35c40'
        line(x, 101, x + 5, 106, c, 2)
        line(x, 111, x + 5, 106, c, 2)
      }
      for (let i = 0; i < 14; i++) box((i * 24 + t) % 320, 138, 10, 2, '#e1a57e')
      label('1', 111, 60, ink)
      label('2', 209, 60, ink)
    },
  }

  // Reusable pixel characters for the club and lift. All coordinates are
  // snapped before drawing so there is no sub-pixel shimmer on movement.
  function guest({ box, bevel }, x, base, coat, skin, hair, hat = false) {
    box(x - 9, base - 15, 7, 15, ink)
    box(x + 2, base - 15, 7, 15, ink)
    box(x - 9, base - 3, 9, 3, cream)
    box(x + 2, base - 3, 9, 3, cream)
    bevel(x - 12, base - 36, 24, 24, ink)
    bevel(x - 10, base - 34, 20, 20, coat)
    box(x - 1, base - 32, 2, 15, ink)
    box(x - 14, base - 30, 5, 12, coat)
    box(x - 14, base - 19, 5, 5, skin)
    box(x + 10, base - 30, 5, 12, coat)
    box(x + 10, base - 19, 5, 5, skin)
    bevel(x - 11, base - 54, 22, 22, ink)
    bevel(x - 9, base - 52, 18, 19, skin)
    box(x - 9, base - 52, 5, 14, hair)
    box(x - 10, base - 55, 19, 8, hair)
    box(x - 7, base - 57, 12, 4, hair)
    box(x + 1, base - 44, 2, 4, ink)
    box(x + 7, base - 44, 2, 4, ink)
    box(x + 2, base - 37, 4, 1, ink)
    if (hat) {
      bevel(x - 11, base - 59, 20, 10, coat, cream)
      box(x - 10, base - 52, 27, 3, coat)
    }
  }

  scenes.club = {
    background(draw) {
      const { box, line, gradient, poly, label, bevel, panel, stars } = draw
      gradient(0, 192, ['#180d38', '#3f246e', '#851478', '#1b1640'])
      stars(92, 80)
      for (let x = 0; x < 320; x += 24) {
        const y = hash(x + 462) * 53 + 23
        box(x, y, 22, 128, '#211a45')
        box(x, y, 18, 2, '#8d4aa1')
        for (let h = 0; h < 6; h++) box(x + 3, y + 5 + h * 9, 9, 3, '#6a3596')
      }
      box(0, 143, 320, 49, '#141330')
      for (let y = 145; y < 192; y += 7) box(0, y, 320, 1, '#493065')
      for (let x = -80; x <= 390; x += 35) line((x + 180) / 2, 143, x, 192, '#402760')
      poly([[80, 143], [238, 143], [288, 192], [30, 192]], '#6c1758')
      for (const x of [86, 203]) {
        box(x, 18, 32, 128, '#24204a')
        box(x + 2, 24, 28, 122, '#472361')
        for (let i = 0; i < 3; i++) box(x + 4 + 9 * i, 25, 3, 117, '#b841a4')
      }
      box(105, 9, 109, 135, '#512768')
      box(111, 9, 97, 126, '#221837')
      panel(90, 11, 140, 36, '#bf367d', '#ffade6')
      label('CLUB 16', 161, 23, '#cf243f', 2)
      label('CLUB 16', 160, 22, '#ffd8ec', 2)
      for (const x of [70, 233]) {
        bevel(x, 23, 17, 116, '#5f2b8c', '#955dcb', ink)
        box(x + 4, 28, 7, 105, '#fb4fa3')
        box(x + 5, 28, 3, 105, '#ffe0fe')
      }
      // Neon lines reflected on the pavement.
      for (let i = 0; i < 55; i++) {
        const x = i % 2 ? 250 : 60
        box(x + hash(i + 70) * 30 - 15, 150 + hash(i + 99) * 38, 2 + hash(i + 241) * 10, 1, '#be408e')
      }
    },
    play(draw, [age, band], out, t) {
      const { box, line, gradient, label, panel, poly, ellipse } = draw
      box(117, 48, 86, 95, ink)
      for (const x of [118, 199]) box(x, 49, 3, 94, out ? aqua : pink)
      if (out) {
        for (let i = 0; i < 3; i++) {
          const x = 131 + 25 * i
          const dest = 144 + Math.cos((t + i * 12) / 9) * 23
          poly([[x, 54], [dest - 15, 134], [dest + 16, 134]], ['#8d36b6', '#593bbc', '#147b8c'][i])
          box(x - 2, 51, 5, 4, cream)
        }
        for (let i = 0; i < 20; i++) {
          const h = hash(Math.floor(t / 3) + i * 60) * 20
          box(121 + i * 4, 137 - h, 3, h, i % 2 ? aqua : pink)
        }
      } else {
        for (let x = 122; x < 198; x += 8) box(x, 51, 6, 90, '#402757')
        box(158, 51, 4, 90, '#6e4c83')
        for (const x of [151, 165]) box(x, 92, 4, 17, '#d9a063')
      }
      panel(125, 69, 70, 23, '#592877', '#a74c9e')
      label(out ? 'OPEN' : 'CLOSED', 160, 77, out ? lime : pink)
      guest(draw, 263, 159, '#443777', '#b16a53', '#14152e')
      box(254, 115, 20, 6, ink)
      box(255, 116, 5, 2, '#657ee5')
      guest(draw, 50, 166, '#197791', '#ffbf83', '#69345c')
      guest(draw, 91, 172, '#be376c', '#c47d52', '#261135', true)
      guest(draw, 137, 170, '#1d9d94', '#ffb079', '#47204d', true)
      if (band) box(146, 147, 7, 4, lime)
      for (const x of [108, 220]) {
        box(x - 2, 131, 4, 45, '#bb6d42')
        box(x - 1, 131, 2, 45, '#ffd98b')
        ellipse(x, 131, 5, 5, '#e69348')
        ellipse(x - 1, 129, 2, 2, cream)
        box(x - 7, 174, 14, 3, '#ffaf58')
      }
      if (!out) {
        for (let x = 111; x < 218; x++) {
          const y = 133 + Math.sin((x - 111) / 107 * Math.PI) * 21
          box(x, y, 1, 6, '#9e284c')
          box(x, y, 1, 2, '#ff5778')
        }
      }
      panel(17, 51, 47, 35)
      label('AGE', 40, 58, '#f8b4d9')
      label(age, 40, 68, cream, 2)
    },
  }

  scenes.tower = {
    background(draw) {
      const { box, line, gradient, stars, ellipse, poly, label, panel } = draw
      gradient(0, 192, ['#112c52', '#1c7390', '#46bfbc', '#ecc590'])
      stars(85, 62)
      ellipse(245, 39, 22, 22, '#d5fff0')
      ellipse(252, 33, 19, 19, '#2595a3')
      poly([[0, 104], [39, 69], [62, 101], [84, 75], [194, 111], [251, 79], [276, 100], [311, 64], [320, 70], [320, 180], [0, 180]], '#277389')
      for (let i = 0; i < 26; i++) {
        const x = i * 13
        const h = Math.floor(hash(i + 20) * 52 + 25)
        box(x, 174 - h, 12, h, '#195b74')
        for (let j = 0; j < 4; j++) box(x + 3, 180 - h + j * 6, 5, 2, '#73d5d0')
      }
      box(0, 170, 320, 22, '#16243f')
      for (let x = -10; x < 360; x += 20) line(x, 171, x - 10, 192, '#22385b', 2)
      box(85, 0, 126, 185, ink)
      box(115, 0, 65, 185, '#233855')
      for (const x of [90, 107, 119, 171, 187, 202]) {
        box(x, 0, 5, 182, '#365e7d')
        box(x + 1, 0, 1, 182, '#65c4cb')
      }
      for (let f = 0; f < 9; f++) {
        const y = 170 - f * 20
        box(86, y + 8, 124, 2, '#6ba3b0')
        box(115, y + 9, 64, 1, '#54869a')
        box(72, y - 8, 17, 16, ink)
        label(f, 80, y - 3, cream)
        box(181, y - 7, 27, 13, '#243350')
        box(185, y - 5, 19, 9, '#3f5d7d')
        box(194, y - 5, 1, 9, ink)
      }
      panel(12, 55, 52, 58, '#17667a', '#7af2e1')
      label('NEXT', 38, 66, aqua)
      for (const x of [13, 281]) {
        box(x - 2, 136, 5, 41, ink)
        ellipse(x, 136, 9, 18, '#184a5c')
        ellipse(x - 2, 132, 6, 14, '#308079')
        box(x - 1, 137, 2, 34, '#213e55')
      }
    },
    play(draw, [floor, target], out, t) {
      const { box, label, line, bevel, poly } = draw
      const y = 170 - out * 20
      box(143, 0, 3, y, '#68b9c1')
      box(151, 0, 3, y, '#68b9c1')
      bevel(121, y - 9, 52, 18, '#28bbad', '#a4fff1', '#176c6a')
      box(124, y - 6, 46, 12, '#173754')
      box(126, y - 5, 20, 10, '#57cabb')
      box(148, y - 5, 20, 10, '#57cabb')
      for (const x of [126, 148]) line(x + 4, y + 4, x + 13, y - 5, '#adffe3', 2)
      const destinationY = 170 - 20 * target
      const x = 212 + Math.floor(Math.sin(t / 4) * 1.8)
      poly([[x, destinationY], [x + 9, destinationY - 6], [x + 9, destinationY + 7]], '#ffe17b')
      box(x + 9, destinationY - 7, 47, 15, ink)
      label('GOAL ' + target, x + 32, destinationY - 3, '#ffe17b')
      box(92, 164 - floor * 20, 14, 13, '#f69865')
      label('S', 99, 167 - floor * 20, ink)
      label(out, 38, 80, cream, 3)
    },
  }
})()
