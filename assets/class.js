document.addEventListener('site-open', () => {
  const get = id => document.getElementById(id)
  const main = get('main')
  const stages = [
    { name: 'Pause', seconds: 60, text: 'Write the worry in the example as one sentence.' },
    { name: 'Check', seconds: 120, text: 'In pairs, look at the health page about headaches. Find who wrote it and when.' },
    { name: 'Ask', seconds: 120, text: 'Write the one question you would take to a doctor or health worker.' }
  ]
  const last = stages.length + 1
  let step = -1
  let remaining = 0
  let endAt = 0
  let tickID
  let audio
  let sound = true

  function prepareSound() {
    if (!sound) return
    try {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) throw new Error('No audio support')
      audio ??= new Audio()
      if (audio.state === 'suspended') audio.resume().catch(unavailable)
    } catch {
      unavailable()
    }
  }
  function unavailable() {
    sound = false
    get('sound').setAttribute('aria-pressed', 'false')
    get('sound').querySelector('span').textContent = 'Sound unavailable'
    get('sound').disabled = true
  }
  function chime() {
    if (!sound || !audio || audio.state !== 'running') return
    const oscillator = audio.createOscillator()
    const volume = audio.createGain()
    const t = audio.currentTime
    oscillator.type = 'sine'
    oscillator.frequency.value = 540
    volume.gain.setValueAtTime(0, t)
    volume.gain.linearRampToValueAtTime(.065, t + .045)
    volume.gain.exponentialRampToValueAtTime(.0001, t + .84)
    oscillator.connect(volume).connect(audio.destination)
    oscillator.start(t)
    oscillator.stop(t + .85)
  }
  get('sound').addEventListener('click', () => {
    sound = !sound
    get('sound').setAttribute('aria-pressed', String(sound))
    get('sound').querySelector('span').textContent = sound ? 'Sound on' : 'Sound off'
    if (sound) prepareSound()
  })

  const start = get('start')
  const pause = get('pause')
  const forward = get('forward')
  const status = get('timer-status')
  function drawTime() {
    const seconds = Math.ceil(remaining / 1000)
    const minutes = Math.floor(seconds / 60)
    get('time').textContent = minutes + ':' + String(seconds % 60).padStart(2, '0')
    get('progress').value = seconds
    get('progress').setAttribute('aria-valuetext', seconds + ' seconds left')
  }
  function stop() {
    clearTimeout(tickID)
    endAt = 0
  }
  // Use a deadline so background timer throttling never adds extra seconds.
  function tick() {
    clearTimeout(tickID)
    if (!endAt) return
    remaining = Math.max(0, endAt - performance.now())
    drawTime()
    if (remaining === 0) {
      stop()
      status.textContent = 'Time’s up. Select Next.'
      start.disabled = pause.disabled = true
      chime()
      return
    }
    tickID = setTimeout(tick, remaining % 1000 || 1000)
  }
  start.addEventListener('click', () => {
    if (endAt || !remaining) return
    prepareSound()
    endAt = performance.now() + remaining
    start.disabled = true
    pause.disabled = false
    status.textContent = 'Running'
    tick()
  })
  pause.addEventListener('click', () => {
    if (!endAt) return
    tick()
    if (!remaining) return
    stop()
    status.textContent = 'Paused'
    start.querySelector('span').textContent = 'Resume'
    start.disabled = false
    pause.disabled = true
  })
  document.addEventListener('visibilitychange', tick)
  window.addEventListener('pageshow', tick)

  function show(position) {
    stop()
    step = position
    const stage = stages[position - 1]
    const presenting = position >= 0
    get('teacher').hidden = presenting
    get('teacher-tag').hidden = presenting
    get('to-teacher').hidden = !presenting
    get('example').hidden = position !== 0
    get('timed').hidden = !stage
    get('end').hidden = position !== last
    get('controls').hidden = !presenting
    get('timer-controls').hidden = !stage
    document.body.classList.toggle('presenting', presenting)
    forward.querySelector('span').textContent = position === last ? 'Finish' : 'Next'
    if (stage) {
      get('stage-title').textContent = stage.name
      get('instruction').textContent = stage.text
      get('stage-count').textContent = 'Step ' + position + ' of ' + stages.length
      remaining = stage.seconds * 1000
      get('progress').max = stage.seconds
      start.disabled = false
      pause.disabled = true
      start.querySelector('span').textContent = 'Start'
      status.textContent = 'Ready'
      drawTime()
    } else {
      remaining = 0
    }
    main.querySelector('section:not([hidden]) h1, #teacher:not([hidden]) h1').focus({ preventScroll: true })
    if (document.fullscreenElement || main.classList.contains('maximised')) main.scrollTop = 0
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }

  get('example-copy').textContent = get('example').querySelector('blockquote').textContent
  get('begin').addEventListener('click', () => show(0))
  get('to-teacher').addEventListener('click', () => show(-1))
  get('back').addEventListener('click', () => show(step - 1))
  forward.addEventListener('click', () => show(step < last ? step + 1 : -1))

  const expand = get('expand')
  function indicateView() {
    const big = Boolean(document.fullscreenElement) || main.classList.contains('maximised')
    expand.setAttribute('aria-pressed', String(big))
    expand.querySelector('span').textContent = big ? 'Exit full screen' : 'Full screen'
  }
  function fullWindow(yes) {
    main.classList.toggle('maximised', yes)
    document.body.classList.toggle('large-class', yes)
    get('mode-status').textContent = yes ? 'Using the full browser window.' : ''
    indicateView()
  }
  document.addEventListener('fullscreenchange', indicateView)
  expand.addEventListener('click', async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
    } else if (main.classList.contains('maximised')) {
      fullWindow(false)
    } else {
      try {
        await main.requestFullscreen()
      } catch {
        fullWindow(true)
      }
    }
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && main.classList.contains('maximised')) fullWindow(false)
  })
}, { once: true })
