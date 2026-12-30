document.addEventListener('site-open', () => {
  const motion = document.querySelector('#motion')
  const art = document.querySelector('.lit')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const toggle = paused => {
    art.classList.toggle('still', paused)
    motion.setAttribute('aria-pressed', String(paused))
    motion.querySelector('span').textContent = paused ? 'Play motion' : 'Pause motion'
  }
  toggle(reduced.matches)
  reduced.addEventListener('change', () => toggle(reduced.matches))
  motion.addEventListener('click', () => toggle(motion.getAttribute('aria-pressed') === 'false'))
}, { once: true })
