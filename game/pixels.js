/* Original pixel-art tools. All artwork is drawn on a 320 × 192 grid.
 * Static scenery is cached. Only the current stage's actors move. */
(() => {
  'use strict'

  const width = 320
  const height = 192
  const ink = '#0d102b'
  const cream = '#fff4cc'
  const lime = '#c5ff6b'
  const aqua = '#55f6ef'
  const pink = '#ff618f'
  const glyphs = {
    A: '0e11111f111111', B: '1e11111e11111e', C: '0f10101010100f', D: '1e11111111111e',
    E: '1f10101e10101f', F: '1f10101e101010', G: '0f10101311110f', H: '1111111f111111',
    I: '1f04040404041f', J: '0702020212120c', K: '11121418141211', L: '1010101010101f',
    M: '111b1515111111', N: '11191513111111', O: '0e11111111110e', P: '1e11111e101010',
    Q: '0e11111115120d', R: '1e11111e141211', S: '0f10100e01011e', T: '1f040404040404',
    U: '1111111111110e', V: '11111111110a04', W: '1111111515150a', X: '11110a040a1111',
    Y: '11110a04040404', Z: '1f01020408101f',
    0: '0e11131519110e', 1: '040c040404040e', 2: '0e11010204081f', 3: '1e01010e01011e',
    4: '02060a121f0202', 5: '1f10101e01011e', 6: '0e10101e11110e', 7: '1f010204040808',
    8: '0e11110e11110e', 9: '0e11110f01010e', '+': '0004041f040400',
    '-': '0000001f000000', '/': '00010204081000', ':': '00040000040000', '.': '00000000000404',
  }

  const round = Math.round
  const hash = (n) => {
    let x = n | 0
    x ^= x >>> 16
    x = Math.imul(x, 0x7feb352d)
    x ^= x >>> 15
    x = Math.imul(x, 0x846ca68b)
    x ^= x >>> 16
    return (x >>> 0) / 4294967296
  }

  function painter(canvas) {
    const ctx = canvas.getContext('2d', { alpha: false })
    ctx.imageSmoothingEnabled = false

    function box(x, y, w, h, color) {
      ctx.fillStyle = color
      ctx.fillRect(round(x), round(y), round(w), round(h))
    }

    function line(x1, y1, x2, y2, color, size = 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))))
      ctx.fillStyle = color
      for (let i = 0; i <= n; i++) {
        ctx.fillRect(round(x1 + (x2 - x1) * i / n), round(y1 + (y2 - y1) * i / n), size, size)
      }
    }

    function ellipse(x, y, rx, ry, color) {
      if (rx <= 0 || ry <= 0) return
      for (let row = -ry; row <= ry; row++) {
        const dx = Math.floor(rx * Math.sqrt(1 - row * row / (ry * ry)))
        box(x - dx, y + row, dx * 2 + 1, 1, color)
      }
    }

    function poly(vertices, color) {
      const ys = vertices.map(point => point[1])
      const min = Math.ceil(Math.min(...ys))
      const max = Math.floor(Math.max(...ys))
      for (let y = min; y <= max; y++) {
        const xs = []
        let [ax, ay] = vertices.at(-1)
        for (const [bx, by] of vertices) {
          if ((ay > y) !== (by > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay))
          ax = bx
          ay = by
        }
        xs.sort((a, b) => a - b)
        for (let i = 0; i + 1 < xs.length; i += 2) box(xs[i], y, xs[i + 1] - xs[i], 1, color)
      }
    }

    function bevel(x, y, w, h, color, highlight, shadow, cut = 3) {
      box(x + cut, y, w - 2 * cut, h, color)
      box(x, y + cut, w, h - 2 * cut, color)
      if (highlight) {
        box(x + cut, y, w - 2 * cut, 2, highlight)
        box(x, y + cut, 2, h - cut * 2, highlight)
      }
      if (shadow) {
        box(x + cut, y + h - 2, w - 2 * cut, 2, shadow)
        box(x + w - 2, y + cut, 2, h - cut * 2, shadow)
      }
    }

    function gradient(top, bottom, palette, bands = 40) {
      const rgb = palette.map(c => [1, 3, 5].map(offset => parseInt(c.slice(offset, offset + 2), 16)))
      for (let y = top; y < bottom; y++) {
        const f = Math.floor(bands * (y - top) / (bottom - top)) / bands * (rgb.length - 1)
        const i = Math.floor(f)
        const color = rgb[i].map((v, j) => round(v + (rgb[i + 1][j] - v) * (f - i)))
        box(0, y, width, 1, 'rgb(' + color.join(',') + ')')
      }
    }

    function label(s, x, y, color, scale = 1, align = 'center') {
      const text = String(s)
      const len = (text.length * 6 - 1) * scale
      if (align === 'center') x -= round(len / 2)
      if (align === 'right') x -= len
      for (const char of text) {
        const pattern = glyphs[char.toUpperCase()]
        if (pattern) {
          for (let row = 0; row < 7; row++) {
            const bits = parseInt(pattern.slice(2 * row, 2 * row + 2), 16)
            for (let col = 0; col < 5; col++) {
              if (bits & (16 >> col)) box(x + col * scale, y + row * scale, scale, scale, color)
            }
          }
        }
        x += scale * 6
      }
    }

    function sparkle(x, y, size, color) {
      box(x, y - size, 1, 2 * size + 1, color)
      box(x - size, y, 2 * size + 1, 1, color)
    }

    function stars(count, limit, palette = ['#dccaff', '#ffc6a4', '#88a5ff']) {
      for (let n = 0; n < count; n++) {
        const x = hash(n + 61) * width
        const y = hash(n + 801) * limit
        sparkle(x, y, n % 24 === 0 ? 1 : 0, palette[n % palette.length])
      }
    }

    function panel(x, y, w, h, color = '#323e72', high = '#6478a6') {
      bevel(x - 2, y - 2, w + 4, h + 4, ink)
      bevel(x, y, w, h, color, high, ink)
      bevel(x + 4, y + 4, w - 8, h - 8, ink)
    }

    function sprite(rows, x, y, key, scale = 1, flipped = false) {
      rows.forEach((row, sy) => {
        for (let sx = 0; sx < row.length; sx++) {
          const color = key[row[sx]]
          if (color) box(x + (flipped ? row.length - sx - 1 : sx) * scale, y + sy * scale, scale, scale, color)
        }
      })
    }

    return { ctx, box, line, ellipse, poly, bevel, gradient, label, sparkle, stars, panel, sprite }
  }

  function canvas() {
    const node = document.createElement('canvas')
    node.width = width
    node.height = height
    return node
  }

  const scenes = {}
  const scenery = new Map()
  function render(node, id, values, result, frame = 0) {
    const scene = scenes[id]
    if (!scenery.has(id)) {
      const layer = canvas()
      scene.background(painter(layer))
      scenery.set(id, layer)
    }
    if (node.width !== width || node.height !== height) {
      node.width = width
      node.height = height
    }
    const draw = painter(node)
    draw.ctx.drawImage(scenery.get(id), 0, 0)
    scene.play(draw, values, result, frame)
  }

  globalThis.ArcadePixels = { scenes, canvas, render, hash, ink, cream, lime, aqua, pink }
})()
