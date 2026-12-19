/* Hognose runs without a server, including when opened from file://. */
(() => {
  'use strict'
  const levels = ArcadeLevels
  const game = ArcadeEngine
  const pixels = ArcadePixels
  const byId = id => document.getElementById(id)
  const pad = n => String(n).padStart(2, '0')
  const number = n => n.toLocaleString('en-US')
  const icon = id => '<svg class="ico" aria-hidden="true"><use href="#' + id + '-icon"/></svg>'
  const siteKey = 'rattle-arcade:v1'
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
  const art = byId('art')
  const dialog = byId('dialog')
  const panel = byId('dialog-body')
  const content = byId('content')
  let canSave = true
  let sound = false
  let animate = !motionPreference.matches
  let audio
  let frame = 0
  let level, input, phase, showFixed, hint
  const solved = new Map()

  function loadProgress() {
    try {
      const raw = localStorage.getItem(siteKey)
      if (raw === null) return
      const saved = JSON.parse(raw)
      for (const item of levels) {
        const values = saved?.[item.id]
        if (!game.valid(item, values)) continue
        const { weak, fixed } = game.lookup(item, values)
        if (weak !== fixed) solved.set(item.id, values)
      }
    } catch {
      canSave = false
    }
  }

  function saveProgress() {
    try {
      if (solved.size) localStorage.setItem(siteKey, JSON.stringify(Object.fromEntries(solved)))
      else localStorage.removeItem(siteKey)
      canSave = true
    } catch {
      canSave = false
    }
    refreshScores()
  }

  function tone(notes) {
    if (!sound) return
    try {
      audio ??= new AudioContext()
      if (audio.state === 'suspended') audio.resume().catch(() => {})
      notes.forEach((frequency, i) => {
        const oscillator = audio.createOscillator()
        const gain = audio.createGain()
        const time = audio.currentTime + i * 0.095
        oscillator.type = 'square'
        oscillator.frequency.value = frequency
        gain.gain.setValueAtTime(0.0001, time)
        gain.gain.exponentialRampToValueAtTime(0.027, time + 0.005)
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12)
        oscillator.connect(gain).connect(audio.destination)
        oscillator.start(time)
        oscillator.stop(time + 0.125)
      })
    } catch {
      sound = false
      byId('sound').disabled = true
      byId('sound').title = 'Sound unavailable'
    }
  }

  function buildRail() {
    for (const [index, item] of levels.entries()) {
      const button = document.createElement('button')
      const name = pad(index + 1) + ' ' + item.name
      button.id = 'choose-' + item.id
      button.className = 'level'
      button.title = item.name
      const miniature = pixels.canvas()
      const initial = game.start(item)
      pixels.render(miniature, item.id, initial, game.lookup(item, initial).weak)
      miniature.setAttribute('aria-hidden', 'true')
      button.innerHTML = '<span class="index">' + pad(index + 1) + '</span><span class="fixed" hidden>' + icon('check') + '</span>'
      button.append(miniature)
      button.addEventListener('click', () => navigate(item))
      const showName = () => { byId('hover-name').textContent = name }
      const clearName = () => { byId('hover-name').textContent = '' }
      button.addEventListener('mouseenter', showName)
      button.addEventListener('focus', showName)
      button.addEventListener('mouseleave', clearName)
      button.addEventListener('blur', clearName)
      byId('levels').append(button)
    }
  }

  function refreshScores() {
    byId('total').textContent = solved.size + ' / ' + levels.length
    byId('progress').setAttribute('aria-label', byId('total').textContent + ' fixed. View progress')
    byId('storage').textContent = canSave ? 'Progress saved on this device' : 'Progress lasts for this session'
    for (const [index, item] of levels.entries()) {
      const node = byId('choose-' + item.id)
      const done = solved.has(item.id)
      node.setAttribute('aria-label', 'Level ' + pad(index + 1) + ', ' + item.name + (done ? ', fixed' : ''))
      node.querySelector('.fixed').hidden = !done
      if (item === level) node.setAttribute('aria-current', 'step')
      else node.removeAttribute('aria-current')
    }
  }

  function paint() {
    const pair = game.lookup(level, input)
    pixels.render(art, level.id, input, showFixed ? pair.fixed : pair.weak, frame)
  }

  function refreshDisplay() {
    const pair = game.lookup(level, input)
    const value = showFixed ? pair.fixed : pair.weak
    const observed = level.format(input, value)
    const required = level.format(input, pair.fixed)
    const meetsRule = showFixed ? value === level.expected(...input) : level.allows(input, value)
    byId('result').textContent = observed
    byId('result-label').textContent = showFixed ? 'Fixed output' : 'Output'
    byId('contract-label').textContent = phase === 'done' ? (showFixed ? 'Fixed rule' : 'Original rule') : 'Contract'
    byId('live').textContent = 'Output ' + observed + '. Expected ' + required + '. Contract ' + (meetsRule ? 'holds.' : 'fails.')
    byId('expected').textContent = required
    byId('result').classList.toggle('wrong', value !== pair.fixed)
    byId('holds').innerHTML = meetsRule ? icon('check') + 'Holds' : 'Failed'
    byId('blackout').hidden = level.id !== 'neon' || value !== 0 || input[0] === 0
    byId('compare').hidden = phase !== 'done'
    byId('original').setAttribute('aria-pressed', String(!showFixed))
    byId('patched').setAttribute('aria-pressed', String(showFixed))
    art.setAttribute('aria-label', level.name + '. ' + game.describe(level, input) +
      '. Output ' + observed + '. Expected ' + required + '.')
    paint()
  }

  function focusPuzzle(scroll = false) {
    byId('puzzle').focus({ preventScroll: true })
    if (scroll) {
      const stage = document.querySelector('.stage')
      const node = phase === 'repair' && innerWidth < 901 ? byId('puzzle') : stage
      if (node.getBoundingClientRect().top < -4 || node.getBoundingClientRect().bottom > innerHeight) {
        node.scrollIntoView({ block: 'start' })
      }
    }
  }

  function load(item, replay = null, focus = true) {
    level = item
    const hasResult = solved.has(item.id) && !replay
    input = replay || (hasResult ? solved.get(item.id).slice() : game.start(item))
    frame = 0
    hint = false
    byId('title').textContent = item.name
    document.title = item.name + ' · Hognose · Rattle Arcade'
    byId('level-label').textContent = 'Level ' + pad(levels.indexOf(item) + 1) + ' / ' + levels.length
    refreshScores()
    setPhase(hasResult ? 'done' : 'find', focus)
  }

  function navigate(item, replay = null, replace = false) {
    const hash = '#' + item.id
    if (location.hash !== hash) {
      try {
        history[replace ? 'replaceState' : 'pushState'](null, '', hash)
      } catch {
        location.hash = hash
      }
    }
    load(item, replay)
    tone([523, 659])
  }

  function route(focus = true) {
    const parsed = game.parseHash(location.hash, levels)
    if (parsed) load(parsed.level, parsed.input, focus)
    else if (!focus || !location.hash) load(levels.find(item => !solved.has(item.id)) || levels[0], null, focus)
  }

  function codeButton() {
    return '<button type="button" class="code-button" id="view-code">' + icon('code') + 'View code</button>'
  }

  function contract(text, heading = 'Rattle contract') {
    return '<div class="contract"><div class="contract-head"><span>' + icon('shield') + heading +
      '</span>' + codeButton() + '</div><p>' + text + '</p></div>'
  }

  function setPhase(next, focus = true) {
    phase = next
    showFixed = phase === 'done'
    hint = false
    byId('feedback').textContent = ''
    byId('difficulty').textContent = phase === 'find' ? level.difficulty :
      phase === 'repair' ? 'Bug found' : 'Fixed'
    byId('difficulty').dataset.state = phase
    if (phase === 'find') searchForm()
    if (phase === 'repair') repairForm()
    if (phase === 'done') resultView()
    byId('view-code').addEventListener('click', showSource)
    refreshDisplay()
    if (focus) focusPuzzle(true)
  }

  function searchForm() {
    content.innerHTML = '<p class="mission">' + level.mission + '</p>' + contract(level.promise) +
      '<form id="test"><div class="inputs"></div><div class="actions">' +
      '<button type="submit" class="primary">' + icon('play') + 'Run test</button>' +
      '<button type="button" id="hint" class="outline" aria-pressed="false">' + icon('bulb') + 'Hint</button>' +
      '</div></form>'

    function update(index, value) {
      input[index] = value
      if (!hint) byId('feedback').textContent = ''
      refreshDisplay()
    }

    const fields = content.querySelector('.inputs')
    for (const [index, field] of level.fields.entries()) {
      const row = document.createElement('div')
      const id = 'field-' + field.name
      if (field.options) {
        row.className = 'choice-field'
        row.setAttribute('role', 'radiogroup')
        row.setAttribute('aria-label', field.label)
        row.innerHTML = '<div>' + field.label + '</div><div class="pair">' +
          field.options.map((value, i) => '<label><input type="radio" name="' + id + '" value="' + i + '"' +
            (input[index] === i ? ' checked' : '') + '><span>' + value + '</span></label>').join('') + '</div>'
        row.addEventListener('change', event => update(index, Number(event.target.value)))
      } else {
        row.innerHTML = '<div class="field-head"><label for="' + id + '">' + field.label +
          '</label><output for="' + id + '"></output></div><div class="slider">' +
          '<button type="button" class="icon-button outline" aria-label="Decrease ' + field.label + '">' + icon('minus') + '</button>' +
          '<input type="range" id="' + id + '" min="' + field.min + '" max="' + field.max + '" value="' + input[index] + '">' +
          '<button type="button" class="icon-button outline" aria-label="Increase ' + field.label + '">' + icon('plus') + '</button></div>' +
          '<div class="range-limits" aria-hidden="true"><span>' + field.min + '</span><span>' + field.max + '</span></div>'
        const range = row.querySelector('input')
        const value = row.querySelector('output')
        const [minus, plus] = row.querySelectorAll('button')
        function sync() {
          const current = range.valueAsNumber
          value.value = range.value
          range.style.setProperty('--position', ((current - field.min) / (field.max - field.min) * 100) + '%')
          minus.disabled = current === field.min
          plus.disabled = current === field.max
        }
        function changed() {
          sync()
          update(index, range.valueAsNumber)
        }
        range.addEventListener('input', changed)
        minus.addEventListener('click', () => { range.stepDown(); changed() })
        plus.addEventListener('click', () => { range.stepUp(); changed() })
        range.addEventListener('keydown', event => {
          if (event.key === 'Enter') { event.preventDefault(); byId('test').requestSubmit() }
        })
        sync()
      }
      fields.append(row)
    }

    byId('hint').addEventListener('click', () => {
      hint = !hint
      byId('hint').setAttribute('aria-pressed', String(hint))
      byId('feedback').textContent = hint ? level.hint : ''
    })
    byId('test').addEventListener('submit', event => {
      event.preventDefault()
      const { weak, fixed } = game.lookup(level, input)
      if (weak !== fixed && level.allows(input, weak)) {
        tone([330, 494, 659])
        setPhase('repair')
      } else {
        hint = false
        byId('hint').setAttribute('aria-pressed', 'false')
        byId('feedback').textContent = 'Both outputs match. Change the inputs until they disagree, then run the test again.'
        tone([294, 220])
      }
    })
  }

  function repairForm() {
    const { weak, fixed } = game.lookup(level, input)
    content.innerHTML = '<p class="inputs-text">' + game.describe(level, input) + ' · Got ' + level.format(input, weak) +
      ', expected ' + level.format(input, fixed) + '</p>' +
      '<p class="mission">The contract still holds. Which extra rule guarantees the right result for <strong>every</strong> input?</p>' +
      '<div class="answers"></div><div class="back-row"><button id="change">' + icon('again') + 'Change inputs</button>' +
      codeButton() + '</div>'
    for (const [i, repair] of level.repairs.entries()) {
      const button = document.createElement('button')
      button.className = 'outline'
      button.innerHTML = '<span class="letter" aria-hidden="true">' + 'ABC'[i] + '</span>' + repair.label
      button.addEventListener('click', () => {
        const example = game.testRepair(level, input, repair)
        if (example) {
          const expected = level.format(example.input, level.expected(...example.input))
          const outcome = level.format(example.input, example.output)
          const reason = example.kind === 'reject' ?
            'This rules out the correct result (' + outcome + ').' :
            'This still allows ' + outcome + ' when the answer should be ' + expected + '.'
          button.classList.add('miss')
          byId('feedback').textContent = game.describe(level, example.input) + '. ' + reason
          tone([330, 247])
          return
        }
        solved.set(level.id, input.slice())
        saveProgress()
        tone(solved.size === levels.length ? [392, 523, 659, 784, 1047] : [523, 659, 784])
        setPhase('done')
      })
      content.querySelector('.answers').append(button)
    }
    byId('change').addEventListener('click', () => setPhase('find'))
  }

  function resultView() {
    const { total, wrong } = game.summary(level)
    const winner = level.repairs.find(repair => !game.testRepair(level, input, repair))
    const complete = solved.size === levels.length
    content.innerHTML = '<p class="done-stats">' + number(wrong) + ' incorrect cases fixed. All ' +
      number(total) + ' inputs now match.</p><p class="why">' + level.lesson + '</p>' +
      contract(winner.label, 'Stronger rule') +
      '<div class="actions"><button id="next" class="primary">' +
      (complete ? 'See results' + icon('cup') : 'Next level' + icon('arrow')) + '</button>' +
      '<button id="replay" class="outline">' + icon('again') + 'Replay</button></div>'
    byId('next').addEventListener('click', () => {
      if (complete) showScores()
      else {
        const i = levels.indexOf(level)
        navigate([...levels.slice(i + 1), ...levels.slice(0, i)].find(item => !solved.has(item.id)))
      }
    })
    byId('replay').addEventListener('click', () => navigate(level, game.start(level), true))
  }

  function modal(title, html, kind = '') {
    panel.innerHTML = html
    byId('dialog-title').textContent = title
    dialog.className = kind
    byId('notice').textContent = ''
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    byId('close').focus({ preventScroll: true })
  }

  function showSource() {
    const canCompare = phase === 'done'
    modal('Rattle source', (canCompare ?
      '<div class="tabs"><button id="weak-code">Original</button><button id="fixed-code">Fixed</button></div>' : '') +
      '<pre><code id="source"></code></pre>' +
      '<p id="code-note"></p><hr><p class="dialog-small">The browser reads precomputed outputs. ' +
      'It checks finite cases locally. Run the Rattle proof targets separately with Bazel.</p>' +
      '<div class="actions"><button class="outline" id="copy-code">' + icon('copy') + 'Copy code</button>' +
      '<a class="source-link" href="src/lib.rt" download>Full source</a>' +
      (canCompare ? '<button id="export-csv" class="quiet">' + icon('save') + 'All cases (CSV)</button>' : '') + '</div>', 'code')
    function display(fixed) {
      const code = ArcadePrograms[level.id][fixed ? 'fixed' : 'weak']
      const node = byId('source')
      node.replaceChildren()
      const pattern = /(\b(?:fn|pub|requires|ensures|if|else|cond|ltb|result)\b|\d+|[≡×→≤⊎])/g
      for (const token of code.split(pattern)) {
        const span = document.createElement('span')
        span.textContent = token
        if (/^\d+$/.test(token)) span.className = 'value'
        else if (/^[≡×→≤⊎]$/.test(token)) span.className = 'math'
        else if (/^\w+$/.test(token)) span.className = 'keyword'
        node.append(span)
      }
      byId('code-note').textContent = fixed ? level.lesson : level.promise
      if (canCompare) {
        byId('weak-code').setAttribute('aria-pressed', String(!fixed))
        byId('fixed-code').setAttribute('aria-pressed', String(fixed))
      }
      byId('notice').textContent = ''
    }
    display(showFixed)
    if (canCompare) {
      byId('weak-code').onclick = () => display(false)
      byId('fixed-code').onclick = () => display(true)
      byId('export-csv').onclick = () => {
        const csv = game.csv(level)
        const link = document.createElement('a')
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
        link.download = 'rattle-arcade-' + level.id + '.csv'
        link.href = url
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
    }
    byId('copy-code').onclick = () => copy(byId('source'))
  }

  async function copy(node) {
    const text = node.value ?? node.textContent
    try {
      await navigator.clipboard.writeText(text)
      byId('notice').textContent = 'Copied.'
    } catch {
      if (node.select) {
        node.focus()
        node.select()
      } else {
        const range = document.createRange()
        range.selectNodeContents(node)
        getSelection().removeAllRanges()
        getSelection().addRange(range)
      }
      byId('notice').textContent = 'Your browser blocked clipboard access. Copy the selected text manually.'
    }
  }

  function shareText(mode) {
    const score = levels.map(item => solved.has(item.id) ? '🟩' : '⬛').join('')
    const text = mode === 'score' ? 'Hognose · ' + solved.size + '/10 fixed\n' + score :
      mode === 'case' ? 'Hognose · ' + level.name + '\n' + game.describe(level, input) + '\nCan you fix the contract?' :
        'Hognose · ' + level.name + '\n' + level.mission
    const hash = '#' + level.id + (mode === 'case' ? '/' + input.join(',') : '')
    if (!['http:', 'https:'].includes(location.protocol) || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
      return text + '\n\nOpen Hognose at ' + hash
    }
    return text + '\n\n' + location.origin + location.pathname + hash
  }

  function showShare(startMode = 'level') {
    const modes = [['level', 'Level'], ['case', 'Inputs'], ['score', 'Score']]
    modal('Share Hognose', '<div class="tabs">' + modes.map(([name, title]) =>
      '<button data-share="' + name + '">' + title + '</button>').join('') + '</div>' +
      '<canvas id="share-preview" role="img" aria-label="Preview of downloadable card"></canvas>' +
      '<textarea readonly id="share-text" aria-label="Share text" rows="4"></textarea>' +
      '<div class="actions"><button class="primary" id="copy-share">' + icon('copy') + 'Copy text</button>' +
      '<button class="outline" id="card">' + icon('save') + 'Save card</button></div>')
    const options = [...panel.querySelectorAll('[data-share]')]
    let mode
    function select(next) {
      mode = next
      options.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.share === next)))
      byId('share-text').value = shareText(next)
      ArcadeCards.render(byId('share-preview'), next, level, input, solved)
      byId('notice').textContent = ''
    }
    options.forEach(button => button.onclick = () => select(button.dataset.share))
    select(startMode)
    byId('copy-share').onclick = () => copy(byId('share-text'))
    byId('card').onclick = () => {
      const link = document.createElement('a')
      link.download = 'rattle-arcade-' + level.id + '-' + mode + '.png'
      link.href = byId('share-preview').toDataURL()
      link.click()
    }
  }

  function showScores() {
    const count = solved.size
    const missed = levels.filter(item => !solved.has(item.id))
    modal(count === levels.length ? 'Arcade cleared!' : count + ' of ' + levels.length + ' fixed',
      '<div class="scores">' + levels.map((item, i) => '<div class="' + (solved.has(item.id) ? 'pass' : '') +
      '">' + pad(i + 1) + ' ' + item.name + (solved.has(item.id) ? icon('check') : '') + '</div>').join('') +
      '</div><hr><p>' + (missed.length ? 'Find a mismatch and repair the contract to complete a level.' :
        'You repaired all ten contracts. A proof can only guarantee what someone remembered to ask for.') + '</p>' +
      '<div class="actions"><button id="scores-share" class="primary">' + icon('share') + 'Share score</button>' +
      (missed.length ? '<button id="resume" class="outline">Resume</button>' : '') + '</div>')
    byId('scores-share').onclick = () => showShare('score')
    if (missed.length) byId('resume').onclick = () => {
      dialog.close()
      if (solved.has(level.id)) navigate(missed[0])
    }
  }

  function showHelp() {
    modal('How to play',
      '<p>A contract is a promise a program makes. A bug can still slip through when the promise leaves something out.</p>' +
      '<ol><li><strong>Find a mismatch.</strong> Change the inputs until Output and Expected disagree. The contract will still hold.</li>' +
      '<li><strong>Run the test.</strong> That input is a counterexample to the intended behavior.</li>' +
      '<li><strong>Repair the rule.</strong> Choose a condition that allows every correct result and rules out every wrong one. You can retry or jump to any level.</li></ol>' +
      '<hr><p class="dialog-small">Use Tab to move between controls. Arrow keys change inputs. Enter runs a test from a slider. Escape closes dialogs.</p>' +
      '<div class="actions"><button id="start" class="primary">Play</button><button id="learn" class="outline">About Rattle</button></div>')
    byId('start').onclick = () => dialog.close()
    byId('learn').onclick = showAbout
  }

  function showAbout() {
    modal('About Rattle',
      '<p><strong>Rattle</strong> is a research language from Anthropic. It can check proofs that code meets its written contracts. A precise proof can still leave room for a surprising result.</p>' +
      '<p><strong>In the source</strong>, <code>requires</code> limits the inputs and <code>ensures</code> states what must hold on return. Read ≡ as equality, × as “and”, ⊎ as “or” and → as “implies”.</p>' +
      '<p><strong>In this arcade</strong>, precomputed output pairs drive the illustrations. Your browser checks candidate repairs against every valid input and every byte output. The native Rattle proof targets run separately.</p>' +
      '<hr><p class="dialog-small">An independent educational project. The Rattle research preview has known limitations. ' +
      '<a href="https://github.com/anthropics/rattle" target="_blank" rel="noreferrer">Read the upstream guide</a>.</p>')
  }

  function motionLabel() {
    byId('motion').innerHTML = icon(animate ? 'pause' : 'play')
    const label = animate ? 'Pause animation' : 'Play animation'
    byId('motion').title = label
    byId('motion').setAttribute('aria-label', label)
  }

  byId('sound').onclick = () => {
    sound = !sound
    tone([440, 660])
    byId('sound').setAttribute('aria-pressed', String(sound))
    byId('sound').innerHTML = icon(sound ? 'voice' : 'mute')
    if (!byId('sound').disabled) byId('sound').title = sound ? 'Turn sound off' : 'Turn sound on'
  }
  byId('motion').onclick = () => { animate = !animate; motionLabel() }
  motionPreference.addEventListener('change', () => { animate = !motionPreference.matches; motionLabel() })
  byId('help').onclick = showHelp
  byId('about').onclick = showAbout
  byId('share').onclick = () => showShare(phase === 'done' ? 'score' : 'level')
  byId('progress').onclick = showScores
  byId('close').onclick = () => dialog.close()
  byId('original').onclick = () => { showFixed = false; refreshDisplay() }
  byId('patched').onclick = () => { showFixed = true; refreshDisplay() }
  byId('reset').onclick = () => {
    modal('Reset progress?', '<p>All saved fixes on this device will be cleared. This cannot be undone.</p>' +
      '<div class="actions"><button id="cancel" class="outline">Cancel</button>' +
      '<button id="confirm" class="primary">Reset progress</button></div>')
    byId('cancel').onclick = () => dialog.close()
    byId('confirm').onclick = () => {
      dialog.close()
      solved.clear()
      saveProgress()
      navigate(levels[0], null, true)
    }
  }
  window.addEventListener('hashchange', () => { if (dialog.open) dialog.close(); route() })
  document.addEventListener('keydown', event => {
    if (!dialog.open && event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) showHelp()
  })
  loadProgress()
  buildRail()
  motionLabel()
  route(false)
  setInterval(() => {
    if (animate && !dialog.open && !document.hidden) {
      frame++
      paint()
    }
  }, 120)
})()
