document.addEventListener('site-open', () => {
  const choices = [...document.querySelectorAll('button[data-sheet]')]
  const sheets = [...document.querySelectorAll('.sheet')]
  const kit = document.querySelector('.print-kit')
  const pane = document.querySelector('#preview-pane')
  const title = document.querySelector('#preview-heading')
  const enlarge = document.querySelector('#enlarge')
  function choose(id) {
    if (!choices.some(button => button.dataset.sheet === id)) return
    for (const button of choices) {
      button.setAttribute('aria-pressed', String(button.dataset.sheet === id))
    }
    for (const sheet of sheets) {
      const active = sheet.dataset.key === id
      sheet.classList.toggle('current', active)
      if (active) {
        title.textContent = sheet.getAttribute('aria-label')
        document.getElementById('sheet-status').textContent = 'Previewing ' + title.textContent
      }
    }
    pane.querySelector('.preview-window').scrollTo(0, 0)
  }
  for (const button of choices) {
    button.addEventListener('click', () => {
      choose(button.dataset.sheet)
      if (location.protocol !== 'file:') history.replaceState(null, '', '#' + button.dataset.sheet)
    })
  }
  choose(location.hash.slice(1))
  window.addEventListener('hashchange', () => choose(location.hash.slice(1)))

  enlarge.addEventListener('click', () => {
    const large = pane.classList.toggle('enlarged')
    enlarge.setAttribute('aria-pressed', String(large))
    enlarge.querySelector('span').textContent = large ? 'Fit to page' : 'Enlarge'
    pane.scrollIntoView({ block: 'start' })
  })

  function print(all) {
    kit.classList.toggle('print-all', all)
    window.print()
  }
  document.querySelector('#print-one').addEventListener('click', () => print(false))
  document.querySelector('#print-all').addEventListener('click', () => print(true))
  window.addEventListener('afterprint', () => kit.classList.remove('print-all'))
}, { once: true })
