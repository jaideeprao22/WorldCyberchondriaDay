// The civil times are in India, independent of the visitor's time zone.
(() => {
  const opening = Date.parse('2026-12-31T00:00:00+05:30')
  const publication = Date.parse('2026-12-31T12:00:00+05:30')
  const html = document.documentElement
  const preview = html.hasAttribute('data-preview')
  const robots = document.createElement('meta')
  robots.name = 'robots'
  document.head.append(robots)
  const worker = new URL('../sw.js', document.currentScript.src)
  const canOpen = () => preview || Date.now() >= opening
  if (canOpen()) html.classList.add('open')
  if (preview || !canOpen()) robots.content = 'noindex,nofollow,noarchive'
  let reminder
  let mounted = false

  function showDeclaration() {
    const doi = 'https://doi.org/10.5281/zenodo.25775018'
    for (const placeholder of document.querySelectorAll('[data-declaration]')) {
      const link = document.createElement('a')
      link.href = doi
      link.textContent = placeholder.dataset.declaration
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      placeholder.replaceChildren(link)
      placeholder.removeAttribute('data-declaration')
    }
  }

  function setupNav() {
    const button = document.querySelector('.menu-btn')
    const bar = document.querySelector('.site-header')
    const setMenu = open => {
      button.setAttribute('aria-expanded', String(open))
      button.querySelector('span').textContent = open ? 'Close' : 'Menu'
    }
    button.addEventListener('click', () => setMenu(button.getAttribute('aria-expanded') !== 'true'))
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        setMenu(false)
        button.focus()
      }
    })
    document.addEventListener('click', event => {
      if (!bar.contains(event.target) || event.target.closest('a')) setMenu(false)
    })
    bar.addEventListener('focusout', event => {
      if (event.relatedTarget && !bar.contains(event.relatedTarget)) setMenu(false)
    })
  }

  function mount() {
    const template = document.getElementById('site')
    document.getElementById('opening').replaceWith(template.content)
    template.remove()
    html.classList.add('open')
    if (!preview) robots.content = 'index,follow'
    mounted = true
    setupNav()
    document.dispatchEvent(new Event('site-open'))
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1))
      if (target) target.scrollIntoView({ behavior: 'instant' })
    }
    if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
      // Give the current page priority over preparing the other routes.
      const prepareOffline = () => navigator.serviceWorker.register(worker).catch(() => {
        // All activities still run on the current page with no connection.
      })
      if (document.readyState === 'complete') prepareOffline()
      else window.addEventListener('load', prepareOffline, { once: true })
    }
  }

  function syncClock() {
    clearTimeout(reminder)
    if (!mounted && canOpen()) mount()
    if (Date.now() >= publication) {
      showDeclaration()
      return
    }
    const next = mounted ? publication : opening
    // Re-evaluate promptly after a system clock change or sleep.
    reminder = setTimeout(syncClock, Math.max(1, Math.min(next - Date.now(), 60000)))
  }
  document.addEventListener('DOMContentLoaded', () => {
    syncClock()
    window.addEventListener('pageshow', syncClock)
    document.addEventListener('visibilitychange', syncClock)
  }, { once: true })
})()
