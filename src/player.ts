// Travel 12% of the remaining distance per 60 Hz frame. Begin a new
// gesture with a single step, even after a long pause or a large jump.
export function advanceScroll(current: number, target: number, elapsed: number) {
  const delta = target - current
  if (Math.abs(delta) < .5) return target
  const frames = elapsed > 64 ? 1 : Math.max(1, elapsed) / (1000 / 60)
  return current + delta * (1 - Math.pow(.88, frames))
}

// The two local encodes share a 30 fps timebase and the same first and
// last pose. One seek at a time keeps rapid forward and reverse scrolling
// from cancelling every decode. seeked picks up the newest position.
export function videoTimeline(movie: HTMLVideoElement) {
  const fps = 30
  // The first frame loads naturally. Seeking during the initial decode can
  // make Firefox paint a later frame even though currentTime is near zero.
  let desired = 0, requested = 0
  let active = false

  function seek() {
    if (!active || movie.seeking || !Number.isFinite(movie.duration) || movie.duration <= 0) return
    const last = Math.max(0, Math.round(movie.duration * fps) - 1)
    const frame = Math.round(desired * last)
    if (requested === frame) return
    requested = frame
    // A small offset keeps rounding away from the preceding frame.
    movie.currentTime = frame === 0 ? 0 : (frame + .25) / fps
  }

  movie.addEventListener('loadedmetadata', seek)
  movie.addEventListener('seeked', seek)
  return {
    enable(value: boolean) {
      active = value
      if (active) seek()
    },
    position(progress: number) {
      desired = Math.min(1, Math.max(0, progress))
      seek()
    }
  }
}

export function makePlayer(art: HTMLElement, unavailable: () => void) {
  const movie = art.querySelector<HTMLVideoElement>('#sequence')!
  const poster = art.querySelector('img')!
  const connection = (navigator as Navigator & {connection?: { saveData?: boolean; effectiveType?: string }}).connection
  const compact = matchMedia('(max-width: 47.5rem)').matches ||
    connection?.saveData || /2g|3g/.test(connection?.effectiveType || '')
  const src = compact ? movie.dataset.compact! : movie.dataset.film!
  const scrubber = videoTimeline(movie)
  let active = false, loaded = false

  function show() {
    if (movie.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && !movie.seeking) {
      art.classList.add('decoded')
    }
  }

  async function load() {
    if (loaded || !active || !poster.complete) return
    if (navigator.onLine === false || !movie.canPlayType('video/mp4; codecs="avc1.640020"')) {
      unavailable()
      return
    }
    loaded = true
    movie.muted = true
    if (location.protocol === 'file:') {
      movie.src = src
      return
    }
    try {
      // Some static servers send 200 even for byte-range requests. The
      // downloaded bytes are seekable as a local Blob on those servers.
      const response = await fetch(src, {
        headers: { Range: 'bytes=0-0' }, mode: 'same-origin', credentials: 'omit'
      })
      if (response.status === 206) {
        movie.src = src
      } else if (response.ok) {
        const url = URL.createObjectURL(await response.blob())
        movie.src = url
        addEventListener('pagehide', e => { if (!e.persisted) URL.revokeObjectURL(url) })
      } else {
        unavailable()
      }
    } catch {
      unavailable()
    }
  }
  movie.addEventListener('loadeddata', show)
  movie.addEventListener('seeked', show)
  movie.addEventListener('canplay', show)
  movie.addEventListener('error', () => {
    art.classList.remove('decoded')
    unavailable()
  })
  poster.addEventListener('load', load)
  poster.addEventListener('error', load)

  return {
    enable(value: boolean) {
      active = value
      scrubber.enable(value)
      if (active) load()
    },
    position: scrubber.position
  }
}
