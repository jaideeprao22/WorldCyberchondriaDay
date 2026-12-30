// A point in the artwork, measured as a fraction of the uncropped original.
const lights = [
  [.75,.23], [.28,.65], [.685,.645], [.345,.533], [.772,.76], [.336,.61]
]

type Point = { x: number, y: number }
const tau = Math.PI * 2

function lightOnScreen(image: HTMLImageElement, index: number): Point {
  const box = image.getBoundingClientRect()
  const style = getComputedStyle(image)
  // The portrait is inset so the long title clears the face.
  const position = style.objectPosition.split(' ')
  const px = index ? parseFloat(position[0]) : parseFloat(style.getPropertyValue('--focus-x'))
  const offset = (parseFloat(style.getPropertyValue('--shift')) || 0) * innerWidth / 100
  const py = parseFloat(position[position.length - 1])
  const width = Math.max(box.width, box.height * 1672 / 941)
  const height = width * 941 / 1672
  return {
    x: box.left + offset + (box.width - width) * px / 100 + lights[index][0] * width,
    y: box.top + (box.height - height) * py / 100 + lights[index][1] * height,
  }
}

// Draw a ribbon of fibres between the two highlights. Its path is a function
// of the scroll position alone, so reversing direction retraces the same line.
export function makeRibbon(canvas: HTMLCanvasElement, images: HTMLImageElement[]) {
  const ctx = canvas.getContext('2d')
  let width = 0, height = 0, drawn = false
  let points: Point[] = []
  function measure() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const scale = Math.min(devicePixelRatio || 1, 2, 2200 / Math.max(1, width))
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    ctx?.setTransform(scale, 0, 0, scale, 0, 0)
    points = images.map(lightOnScreen)
    drawn = false
  }
  function draw(index: number, t: number) {
    if (!ctx) return
    if (drawn) ctx.clearRect(0, 0, width, height)
    drawn = t > 0 && t < 1
    if (!drawn) return
    const start = points[index], end = points[index + 1]
    const size = Math.min(width, height)
    const compact = width < 760
    const direction = index % 2 ? 1 : -1
    const power = Math.sin(Math.PI * t)
    const extent = compact ? .56 : .55
    const step = compact ? .013 : .008
    // Project a twisting bundle along a curved spine, narrowing at either end.
    function at(u: number, f: number) {
      const span = Math.sin(Math.PI * u)
      const phase = tau * (u - t * .55) + index
      const spread = Math.sin(f * 7.8) * span * size * .052
      const angle = f * 2.4 + phase * 1.8
      const z = Math.sin(angle) * spread
      const x = start.x + (end.x - start.x) * u
        + direction * span * size * (compact ? .27 : .11) * Math.cos(phase)
      const y = start.y + (end.y - start.y) * u
        + span * size * .16 * Math.sin(phase + 1.1) + spread * Math.cos(angle)
      const perspective = 1 / (1 - z / size)
      return [width / 2 + (x - width / 2) * perspective, height / 2 + (y - height / 2) * perspective]
    }
    const [x, y] = at(t, 0)
    const bloom = ctx.createRadialGradient(x, y, 0, x, y, size * extent)
    bloom.addColorStop(0, '#fffdf4')
    bloom.addColorStop(.23, '#ffd58bd9')
    bloom.addColorStop(.67, '#d5eff956')
    bloom.addColorStop(1, '#d0eff900')
    ctx.strokeStyle = bloom
    ctx.lineCap = 'round'
    ctx.globalCompositeOperation = 'lighter'
    const from = 0, to = 1
    for (let strand = compact ? 16 : 24; strand >= 0; strand--) {
      ctx.lineWidth = strand ? .64 : 1.67
      ctx.globalAlpha = power * (strand ? .22 : .99)
      ctx.beginPath()
      for (let u = from; u <= to; u += step) {
        const [sx, sy] = at(u, strand)
        ctx.lineTo(sx, sy)
      }
      ctx.stroke()
    }
    const radius = size * .076
    const glint = ctx.createRadialGradient(x, y, 0, x, y, radius)
    glint.addColorStop(0, '#fffbec')
    glint.addColorStop(.09, '#ffce82bd')
    glint.addColorStop(.35, '#ffb0503d')
    glint.addColorStop(1, '#ffad3800')
    ctx.globalAlpha = power
    ctx.fillStyle = glint
    ctx.fillRect(x-radius, y-radius, radius*2, radius*2)
    ctx.globalCompositeOperation = 'source-over'
  }
  return { measure, draw }
}
