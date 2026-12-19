/* Locally rendered cards. Nothing is uploaded and no device path is embedded. */
(() => {
  'use strict'
  const colors = { black: '#101019', white: '#f6f4fc', gray: '#cac7d9', lime: '#bcff68', purple: '#beabff', pink: '#ff95b2' }
  const pad = n => String(n).padStart(2, '0')
  const fonts = { display: '"Pixelify Sans", monospace', text: '"Space Grotesk", sans-serif', mono: 'monospace' }

  function render(canvas, mode, current, input, solved) {
    const game = ArcadeEngine
    const pixels = ArcadePixels
    const levels = ArcadeLevels
    canvas.width = 1200
    canvas.height = 630
    const c = canvas.getContext('2d')
    c.imageSmoothingEnabled = false

    function box(x, y, w, h, color) {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    function text(value, x, y, size, color, family = 'text', limit = 1100, weight = 700) {
      c.fillStyle = color
      c.font = weight + ' ' + size + 'px ' + fonts[family]
      c.fillText(value, x, y, limit)
    }
    function wrap(value, x, y, size, width) {
      c.font = '500 ' + size + 'px ' + fonts.text
      let line = ''
      for (const word of value.split(' ')) {
        if (c.measureText(line + word).width > width) {
          text(line, x, y, size, colors.gray, 'text', width + 8, 500)
          line = ''
          y += size + 11
        }
        line += word + ' '
      }
      text(line, x, y, size, colors.gray, 'text', width + 8, 500)
    }

    function scene(level, values, result, x, y, w) {
      const node = pixels.canvas()
      pixels.render(node, level.id, values, result)
      c.drawImage(node, x, y, w, w * 0.6)
      if (level.id === 'neon' && !result && values[0] > 0) {
        text('SIGNAL LOST', x + 47, y + w * 0.32, w / 10, colors.pink, 'display', w - 94)
      }
    }

    box(0, 0, 1200, 630, colors.black)
    text('Hognose', 42, 81, 61, colors.lime, 'display')
    if (mode === 'score') {
      text(solved.size + ' / ' + levels.length + ' fixed', 907, 78, 40, colors.white, 'text', 249)
      for (const [i, level] of levels.entries()) {
        const x = 44 + i % 5 * 226
        const y = 124 + Math.floor(i / 5) * 219
        const values = game.start(level)
        const passed = solved.has(level.id)
        const accent = passed ? colors.lime : colors.gray
        scene(level, values, game.lookup(level, values).fixed, x, y, 207)
        box(x, y + 124, 207, 5, passed ? colors.lime : '#45455d')
        text(pad(i + 1), x, y + 164, 19, accent, 'mono')
        text(level.name, x + 32, y + 164, 22, colors.white, 'text', 175)
      }
      text('The contract holds. The game breaks. Can you fix all ten?', 42, 586, 31, colors.purple)
      return
    }

    const isCase = mode === 'case'
    const values = isCase ? input : game.start(current)
    const { weak, fixed } = game.lookup(current, values)
    const wrong = weak !== fixed
    box(42, 117, 646, 390, '#39394b')
    if (isCase && wrong) {
      scene(current, values, fixed, 45, 120, 640)
      box(54, 129, 248, 154, '#171324')
      scene(current, values, weak, 58, 133, 240)
      box(54, 278, 248, 39, '#171324')
      text('Output ' + current.format(values, weak), 65, 306, 24, colors.pink, 'text', 226)
      box(337, 450, 334, 40, '#171324')
      text('Expected ' + current.format(values, fixed), 348, 478, 24, colors.lime, 'text', 312)
    } else {
      scene(current, values, weak, 45, 120, 640)
    }

    text('LEVEL ' + pad(levels.indexOf(current) + 1) + ' / ' + levels.length, 728, 174, 27, colors.purple, 'mono')
    text(current.name, 727, 246, 52, colors.white, 'text', 432)
    const subtitle = isCase ? game.describe(current, values) + '. Can you fix the contract?' : current.mission
    wrap(subtitle, 728, 305, 28, 420)
    for (const [i, item] of levels.entries()) {
      box(42 + i * 113, 558, 102, 20, item === current ? colors.lime : '#46465c')
    }
  }

  globalThis.ArcadeCards = { render }
})()
