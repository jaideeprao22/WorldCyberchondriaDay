// Finish in three screens even when a reader expands the details below.
export function filmProgress(scroll: number, viewport: number, distance: number) {
  const length = Math.max(1, Math.min(viewport * 3, distance))
  return Math.max(0, Math.min(1, scroll / length))
}

// Travel 12% of the remaining distance at 60 Hz. Catch up over up to
// four steps on slower displays without jumping straight to the end.
export function advanceScroll(current: number, target: number, elapsed = 1000 / 60) {
  const delta = target - current
  if (Math.abs(delta) < .5) return target
  const frames = Math.min(4, Math.max(1, elapsed) / (1000 / 60))
  return current + delta * (1 - Math.pow(.88, frames))
}

// The two local encodes share a 30 fps timebase and the same first and
// last pose. One seek at a time keeps rapid forward and reverse scrolling
// from cancelling every decode. seeked picks up the newest position.
export function videoTimeline(movie: HTMLVideoElement, onError?: () => void) {
  const fps = 30
  // The first frame loads naturally. Seeking during the initial decode can
  // make Firefox paint a later frame even though currentTime is near zero.
  let desired = 0, requested = 0
  let active = false, retried = false

  function seek() {
    if (!active || movie.seeking || !Number.isFinite(movie.duration) || movie.duration <= 0) return
    const last = Math.max(0, Math.round(movie.duration * fps) - 1)
    const frame = Math.round(desired * last)
    // A small offset keeps rounding away from the preceding frame.
    const seconds = frame === 0 ? 0 : (frame + .25) / fps
    if (requested === frame) {
      // WebKit can finish a queued seek on the previous frame. Try once
      // more if the reported position missed the requested frame.
      if (retried || !Number.isFinite(movie.currentTime) || Math.abs(movie.currentTime - seconds) < .5 / fps) return
      retried = true
    } else {
      requested = frame
      retried = false
    }
    try {
      movie.currentTime = seconds
    } catch (error) {
      if (!onError) throw error
      onError()
    }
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

export function filmRequest(src: string) {
  // Match the host session used by the video element. Private previews
  // can otherwise return a sign-in page for the initial range request.
  return new Request(src, {
    headers: { Range: 'bytes=0-0' }, mode: 'same-origin', credentials: 'same-origin'
  })
}

// One image holds every third frame of the film, including both endpoints.
// Only decode it when a video is unavailable or slow to seek.
function frameSheet(canvas: HTMLCanvasElement, compact: boolean, ready: () => void, failed: () => void) {
  const sheet = new Image()
  let last = -1, size = 0
  const context = canvas.getContext('2d', { alpha: false })
  sheet.onload = () => {
    if (!context) return failed()
    size = sheet.naturalWidth / 11
    canvas.width = canvas.height = size
    ready()
  }
  sheet.onerror = failed
  sheet.src = compact ? canvas.dataset.smallFrames! : canvas.dataset.frames!
  return (progress: number) => {
    if (!context || !size) return false
    const frame = Math.round(progress * 100)
    if (last !== frame) {
      context.drawImage(sheet, (frame % 11) * size, Math.floor(frame / 11) * size, size, size, 0, 0, size, size)
      last = frame
    }
    return true
  }
}

export function makePlayer(art: HTMLElement, unavailable: () => void) {
  const movie = art.querySelector<HTMLVideoElement>('#sequence')!
  const canvas = art.querySelector('canvas')!
  const poster = art.querySelector('img')!
  const connection = (navigator as Navigator & {connection?: { saveData?: boolean; effectiveType?: string }}).connection
  const compact = matchMedia('(max-width: 47.5rem)').matches ||
    connection?.saveData || /2g|3g/.test(connection?.effectiveType || '')
  const src = compact ? movie.dataset.compact! : movie.dataset.film!
  const scrubber = videoTimeline(movie, movieFailed)
  let active = false, loaded = false, failed = false
  let progress = 0, timeout = 0
  let useFrames = false, sheetFailed = false
  let draw: ReturnType<typeof frameSheet> | undefined

  function showFrames() {
    if (!active || !useFrames) return
    if (sheetFailed) {
      if (failed) unavailable()
      return
    }
    draw ??= frameSheet(canvas, compact || !navigator.onLine, showFrames, () => {
      sheetFailed = true
      if (failed) unavailable()
    })
    if (draw(progress)) {
      art.classList.remove('decoded')
      art.classList.add('framed')
    }
  }

  function clearWait() {
    window.clearTimeout(timeout)
    timeout = 0
  }

  function fallback() {
    clearWait()
    useFrames = true
    showFrames()
  }

  function movieFailed() {
    failed = true
    scrubber.enable(false)
    art.classList.remove('decoded')
    fallback()
  }

  function waiting() {
    // A browser can accept the seek but leave the first frame on screen.
    return movie.seeking || movie.readyState < 2 ||
      Math.abs(movie.currentTime - progress * (movie.duration - 1 / 30)) > .07
  }

  function watchSeek() {
    if (!active || timeout || useFrames || sheetFailed) return
    if (waiting() && (progress > 0 || movie.currentTime > 0)) {
      timeout = window.setTimeout(fallback, 600)
    }
  }

  function showMovie() {
    if (!active || failed) return
    // A completed seek may already have started the next one.
    clearWait()
    if (waiting()) return watchSeek()
    useFrames = false
    art.classList.remove('framed')
    art.classList.add('decoded')
  }

  async function load() {
    if (loaded || !active || !poster.complete) return
    loaded = true
    if (!navigator.onLine || !movie.canPlayType('video/mp4; codecs="avc1.640020"')) {
      return movieFailed()
    }
    movie.muted = true
    if (location.protocol === 'file:') {
      movie.src = src
      return
    }
    try {
      // Servers without byte ranges return the entire file. A local Blob
      // allows the browser to seek through those same bytes.
      const response = await fetch(filmRequest(src))
      if (response.status === 206) {
        movie.src = src
      } else if (response.ok && !response.headers.get('content-type')?.includes('text/html')) {
        const url = URL.createObjectURL(await response.blob())
        movie.src = url
        addEventListener('pagehide', e => { if (!e.persisted) URL.revokeObjectURL(url) })
      } else {
        movieFailed()
      }
    } catch {
      movieFailed()
    }
  }
  movie.addEventListener('loadeddata', showMovie)
  movie.addEventListener('seeked', showMovie)
  movie.addEventListener('canplay', showMovie)
  movie.addEventListener('error', movieFailed)
  poster.addEventListener('load', load)
  poster.addEventListener('error', load)

  return {
    enable(value: boolean) {
      active = value
      scrubber.enable(active && !failed)
      if (!active) return clearWait()
      load()
      if (useFrames) showFrames()
      else showMovie()
    },
    position(value: number) {
      progress = value
      scrubber.position(value)
      if (useFrames) showFrames()
      else watchSeek()
    }
  }
}
