// The declaration link goes live at noon in India.
(() => {
  const publication = Date.parse('2026-12-31T12:00:00+05:30')
  const worker = new URL('../sw.js', document.currentScript.src)
  let reminder

  function showDeclaration() {
    const doi = 'https://doi.org/10.5281/zenodo.25820334'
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
    if (Date.now() >= publication) {
      showDeclaration()
      return
    }
    // Re-evaluate promptly after a system clock change or sleep.
    reminder = setTimeout(syncClock, Math.max(1, Math.min(publication - Date.now(), 60000)))
  }
  document.addEventListener('DOMContentLoaded', () => {
    mount()
    syncClock()
    window.addEventListener('pageshow', syncClock)
    document.addEventListener('visibilitychange', syncClock)
  }, { once: true })
})()
