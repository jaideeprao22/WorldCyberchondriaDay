import './home.css'
import { advanceScroll, filmProgress, makePlayer } from './player'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => v * v * (3 - 2 * v)
const root = document.documentElement

function revealText() {
  if (!('IntersectionObserver' in window)) return
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('seen')
      observer.unobserve(entry.target)
    }
  }, { threshold: .08 })
  document.querySelectorAll('.rise').forEach(block => observer.observe(block))
}

function openAnchor() {
  if (!location.hash) return
  const target = document.getElementById(location.hash.slice(1))
  if (!target) return
  const group = target.closest('details')
  if (group && !group.open) {
    group.open = true
    target.scrollIntoView()
  }
  target.closest('.rise')?.classList.add('seen')
}

document.addEventListener('site-open', () => {
  const art = document.querySelector<HTMLElement>('#artwork')!
  const passage = document.querySelector<HTMLElement>('.passage')!
  const title = document.querySelector<HTMLElement>('.hero-copy')!
  const heroLinks = document.querySelector<HTMLElement>('.hero-edge')!
  const footer = document.querySelector<HTMLElement>('.footer')!
  const button = document.querySelector<HTMLButtonElement>('#motion')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const player = makePlayer(art, () => {
    button.hidden = true
    setMotion(true)
  })
  let paused = reduced.matches
  let distance = 1, filmDistance = 1, start = 0, length = 1, titleTop = 0, end = 0
  let y = window.scrollY, tick = 0, last = 0, previous = -1
  let crossing = 0

  function measure() {
    const viewport = window.innerHeight
    distance = Math.max(1, root.scrollHeight - viewport)
    // Opening a reading should not rewind the sculpture at the same scroll position.
    filmDistance = distance
    for (const body of document.querySelectorAll<HTMLElement>('.reading[open] > .reading-body')) {
      filmDistance -= body.offsetHeight
    }
    const gap = passage.getBoundingClientRect()
    start = Math.max(0, window.scrollY + gap.top - .77 * viewport)
    length = Math.max(1, gap.height + .22 * viewport)
    titleTop = title.getBoundingClientRect().top + window.scrollY
    end = distance - footer.offsetHeight
    y = window.scrollY
    previous = -1
    requestPaint()
  }

  function paint() {
    const progress = clamp(y / distance)
    if (progress === previous) return
    previous = progress
    player.position(filmProgress(y, window.innerHeight, filmDistance))
    if (paused) return
    // Keep layout close to the visible text when the scrollbar jumps.
    // The film still moves through the intermediate poses in both directions.
    const margin = window.innerHeight * .02
    const camera = Math.max(window.scrollY - margin, Math.min(window.scrollY + margin, y))
    const trim = Math.min(window.innerHeight * .46, Math.max(0, camera - end))
    art.style.setProperty('--footer', trim + 'px')
    art.style.setProperty('--fit', String(1 - .91 * trim / window.innerHeight))
    art.style.setProperty('--title-top', Math.max(0, titleTop - camera) + 'px')
    // The camera crosses once in the open space after the title. On a
    // narrow display, the sculpture stays above the scrolling text.
    const fade = smooth(clamp((camera - start + window.innerHeight * .22) / (window.innerHeight * .18)))
    heroLinks.style.setProperty('--opacity', String(1 - fade))
    heroLinks.classList.toggle('departed', fade === 1)
    crossing = smooth(clamp((camera - start) / length))
    art.style.setProperty('--crossing', String(crossing))
    art.style.setProperty('--centre', String(Math.sin(Math.PI * crossing)))
    art.style.setProperty('--progress', String(progress))
  }

  function step(time: number) {
    tick = 0
    const target = window.scrollY
    // Only count time between frames of an active scroll gesture.
    y = paused ? target : advanceScroll(y, target, last ? time - last : undefined)
    last = y === target ? 0 : time
    if (y !== target) requestPaint()
    paint()
  }

  function requestPaint() {
    if (!tick) tick = requestAnimationFrame(step)
  }
  function setMotion(stop: boolean) {
    paused = stop
    const label = stop ? 'Play background motion' : 'Pause background motion'
    button.setAttribute('aria-pressed', String(stop))
    button.setAttribute('aria-label', label)
    button.title = label
    button.querySelector('span')!.textContent = label
    root.classList.toggle('reveal-ready', !stop && 'IntersectionObserver' in window)
    root.classList.toggle('still', stop)
    root.classList.toggle('still-right', stop && crossing < .5)
    if (!stop && !window.scrollY) root.classList.add('show-passage')
    if (stop && !window.scrollY) root.classList.remove('show-passage')
    measure()
    player.enable(!stop)
  }

  addEventListener('hashchange', openAnchor)
  // Following the same link after closing its details won't fire hashchange.
  document.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a')?.getAttribute('href') === location.hash) {
      openAnchor()
    }
  })
  addEventListener('scroll', requestPaint, { passive: true })
  addEventListener('resize', measure)
  addEventListener('pageshow', event => {
    measure()
    // After a reload other sections are closed, so a restored pixel offset
    // may land well below the linked heading. Keep history restores intact.
    if (event.persisted || !location.hash) return
    const target = document.getElementById(location.hash.slice(1))
    if (target?.closest('details[open]')) {
      requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }))
    }
  })
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure)
    observer.observe(document.getElementById('main')!)
    observer.observe(footer)
  }
  reduced.addEventListener('change', () => setMotion(reduced.matches || !!button.hidden))
  button.addEventListener('click', () => setMotion(!paused))
  openAnchor()
  revealText()
  setMotion(paused)
}, { once: true })
