'use strict'

const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { readFile } = require('node:fs/promises')
const { chromium, firefox, webkit } = require('playwright')
const engine = { chromium, firefox, webkit }[process.env.ARCADE_BROWSER || 'chromium']
assert.ok(engine, 'ARCADE_BROWSER must be chromium, firefox or webkit')
const { AxeBuilder } = require('@axe-core/playwright')
require('../game/levels.js')
require('../game/engine.js')
require('../game/programs.js')

const levels = ArcadeLevels
const game = ArcadeEngine
const local = pathToFileURL(resolve(__dirname, '..', 'index.html')).href
const site = 'https://arcade.test/demo/'
const cases = [[255], [8, 3], [18, 0], [5, 5], [17], [7, 3], [3, 8, 1], [6, 6, 1], [100, 30], [60, 1, 0]]
const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' })
const heading = (page, name) => page.getByRole('heading', { name, exact: true })
let browser

before(async () => {
  const options = engine === chromium ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined } : {}
  browser = await engine.launch(options)
})
after(async () => { await browser?.close() })

async function open(t, { width = 1280, height = 800, mobile = false, url = local, setup } = {}) {
  const context = await browser.newContext({
    viewport: { width, height }, isMobile: mobile && engine !== firefox, hasTouch: mobile, reducedMotion: 'reduce',
  })
  const errors = []
  t.after(async () => {
    await context.close()
    assert.deepEqual(errors, [], 'Unexpected script or network errors')
  })
  // All resources, even the simulated HTTPS origin for clipboard/URL checks,
  // are local files. The tests need no external server.
  await context.route('https://arcade.test/**', async route => {
    const path = new URL(route.request().url()).pathname
    if (path === '/favicon.ico') return route.fulfill({ status: 204 })
    const name = path === '/demo/' ? 'index.html' : path.slice('/demo/'.length)
    if (name !== 'index.html' && !/^(game|assets|src)\/[A-Za-z0-9.-]+$/.test(name)) return route.abort()
    return route.fulfill({ path: resolve(__dirname, '..', name) })
  })
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  if (setup) await setup(page)
  await page.goto(url)
  await page.getByRole('heading', { level: 1 }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  return page
}

async function move(page, level, input) {
  for (const [i, f] of level.fields.entries()) {
    if (f.options) {
      const group = page.getByRole('radiogroup', { name: f.label })
      await group.getByText(f.options[input[i]], { exact: true }).click()
    } else {
      const slider = page.getByRole('slider', { name: f.label })
      if (input[i] === f.min || input[i] === f.max) {
        await slider.press(input[i] === f.min ? 'Home' : 'End')
      } else {
        let current = Number(await slider.inputValue())
        const delta = input[i] > current ? 1 : -1
        while (current !== input[i]) {
          await slider.press(delta === 1 ? 'ArrowRight' : 'ArrowLeft')
          current += delta
        }
      }
      assert.equal(Number(await slider.inputValue()), input[i])
    }
  }
}

async function checkLayout(page) {
  const missed = await page.evaluate(() => {
    const doc = document.documentElement
    const errors = []
    if (doc.scrollWidth > doc.clientWidth) errors.push('document')
    for (const node of document.querySelectorAll('button, h1, .readout dd, .contract, #puzzle, dialog[open]')) {
      const rect = node.getBoundingClientRect()
      if (!rect.width || !rect.height) continue
      if (rect.right > innerWidth + 1 || rect.left < -1 || node.scrollWidth - node.clientWidth > 1) {
        errors.push(node.id || node.textContent)
      }
    }
    return errors
  })
  assert.deepEqual(missed, [], 'Horizontal overflow')
}

async function audit(page) {
  const results = await new AxeBuilder({ page }).options({ preload: false }).analyze()
  assert.deepEqual(results.violations.map(issue => ({
    id: issue.id, impact: issue.impact,
    nodes: issue.nodes.map(node => [node.target, node.failureSummary]),
  })), [])
}

test('file launch, hints, keyboard test, both decoys, code switch and persistent progress', async t => {
  const page = await open(t)
  await heading(page, 'Neon blackout').waitFor()
  assert.equal(await page.getByRole('navigation').getByRole('button').count(), 10)
  await button(page, 'Play animation').click()
  await button(page, 'Pause animation').click()
  await button(page, 'How to play').click()
  await heading(page, 'How to play').waitFor()
  await page.keyboard.press('Escape')
  await button(page, 'Run test').click()
  await page.getByText(/Both outputs match/).waitFor()
  await button(page, 'Hint').click()
  await page.getByText(levels[0].hint, { exact: true }).waitFor()
  await button(page, 'Increase Brightness').click()
  await button(page, 'Decrease Brightness').click()
  const slider = page.getByRole('slider')
  await slider.press('End')
  await slider.press('Enter')
  await page.getByText('Bug found').waitFor()
  await button(page, levels[0].repairs[0].label).click()
  await page.getByText(/This still allows/).waitFor()
  await button(page, levels[0].repairs[2].label).click()
  await page.getByText(/This still allows|This rules out/).waitFor()
  await button(page, 'Change inputs').click()
  assert.equal(await slider.inputValue(), '255')
  await button(page, 'Run test').click()
  await button(page, levels[0].repairs[1].label).click()
  await button(page, 'Original').click()
  await page.getByText('Signal lost').waitFor()
  await button(page, 'Fixed').click()
  await button(page, 'View code').click()
  const modal = page.getByRole('dialog')
  assert.equal(await modal.locator('pre').textContent(), ArcadePrograms.neon.fixed)
  await button(modal, 'Original').click()
  assert.equal(await modal.locator('pre').textContent(), ArcadePrograms.neon.weak)
  const downloaded = page.waitForEvent('download')
  await button(modal, 'All cases (CSV)').click()
  const csv = await downloaded
  assert.equal(csv.suggestedFilename(), 'rattle-arcade-neon.csv')
  assert.equal(await readFile(await csv.path(), 'utf8'), game.csv(levels[0]))
  await page.keyboard.press('Escape')
  await page.reload()
  await heading(page, 'Ghost cargo').waitFor()
  await button(page, /Level 01, Neon blackout, fixed/).click()
  await button(page, 'Replay').click()
  assert.equal(await slider.inputValue(), '216')
  await button(page, 'Reset progress').click()
  await button(page, 'Cancel').click()
  await button(page, /1 \/ 10 fixed/).waitFor()
  await button(page, 'Reset progress').click()
  await button(page.getByRole('dialog'), 'Reset progress').click()
  await button(page, /0 \/ 10 fixed/).waitFor()
})

test('complete all ten levels at touch width, compare before/after, export scorecard', async t => {
  const page = await open(t, { width: 375, height: 812, mobile: true })
  for (const [i, level] of levels.entries()) {
    const input = cases[i]
    await heading(page, level.name).waitFor()
    await move(page, level, input)
    const pair = game.lookup(level, input)
    assert.notEqual(pair.weak, pair.fixed)
    assert.equal(await page.locator('#result').textContent(), level.format(input, pair.weak))
    assert.equal(await page.locator('#expected').textContent(), level.format(input, pair.fixed))
    const before = await page.locator('#art').evaluate(canvas => canvas.toDataURL())
    await checkLayout(page)
    await button(page, 'Run test').click()
    await page.getByText('Bug found').waitFor()
    for (const option of level.repairs.filter(option => game.testRepair(level, input, option))) {
      await button(page, option.label).click()
      await page.getByText(/This still allows|This rules out/).waitFor()
    }
    await checkLayout(page)
    const correct = level.repairs.find(option => !game.testRepair(level, input, option))
    await button(page, correct.label).click()
    await page.getByText(/incorrect cases fixed/).waitFor()
    const after = await page.locator('#art').evaluate(canvas => canvas.toDataURL())
    assert.notEqual(before, after, 'Visual change missing on level ' + level.id)
    assert.equal(await page.locator('#result').textContent(), level.format(input, pair.fixed))
    await checkLayout(page)
    await button(page, i + 1 === levels.length ? 'See results' : 'Next level').click()
  }
  await heading(page, 'Arcade cleared!').waitFor()
  await button(page, 'Share score').click()
  const summary = await page.getByRole('textbox').inputValue()
  assert.match(summary, /10\/10 fixed/)
  assert.doesNotMatch(summary, /file:|Users|Documents/)
  const download = page.waitForEvent('download')
  await button(page, 'Save card').click()
  const file = await download
  assert.match(file.suggestedFilename(), /^rattle-arcade-core-score\.png$/)
  const png = await readFile(await file.path())
  assert.equal(png.readUInt32BE(16), 1200)
  assert.equal(png.readUInt32BE(20), 630)
  await page.keyboard.press('Escape')
  await page.reload()
  await button(page, /10 \/ 10 fixed/).waitFor()
})

test('static HTTPS at a subpath, exact input links, browser history and rejected data', async t => {
  const page = await open(t, { url: site + '?private=should-never-share#budget/82,29' })
  await heading(page, 'Bot budget').waitFor()
  await button(page, 'Share').click()
  const preview = page.getByRole('img', { name: /downloadable card/ })
  const image = await preview.evaluate(canvas => canvas.toDataURL())
  await button(page, 'Inputs').click()
  assert.notEqual(image, await preview.evaluate(canvas => canvas.toDataURL()))
  const summary = await page.getByRole('textbox').inputValue()
  assert.ok(summary.endsWith(site + '#budget/82,29'), summary)
  assert.doesNotMatch(summary, /private/)
  await page.keyboard.press('Escape')
  await button(page, /Level 10/).click()
  await heading(page, 'Critical mass').waitFor()
  await page.goBack()
  await heading(page, 'Bot budget').waitFor()
  assert.equal(await page.getByRole('slider', { name: 'Already spent' }).inputValue(), '82')
  await page.goto(site + '#neon/999')
  await heading(page, 'Neon blackout').waitFor()
  assert.equal(await page.getByRole('slider').inputValue(), '216')
})

test('storage blocked, no motion, narrow view and graceful clipboard fallback', async t => {
  const page = await open(t, { width: 320, height: 640, url: local + '#race/4,4,1',
    setup: page => page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage disabled') } })
      Object.defineProperty(navigator, 'clipboard', { value: undefined })
    }),
  })
  await page.getByText('Progress lasts for this session').waitFor()
  await button(page, 'Play animation').waitFor()
  await checkLayout(page)
  await button(page, 'Run test').click()
  await button(page, /On equal times/).click()
  await button(page, 'Share').click()
  await button(page, 'Copy text').click()
  await page.getByText(/Copy the selected text/).waitFor()
  await checkLayout(page)
})

test('axe checks puzzle, repair, result and dialogs', async t => {
  const page = await open(t, { url: site + '#core/52,1,0' })
  await audit(page)
  await button(page, 'Run test').click()
  await audit(page)
  await button(page, /Without override/).click()
  await audit(page)
  for (const name of ['View code', 'How to play', 'Share', /View progress/, 'About Rattle', 'Reset progress']) {
    await button(page, name).click()
    await audit(page)
    await page.keyboard.press('Escape')
  }
})
