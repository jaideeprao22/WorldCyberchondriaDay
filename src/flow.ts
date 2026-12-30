import './home.css'
import { makeRibbon } from './filaments'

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
  const frames = [...document.querySelectorAll<HTMLElement>('.frame')]
  const images = frames.map(frame => frame.querySelector('img')!)
  const chapters = [...document.querySelectorAll<HTMLElement>('.story-scene')]
  const ribbon = makeRibbon(document.querySelector<HTMLCanvasElement>('#filaments')!, images)
  const button = document.querySelector<HTMLButtonElement>('#motion')!
  const small = matchMedia('(max-width: 47.5rem)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const mask = CSS.supports('mask-image', 'linear-gradient(black, transparent)')
  const network = (navigator as Navigator & {connection?: { saveData?: boolean; effectiveType?: string }}).connection
  const economical = network?.saveData || /2g|3g/.test(network?.effectiveType || '')
  let paused = reduced.matches
  let spans: {start:number, distance:number}[] = []
  let y = window.scrollY, tick = 0, last = 0, previous = -1

  function chooseImages() {
    for (const image of images.slice(1)) {
      const basename = './assets/art/' + image.dataset.file
      image.fetchPriority = 'low'
      image.onerror = () => {
        image.onerror = null
        if (!image.src.endsWith('-sm.webp')) image.src = basename + '-sm.webp'
      }
      image.src = basename + (small.matches || economical ? '-sm' : '') + '.webp'
    }
  }

  // Recalculate after a disclosure opens, fonts load or the screen rotates.
  // The distance between adjacent chapters can grow when the text is enlarged.
  function measure() {
    const height = window.innerHeight
    spans = chapters.slice(1).map((chapter, i) => {
      const top = chapter.getBoundingClientRect().top + window.scrollY
      const start = i === 0
        ? Math.max(0, chapters[0].offsetHeight - height)
        : top - height * (small.matches ? .63 : .88)
      const end = top - height * (i === 0 ? .38 : .1)
      return { start: Math.max(0, start), distance: end - Math.max(0, start) }
    })
    ribbon.measure()
    previous = -1
    y = window.scrollY
    requestPaint()
  }

  function paint() {
    let progress = 0
    for (const {start, distance} of spans) progress += clamp((y - start) / distance)
    if (paused) progress = Math.round(progress)
    if (progress === previous) return
    previous = progress
    const i = Math.floor(progress), blend = smooth(progress - i)
    for (const [n, frame] of frames.entries()) {
      const incoming = n === i + 1 && blend > 0
      frame.style.visibility = n === i || incoming ? 'visible' : 'hidden'
      if (!mask) {
        frame.style.opacity = incoming ? String(blend) : '1'
        continue
      }
      if (n === i) frame.style.maskImage = 'none'
      if (incoming) {
        // A soft travelling edge brings in the dark part of the next image
        // before its subject, keeping both columns of writing legible.
        const edge = blend * 220 - 120
        const angle = small.matches ? 180 : n % 2 ? 270 : 90
        frame.style.maskImage = 'linear-gradient(' + angle + 'deg,black ' + edge + '%,transparent ' + (edge + 120) + '%)'
      }
    }
    ribbon.draw(i, blend)
  }

  function step(time: number) {
    tick = 0
    const delta = window.scrollY - y
    const elapsed = Math.max(1, Math.min(time - last, 48))
    last = time
    if (paused || Math.abs(delta) < .5 || Math.abs(delta) > window.innerHeight) {
      y = window.scrollY
    } else {
      y += delta * (1 - Math.pow(.88, elapsed / 16.67))
      requestPaint()
    }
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
    requestPaint()
  }

  addEventListener('hashchange', openAnchor)
  addEventListener('scroll', requestPaint, {passive: true})
  addEventListener('resize', measure)
  addEventListener('pageshow', measure)
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure)
    observer.observe(document.getElementById('main')!)
  }
  small.addEventListener('change', () => { chooseImages(); measure() })
  reduced.addEventListener('change', () => setMotion(reduced.matches))
  button.addEventListener('click', () => setMotion(!paused))

  // The opening portrait gets the first network slot. Deep links may need
  // another scene immediately, so fetch those assets in parallel.
  if (images[0].complete || location.hash) chooseImages()
  else {
    images[0].addEventListener('load', chooseImages, { once: true })
    images[0].addEventListener('error', chooseImages, { once: true })
  }
  openAnchor()
  revealText()
  setMotion(paused)
  measure()
}, { once: true })
