/* A city at dusk. Buildings, window lights, skyline reflections, cables and
 * the little rooftop snake are drawn on independent pixel layers. */
(() => {
  'use strict'
  const { scenes, hash, ink, cream, aqua } = ArcadePixels
  const sun = 181
  const horizon = 121

  function building(draw, x, y, w, base, edge, shade, lights, seed) {
    const { box, line } = draw
    box(x, y, w, horizon - y, base)
    box(x + w - 4, y, 4, horizon - y, shade)
    box(x, y, w - 3, 1, edge)
    box(x + w - 5, y + 1, 1, horizon - y - 1, edge)
    box(x + 2, y - 2, Math.min(w - 4, 6), 2, shade)
    if (hash(seed + 71) > 0.48) {
      line(x + 3, y - 2, x + 3, y - 10, edge)
      box(x + 3, y - 10, 1, 1, '#ff98aa')
    }
    for (let row = y + 4; row < horizon - 2; row += 4) {
      for (let i = 1; i < w - 5; i += 3) {
        const n = hash(seed * 120 + row * 50 + i)
        if (n > 0.38) box(x + i, row, 2, n > 0.72 ? 2 : 1, lights[Math.floor(n * 13) % lights.length])
      }
    }
  }

  function wire(draw, x1, y1, x2, y2, sag, color) {
    for (let x = x1; x <= x2; x++) {
      const t = (x - x1) / (x2 - x1)
      draw.box(x, y1 * (1 - t) + y2 * t + sag * 4 * t * (1 - t), 1, 1, color)
    }
  }

  function background(draw) {
    const { box, gradient, stars, line, poly, label, sparkle, bevel } = draw
    gradient(0, 124, ['#140f43', '#3c237a', '#8838ae', '#de4e9e', '#fe8870', '#ffcf76'], 48)
    stars(93, 66)
    sparkle(127, 19, 2, '#ffccee')
    sparkle(222, 35, 2, '#feeeb1')
    line(241, 3, 213, 14, '#8658c8')
    line(226, 9, 213, 14, '#f3b7f3')
    box(213, 14, 2, 2, '#fff5cd')

    // Clouds on two depth planes.
    for (let i = 0; i < 19; i++) {
      const x = hash(i + 303) * 340 - 27
      const y = 32 + Math.floor(hash(i + 701) * 47)
      const w = 11 + Math.floor(hash(i + 606) * 38)
      box(x, y, w, 1, '#ef70b9')
      box(x + w / 4, y - 2, w / 2, 2, '#b052ae')
      box(x + w / 4 + 5, y - 3, w / 4, 2, '#b052ae')
      box(x - 6, y + 2, w * 0.55, 1, '#cc55ad')
    }

    // The bands in the setting sun are painted into the sky. The distant
    // mountain ridge partly occludes the lower edge.
    for (let y = -41; y <= 41; y++) {
      const d = Math.floor(Math.sqrt(41 * 41 - y * y))
      const color = ['#fff7b9', '#ffef9a', '#ffda74', '#ffc465', '#ff9b63', '#ff815e', '#ff675d', '#fc5173'][Math.floor((y + 41) / 11)]
      if (y > -2 && (y % 7 === 0 || y > 10 && y % 7 === 1)) continue
      box(sun - d, 78 + y, d * 2 + 1, 1, color)
    }

    poly([[0, 80], [39, 61], [95, 80], [120, 72], [143, 94], [154, 89], [164, 97], [179, 105], [207, 88], [211, 90], [234, 69], [256, 84], [292, 72], [320, 90], [320, 123], [0, 123]], '#a44099')
    poly([[108, 86], [120, 72], [128, 80], [119, 78], [122, 82], [116, 78]], '#da67a4')
    poly([[217, 84], [234, 69], [244, 76], [234, 73], [228, 80], [227, 77]], '#ea72a5')
    poly([[0, 87], [80, 65], [120, 90], [132, 83], [177, 112], [217, 91], [253, 76], [320, 92], [320, 126], [0, 126]], '#713584')

    for (let n = 0; n < 52; n++) {
      const x = n * 6 + Math.floor(hash(n + 181) * 2)
      const h = Math.floor(6 + hash(n + 230) * 13 + Math.abs(sun - x) / 14)
      box(x, horizon - h, 6, h, '#5b337f')
      box(x + 1, horizon - h - 2, 4, 2, '#5b337f')
      if (n % 3 === 0) box(x, horizon - h, 1, h, '#ea7a92')
      for (let y = horizon - h + 2; y < horizon; y += 3) {
        if (hash(x * 11 + y) > 0.38) box(x + 1, y, 3, 1, '#b365a5')
      }
    }

    const farColors = ['#d55dba', '#9b62cc', '#fe9c9e', '#5c69b3']
    for (const [x, y, w] of [[22, 78, 20], [36, 83, 23], [53, 69, 17], [71, 82, 15], [82, 61, 10], [91, 78, 13], [100, 88, 21], [124, 93, 16], [139, 102, 12], [213, 97, 15], [226, 88, 20], [234, 64, 9], [252, 74, 24], [265, 59, 20], [280, 76, 20]]) {
      building(draw, x, y, w, '#37266b', '#d761bc', '#29235b', farColors, x)
    }

    // A suspension railway across the inlet.
    wire(draw, 96, 88, 133, 78, 8, '#382658')
    wire(draw, 133, 78, 216, 89, 18, '#382658')
    wire(draw, 216, 89, 268, 76, 11, '#382658')
    for (const [x, y] of [[132, 78], [215, 89]]) {
      box(x, y, 3, horizon - y, '#2b2158')
      box(x + 2, y, 1, horizon - y, '#eb71ae')
      box(x, y - 1, 3, 1, '#fff3ae')
      box(x - 2, horizon - 3, 7, 3, '#2b2158')
    }
    for (let x = 139; x < 214; x += 5) {
      const t = (x - 133) / 83
      const y = 78 + t * 11 + 72 * t * (1 - t)
      box(x, y, 1, 111 - y, '#47265f')
    }
    box(85, 110, 177, 3, '#291e53')
    box(85, 109, 177, 1, '#dd6dba')
    for (let x = 85; x < 253; x += 7) box(x, 110, 2, 1, '#ffd48c')

    gradient(horizon, 192, ['#ef7291', '#9e4695', '#47287c', '#242055'], 32)
    for (let i = 0; i < 660; i++) {
      const x = Math.floor(hash(i + 54) * 320)
      const y = Math.floor(hash(i + 954) * 48)
      const sunlit = Math.abs(x - sun) < 4 + hash(i + 211) * (32 - y / 3)
      const colors = sunlit ? ['#ffbd70', '#ffe691', '#fa8785'] : ['#794594', '#442572', '#da65b5', '#6562c0']
      box(x, horizon + y, 1 + hash(i + 787) * 9, 1, colors[i % colors.length])
    }
    const lights = ['#4d51ac', '#ef4cba', '#42bce9', '#f892ad', '#4457a2']
    for (const [x, y, w] of [[1, 32, 28], [23, 49, 21], [51, 45, 17], [61, 73, 21], [79, 93, 20], [94, 102, 21], [245, 83, 28], [259, 51, 16], [282, 28, 34]]) {
      building(draw, x, y, w, '#1c2053', '#9d51bb', '#111b4a', lights, x)
    }

    // Cooling ducts and the neon antenna station.
    box(54, 33, 9, 15, '#212052')
    box(58, 16, 2, 21, '#202057')
    box(59, 17, 1, 17, '#d060b5')
    box(52, 38, 14, 2, '#fd92b6')
    box(52, 40, 14, 1, '#7d46bd')
    box(55, 30, 7, 2, '#7542af')
    box(58, 15, 2, 2, '#ffb2d6')
    for (let i = 0; i < 6; i++) box(53, 51 + i * 3, 10, 1, '#629afa')
    box(287, 14, 1, 20, '#273064')
    box(300, 9, 2, 24, '#192050')
    box(299, 6, 4, 4, '#eb478d')
    for (let i = 0; i < 6; i++) box(286, 36 + i * 4, 18, 1, '#8652b6')
    box(0, 116, 83, 53, '#181738')
    box(215, 128, 105, 55, '#191737')
    for (const [x, y, w] of [[0, 99, 62], [30, 112, 55], [76, 121, 18], [235, 119, 31], [264, 103, 60]]) {
      box(x, y, w, 45, '#18193f')
      box(x, y, w, 2, '#8e57b4')
      box(x, y + 3, w, 1, '#493d8a')
      for (let i = x + 3; i < x + w - 2; i += 8) box(i, y + 6, 5, 4, hash(i) > 0.6 ? '#cf53a4' : '#504483')
    }
    box(5, 68, 32, 72, '#141734')
    box(32, 68, 5, 60, '#2c285a')
    for (let i = 0; i < 6; i++) box(10, 82 + i * 5, 16, 2, '#344577')
    bevel(17, 37, 28, 57, '#130e39', '#e75cca', '#5840a2')
    box(20, 40, 22, 51, '#45215a')
    box(22, 42, 18, 47, '#291342')
    for (let i = 0; i < 3; i++) {
      label('ARC'[i], 31, 44 + i * 15, '#f93f90', 2)
      label('ARC'[i], 32, 43 + i * 15, '#ffb7c4', 2)
    }
    // Foreground rooftop, aerials and hanging cables frame the view.
    box(0, 160, 320, 32, ink)
    box(0, 158, 320, 3, '#52427f')
    box(0, 157, 320, 1, '#f678b6')
    box(0, 164, 320, 1, '#80407b')
    for (let i = 0; i < 320; i += 31) {
      line(i, 159, i - 16, 164, '#29234b', 2)
      box(i, 171, 24, 3, '#28204f')
      box(i, 176, 24, 2, '#231b45')
    }
    box(0, 139, 218, 2, ink)
    box(0, 138, 218, 1, '#844b89')
    box(0, 150, 218, 1, ink)
    for (let x = 2; x < 224; x += 36) {
      box(x, 136, 3, 22, ink)
      box(x + 2, 136, 1, 21, '#6a4381')
    }
    box(0, 125, 52, 35, ink)
    box(0, 126, 52, 2, '#614d83')
    box(0, 132, 48, 28, '#16183a')
    for (let i = 0; i < 5; i++) box(4, 135 + i * 4, 31, 2, '#403066')
    box(268, 67, 52, 113, ink)
    box(269, 65, 52, 3, '#625799')
    box(271, 72, 1, 83, '#623378')
    for (let i = 0; i < 6; i++) {
      box(275, 73 + i * 11, 32, 7, '#2a2760')
      box(276, 74 + i * 11, 24, 2, i === 1 ? '#6ed5fe' : '#5653aa')
    }
    box(311, 12, 6, 166, ink)
    box(311, 13, 1, 166, '#7854a4')
    box(302, 22, 18, 4, ink)
    box(299, 37, 21, 4, ink)
    wire(draw, 249, -5, 315, 24, 13, ink)
    wire(draw, 271, -2, 314, 40, 10, ink)
    wire(draw, -5, 17, 87, -4, 13, ink)
    wire(draw, -5, 18, 102, -3, 19, ink)
    box(201, 162, 119, 30, '#10132d')
    box(201, 163, 119, 3, '#62417a')
    for (let i = 0; i < 4; i++) {
      box(212 + i * 26, 171, 18, 13, '#373064')
      box(214 + i * 26, 173, 14, 9, '#25204a')
    }
  }


  const snake = [
    '       #########           ',
    '     ##ggggggggg##         ',
    '   ##ggwwggggggddd#        ',
    '  #gggggggggggggdd#        ',
    ' #gggggggg###ggg#hhh#      ',
    ' #gggggggg#w#gg#hbbbh#     ',
    ' #g#gggggg###gg#hbcbh#     ',
    ' #ggggggggggggg#hbbbh#     ',
    ' #gggggggggggggg#hhh#      ',
    '  ##yyyyyygggggggdd#       ',
    '    ######yygggggdd#       ',
    '          #yyggggdd#       ',
    '          #yyggggdd#   ##  ',
    '   #######gyyggggdd#  #gg# ',
    '  #gggggggggggggddd###ggd# ',
    ' #gwwggggggggggddddgggdd#  ',
    ' #ggggggggggggddddddddd#   ',
    '  #dddddddddddddddd###     ',
    '   ################        ',
  ]
  const palette = { '#': '#0a1029', g: '#a7ee59', w: '#f8ffbc', d: '#4ba965', y: '#ffe691', h: '#8f62ec', b: '#2f285d', c: '#75f2e3' }

  function play(draw, _values, out, tick) {
    const { box, sprite, sparkle, line } = draw
    for (let i = 0; i < 24; i++) {
      const x = 100 + (Math.floor(hash(i * 4) * 118) + Math.floor(tick / 4)) % 118
      const y = 121 + hash(i + 1409) * 32
      box(x, y, 2 + (tick + i) % 5, 1, Math.abs(x - sun) < 20 ? '#ffefae' : '#b782da')
    }
    const train = 92 + tick % 150
    for (let i = 0; i < 3; i++) {
      const x = train - i * 12
      if (x < 101 || x > 237) continue
      box(x, 105, 11, 4, '#282154')
      box(x + 1, 106, 8, 1, i === 0 ? cream : aqua)
    }
    if (tick % 16 < 6) sparkle(58, 15, 2, '#ffb3cc')
    if (tick % 18 < 9) box(299, 6, 4, 4, '#ffb1c6')
    if (tick % 29 < 6) sparkle(98, 46, 1, '#ffffd8')
    // The mascot watches the lights. A tiny tongue flick is its idle cycle.
    sprite(snake, 222, 125, palette, 2)
    if ((tick + 7) % 30 < 5) {
      line(226, 141, 217, 141, '#ff568e', 2)
      box(215, 140, 3, 1, '#ff568e')
      box(215, 143, 3, 1, '#ff568e')
    }
    if (tick % 38 === 32) box(242, 133, 6, 4, palette.g)
    if (out < 224) box(0, 0, 320, 192, 'rgba(0,0,0,' + (1 - out / 224) + ')')
  }

  scenes.neon = { background, play }
})()
