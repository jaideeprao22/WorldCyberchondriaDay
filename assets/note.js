document.addEventListener('site-open', () => {
  const byId = id => document.getElementById(id)
  const questions = [
    { prompt: 'What is the one health worry you keep searching?', hint: 'Write it in one sentence.', label: 'My worry', limit: 180 },
    { prompt: 'When did it start?', hint: 'An approximate date or length of time is fine.', label: 'When it started', limit: 90 },
    { prompt: 'What did you read or hear online?', hint: 'Use your own words. You can leave this blank if you’re unsure.', label: 'What I read or was told online', limit: 220 },
    { prompt: 'What frightened you most?', hint: 'Write as much as you feel comfortable sharing.', label: 'What frightened me most', limit: 180 },
    { prompt: 'What one question do you want the doctor to answer?', hint: 'Write the question as you would ask it.', label: 'My question for the doctor', limit: 180 }
  ]
  // Never put a draft in storage, a URL, the console or form data.
  const draft = questions.map(() => '')
  const input = byId('answer')
  const safety = byId('safety')
  const question = byId('question')
  const complete = byId('complete')
  const output = byId('answers')
  const status = byId('status')
  let index = -1

  // Keep the emergency shortcut handy without covering enlarged text or the
  // onscreen keyboard. At larger text sizes the tools scroll with the page.
  const main = byId('main')
  const header = document.querySelector('.site-header')
  const tools = main.querySelector('.note-tools')
  function fitTools() {
    const bar = header.offsetHeight
    const height = tools.offsetHeight
    const available = window.visualViewport?.height || window.innerHeight
    main.classList.toggle('pin', height + bar <= available * .32)
    main.style.setProperty('--mast-height', bar + 'px')
    main.style.setProperty('--toolbar-height', height + 'px')
  }
  fitTools()
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(fitTools)
    observer.observe(header)
    observer.observe(tools)
  }
  window.addEventListener('resize', fitTools)
  window.visualViewport?.addEventListener('resize', fitTools)

  function activate(section) {
    for (const panel of [safety, question, complete]) panel.hidden = panel !== section
    byId('note-actions').hidden = section !== complete
    status.textContent = ''
    byId('required').textContent = ''
    input.removeAttribute('aria-invalid')
  }

  function counter() {
    byId('count').textContent = input.value.length + ' / ' + input.maxLength
  }

  function showQuestion(position) {
    index = position
    if (position === -1) {
      activate(safety)
      byId('safety-title').focus()
      return
    }
    activate(question)
    const item = questions[position]
    byId('step-label').textContent = 'Question ' + (index + 1) + ' of ' + questions.length
    document.querySelectorAll('.step-track i').forEach((part, i) => part.classList.toggle('filled', i <= index))
    byId('prompt').textContent = item.prompt
    byId('hint').textContent = item.hint
    input.maxLength = item.limit
    input.required = index === 0
    input.value = draft[index]
    byId('next').querySelector('span').textContent = index === questions.length - 1 ? 'See my note' : 'Next'
    counter()
    const top = header.offsetHeight + (main.classList.contains('pin') ? tools.offsetHeight : 0)
    const heading = byId('question-title')
    const room = (window.visualViewport?.height || window.innerHeight) - top
    if (input.getBoundingClientRect().bottom - heading.getBoundingClientRect().top > room - 50) {
      heading.focus({ preventScroll: true })
      heading.scrollIntoView({ block: 'start' })
    } else {
      input.focus()
      input.setSelectionRange(input.value.length, input.value.length)
      if (heading.getBoundingClientRect().top < top) {
        window.scrollBy(0, heading.getBoundingClientRect().top - top - 16)
      }
    }
  }

  function response(i) {
    return draft[i].trim().replace(/\s+/g, ' ') || '—'
  }

  function noteText() {
    return ['My note for the doctor', ...questions.map(({ label }, i) => label + '\n' + response(i))].join('\n\n')
  }

  function finish() {
    input.value = ''
    index = questions.length
    output.replaceChildren()
    questions.forEach(({ label }, i) => {
      const title = document.createElement('dt')
      const text = document.createElement('dd')
      title.textContent = label
      text.dir = 'auto'
      text.textContent = response(i)
      output.append(title, text)
    })
    activate(complete)
    byId('ready-title').focus()
  }

  input.addEventListener('input', () => {
    draft[index] = input.value
    byId('required').textContent = ''
    input.removeAttribute('aria-invalid')
    counter()
  })
  byId('continue').addEventListener('click', () => showQuestion(0))
  byId('previous').addEventListener('click', () => showQuestion(index - 1))
  byId('next').addEventListener('click', () => {
    if (index === 0 && !input.value.trim()) {
      byId('required').textContent = 'Write your worry in one sentence to continue.'
      input.setAttribute('aria-invalid', 'true')
      input.focus()
      return
    }
    draft[index] = input.value
    if (index + 1 === questions.length) finish()
    else showQuestion(index + 1)
  })
  byId('edit-note').addEventListener('click', () => {
    output.replaceChildren()
    showQuestion(0)
  })
  byId('print').addEventListener('click', () => window.print())

  for (const button of document.querySelectorAll('[data-close]')) {
    button.addEventListener('click', () => button.closest('dialog').close())
  }
  const care = byId('care-dialog')
  care.querySelector('.care-list').replaceWith(safety.querySelector('.care-list').cloneNode(true))
  byId('care-today').addEventListener('click', () => care.showModal())

  function erase() {
    draft.fill('')
    input.value = ''
    byId('manual-copy').value = ''
    output.replaceChildren()
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close())
    index = -1
    activate(safety)
  }

  byId('clear-note').addEventListener('click', () => {
    if (draft.some(Boolean)) byId('clear-dialog').showModal()
    else {
      erase()
      status.textContent = 'There is nothing saved in your note.'
    }
  })
  byId('confirm-clear').addEventListener('click', () => {
    erase()
    byId('safety-title').focus()
    status.textContent = 'Your note has been cleared from this tab.'
  })
  // A page restored from the back/forward cache must not show a former draft.
  window.addEventListener('pagehide', erase)
  window.addEventListener('pageshow', event => { if (event.persisted) erase() })

  function copyManually() {
    const field = byId('manual-copy')
    field.value = noteText()
    byId('copy-dialog').showModal()
    field.focus()
    field.select()
  }
  byId('copy-dialog').addEventListener('close', () => { byId('manual-copy').value = '' })
  byId('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(noteText())
      status.textContent = 'Note copied. It will stay on your clipboard until you replace it.'
    } catch {
      copyManually()
    }
  })

  // Never put health details into a web link. The person chooses the recipient.
  const shareDialog = byId('share-dialog')
  const shareButton = byId('confirm-share')
  const shareStatus = byId('sharing-status')
  const webLink = byId('whatsapp-link')
  let useShare
  function shareChoices(native) {
    useShare = native
    shareStatus.textContent = ''
    shareButton.hidden = false
    webLink.hidden = true
    shareButton.textContent = native ? 'Choose WhatsApp' : 'Copy for WhatsApp'
    byId('share-instructions').textContent = native
      ? 'Choose WhatsApp from the share menu on your device.'
      : 'Copy the note, then open WhatsApp and paste it into a chat you choose.'
  }
  byId('share').addEventListener('click', () => {
    shareChoices(typeof navigator.share === 'function')
    shareDialog.showModal()
  })
  shareButton.addEventListener('click', async () => {
    if (useShare) {
      try {
        await navigator.share({ text: noteText() })
        shareDialog.close()
      } catch (error) {
        if (error.name === 'AbortError') shareDialog.close()
        else shareChoices(false)
      }
      return
    }
    try {
      await navigator.clipboard.writeText(noteText())
      shareStatus.textContent = 'Copied. Paste it in WhatsApp when you’re ready.'
      shareButton.hidden = true
      webLink.hidden = false
      webLink.focus()
    } catch {
      shareDialog.close()
      copyManually()
    }
  })

  // All-day dates avoid time zone shifts. The file carries no note data.
  const dayPicker = byId('appointment')
  const calendar = byId('calendar-dialog')
  const eventName = 'Personal appointment'
  let fileURL
  const basicDate = day => day.toISOString().slice(0, 10).replaceAll('-', '')
  function updateCalendar() {
    if (fileURL) URL.revokeObjectURL(fileURL)
    const start = new Date(Number(dayPicker.value))
    const end = new Date(start)
    end.setUTCDate(start.getUTCDate() + 1)
    const today = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
    const dates = basicDate(start) + '/' + basicDate(end)
    const data = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WCD//Personal calendar//EN',
      'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:personal-appointment-' + basicDate(start) + '@wcd.local',
      'DTSTAMP:' + today, 'DTSTART;VALUE=DATE:' + basicDate(start),
      'DTEND;VALUE=DATE:' + basicDate(end), 'SUMMARY:' + eventName,
      'CLASS:PRIVATE', 'TRANSP:TRANSPARENT', 'END:VEVENT', 'END:VCALENDAR', ''
    ].join('\r\n')
    fileURL = URL.createObjectURL(new Blob([data], { type: 'text/calendar;charset=utf-8' }))
    byId('ics').href = fileURL
    const google = new URL('https://calendar.google.com/calendar/render')
    google.search = new URLSearchParams({ action: 'TEMPLATE', text: eventName, dates })
    byId('google').href = google.href
  }
  function resetCalendar() {
    const now = new Date()
    const inWeek = now.getMonth() === 0 && now.getDate() <= 7
    const year = now.getFullYear() + (inWeek ? 0 : 1)
    const first = inWeek ? now.getDate() : 1
    const monday = 1 + (8 - new Date(Date.UTC(year, 0, 1)).getUTCDay()) % 7
    dayPicker.replaceChildren()
    for (let i = first; i <= 7; i++) {
      const date = new Date(Date.UTC(year, 0, i))
      const label = date.toLocaleDateString('en-GB', { dateStyle: 'full', timeZone: 'UTC' })
      dayPicker.add(new Option(label, String(date.getTime()), false, i === Math.max(first, monday)))
    }
    updateCalendar()
  }
  dayPicker.addEventListener('change', updateCalendar)
  byId('calendar').addEventListener('click', () => {
    resetCalendar()
    calendar.showModal()
  })
  calendar.addEventListener('close', () => {
    if (fileURL) URL.revokeObjectURL(fileURL)
    fileURL = null
    byId('ics').removeAttribute('href')
    byId('google').removeAttribute('href')
  })
}, { once: true })
