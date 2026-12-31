import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { tsImport } from 'tsx/esm/api'
import { qrCode } from '../src/sheets.mjs'

const output = new URL('../docs/', import.meta.url)
const text = path => readFileSync(new URL(path, output), 'utf8')
const base = new URL(JSON.parse(text('../site.json')).address.replace(/\/?$/, '/'))
const routes = ['', 'note/', 'class/', 'print/', 'practice/', 'privacy/']
const pages = new Map(routes.map(route => [route, text(route + 'index.html')]))
const home = pages.get('')

test('every public route renders immediately with the declaration on its own schedule', () => {
  const script = text('assets/open.js')
  assert.doesNotMatch(script, /canOpen|const opening/)
  assert.ok(script.includes('2026-12-31T12:00:00+05:30'))
  assert.ok(script.includes('10.5281/zenodo.25820334'))
  for (const html of pages.values()) {
    assert.doesNotMatch(html, /<html[^>]+data-preview|\{\{/)
    assert.doesNotMatch(html, /<template|Opens on 31 December|noindex/)
    assert.match(html, /<main /)
    assert.match(html, /class="site-header"/)
    if (html === home) {
      assert.match(html, /connect-src 'self'; media-src 'self' blob:/)
    } else {
      assert.match(html, /connect-src 'none'/)
    }
    assert.match(html, /form-action 'none'/)
  }
  assert.equal((home.match(/data-declaration=/g) || []).length, 2)
  assert.doesNotMatch(home, /href="[^"]*zenodo\.25820334/)
})

test('the quantum study is immediately available and cited in order', () => {
  const url = 'https://doi.org/10.5281/zenodo.25820142'
  const founder = home.split('id="why">')[1].split('</details>')[0]
  assert.match(founder, /Telangana.*?<\/p><p>This year Dr. Lalitha and I/)
  assert.ok(founder.includes('href="#source-7"'))
  assert.ok(founder.includes('href="' + url + '" target="_blank"'))
  assert.ok(home.split('id="source-7">')[1].split('</li>')[0].includes(url))
  assert.deepEqual([...home.matchAll(/<li id="source-(\d+)"/g)].map(m => +m[1]), [1,2,3,4,5,6,7,8])
  for (const html of pages.values()) assert.doesNotMatch(html, /to our knowledge|last working day|Tele MANAS|\b112\b/i)
})

test('every page, stylesheet, script, image and fragment resolves under a project path', () => {
  const root = new URL('https://example.org/project/')
  for (const [route, html] of pages) {
    for (const [, attr, value] of html.matchAll(/\b(href|src|srcset|data-film|data-compact|data-frames|data-small-frames)="([^"]+)"/g)) {
      if (value.startsWith('data:image/')) continue
      if (/^(https:|tel:)/.test(value)) {
        assert.equal(attr, 'href', 'Only links may go off site')
        continue
      }
      const destination = new URL(value, new URL(route, root))
      assert.ok(destination.href.startsWith(root.href), route + ' → ' + value)
      const path = destination.pathname.slice(root.pathname.length)
      if (pages.has(path)) {
        const id = destination.hash.slice(1)
        if (!id) continue
        const target = pages.get(path)
        assert.ok(target.includes('id="' + id + '"') || target.includes('data-key="' + id + '"'), route + ' → ' + value)
      } else {
        assert.ok(existsSync(new URL(path, output)), route + ' → ' + value)
      }
    }
  }
  assert.match(home, /class="hero-copy">.*?Celebrated every year on 31 Dec<\/p><h1/)
  assert.equal((home.match(/class="story-scene /g) || []).length, 6)
  assert.equal((home.match(/<video /g) || []).length, 1)
  const video = home.match(/<video [^>]+>/)[0]
  assert.match(video, /muted/)
  assert.match(video, /playsinline/i)
  assert.doesNotMatch(video, /autoplay|loop|https?:/i)
  assert.ok(home.includes('class="passage"'))
})

test('the short home page keeps the definition, action and urgent advice in view', () => {
  const topics = [...home.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/g)]
  assert.deepEqual(topics.map(([, attrs]) => attrs.match(/\bid="([^"]+)"/)[1]), [
    'help', 'self-check', 'helps', 'activity', 'join', 'why', 'sources'
  ])
  for (const [, attrs, content] of topics) {
    assert.doesNotMatch(attrs, /\bopen\b/)
    assert.match(content, /^<summary>[^<]+/)
  }
  const visible = home.replace(/<details\b[\s\S]*?<\/details>/g, '')
  assert.match(visible, /Cyberchondria is searching online/)
  assert.match(visible, /Write down the one health worry/)
  assert.match(visible, /href="note\/"/)
  assert.match(visible, /Some symptoms need care today\./)
  assert.match(visible, /call your local emergency number/)
  assert.match(visible, /data-declaration=/)
})

test('the media probe and offline requests retain access to a private preview', async () => {
  const { filmRequest } = await tsImport('../src/player.ts', import.meta.url)
  const probe = filmRequest(new URL('assets/art/sequence.mp4', base).href)
  assert.equal(probe.mode, 'same-origin')
  assert.equal(probe.credentials, 'same-origin')
  assert.equal(probe.headers.get('Range'), 'bytes=0-0')
  assert.match(text('sw.js'), /credentials: 'same-origin'/)
})

test('the fallback sheets include all 101 tiles and a small offline version', () => {
  const sheets = [...home.matchAll(/data-(?:small-)?frames="([^"]+\.webp)"/g)]
  assert.equal(sheets.length, 2)
  const sizes = sheets.map(([, path]) => {
    const bytes = readFileSync(new URL(path, output))
    assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8X')
    const width = bytes.readUIntLE(24, 3) + 1
    const height = bytes.readUIntLE(27, 3) + 1
    assert.equal(width / 11, height / 10)
    assert.ok(width <= 4096 && height <= 4096)
    assert.ok(text('sw.js').includes(path.slice(2)))
    return bytes.length
  })
  assert.ok(sizes[1] < sizes[0])
})

test('the mobile and desktop films have the same duration and frequent seek points', () => {
  const films = [...home.matchAll(/data-(?:film|compact)="([^"]+\.mp4)"/g)]
  assert.equal(films.length, 2)
  const sizes = films.map(([, path]) => {
    const mp4 = readFileSync(new URL(path, output))
    // The single silent track uses constant-rate frames and front-loaded metadata.
    assert.equal(mp4.toString('ascii', 4, 8), 'ftyp')
    assert.ok(mp4.indexOf('moov') < mp4.indexOf('mdat'))
    assert.equal(mp4.subarray(0, mp4.indexOf('mdat')).indexOf('soun'), -1)
    const table = (box, offset) => {
      const pos = mp4.indexOf(box)
      assert.ok(pos > 0 && pos < mp4.indexOf('mdat'), box)
      return mp4.readUInt32BE(pos + offset)
    }
    assert.equal(table('stsz', 12), 301)
    assert.equal(table('mdhd', 16) / table('stts', 16), 30)
    const count = table('stss', 8)
    let last = 0
    for (let n = 0; n < count; n++) {
      const index = table('stss', 12 + 4 * n)
      assert.ok(index - last > 0 && index - last <= 6)
      last = index
    }
    assert.ok(301 - last < 6)
    return mp4.length
  })
  assert.ok(sizes[1] < sizes[0])
})

test('the full film takes at most three screens, regardless of expanded sections', async () => {
  const { filmProgress } = await tsImport('../src/player.ts', import.meta.url)
  for (const height of [568, 844, 900, 1080]) {
    for (const total of [height * 5, height * 8]) {
      assert.equal(filmProgress(-25, height, total), 0)
      assert.equal(filmProgress(0, height, total), 0)
      assert.equal(filmProgress(height / 2, height, total), 1 / 6)
      assert.equal(filmProgress(1.5 * height, height, total), .5)
      assert.equal(filmProgress(3 * height, height, total), 1)
      assert.equal(filmProgress(total, height, total), 1)
    }
  }
  assert.equal(filmProgress(900, 1200, 1800), .5)
  assert.equal(filmProgress(1800, 1200, 1800), 1)
})

test('large scroll jumps still pass through intermediate poses at different refresh rates', async () => {
  const { advanceScroll } = await tsImport('../src/player.ts', import.meta.url)
  const distance = 9200
  for (const [from, to] of [[0, distance], [distance, 0]]) {
    const next = advanceScroll(from, to)
    assert.ok(Math.abs(next - (from + (to - from) * .12)) < .001)
    let y = from
    for (let i = 0; i < 2; i++) y = advanceScroll(y, to, 1000 / 120)
    assert.ok(Math.abs(y - next) < .001)
    const slow = advanceScroll(from, to, 1000 / 15)
    for (let i = 0; i < 3; i++) y = advanceScroll(y, to, 1000 / 60)
    assert.ok(Math.abs(y - slow) < .001)
    assert.equal(advanceScroll(from, to, 250), slow)
    for (let i = 0; i < 120; i++) y = advanceScroll(y, to, 1000 / 60)
    assert.equal(y, to)
  }
})

test('a late decode lands on the latest requested frame in either direction', async () => {
  const { videoTimeline } = await tsImport('../src/player.ts', import.meta.url)
  const targets = []
  class Movie extends EventTarget {
    duration = NaN
    seeking = false
    set currentTime(value) {
      assert.equal(this.seeking, false)
      this.seeking = true
      targets.push(Math.floor(value * 30))
    }
    decoded() {
      this.seeking = false
      this.dispatchEvent(new Event('seeked'))
    }
  }
  const movie = new Movie()
  const timeline = videoTimeline(movie)
  timeline.enable(true)
  timeline.position(-.01)
  assert.deepEqual(targets, [])
  movie.duration = 301 / 30
  movie.dispatchEvent(new Event('loadedmetadata'))
  assert.deepEqual(targets, [], 'Let the browser decode the first frame before any seek')
  timeline.position(.9)
  timeline.position(.25)
  timeline.position(.5)
  assert.deepEqual(targets, [270])
  movie.decoded()
  timeline.position(.8)
  timeline.position(1.03)
  movie.decoded()
  movie.decoded()
  timeline.position(1)
  assert.deepEqual(targets, [270, 150, 300])
  timeline.enable(false)
  timeline.position(.43)
  timeline.position(.25)
  assert.equal(targets.length, 3)
  timeline.enable(true)
  timeline.position(0)
  movie.decoded()
  movie.decoded()
  assert.deepEqual(targets, [270, 150, 300, 75, 0])
})

test('an ignored seek gets one correction without a retry loop', async () => {
  const { videoTimeline } = await tsImport('../src/player.ts', import.meta.url)
  let seconds = 0
  const targets = []
  class Movie extends EventTarget {
    duration = 301 / 30
    seeking = false
    get currentTime() { return seconds }
    set currentTime(value) { targets.push(value) }
  }
  const movie = new Movie()
  const timeline = videoTimeline(movie)
  timeline.enable(true)
  timeline.position(1)
  seconds = 9.975
  for (let i = 0; i < 5; i++) movie.dispatchEvent(new Event('seeked'))
  assert.equal(targets.length, 2)
  assert.equal(targets[0], targets[1])
  assert.equal(Math.floor(targets[1] * 30), 300)
  timeline.position(.5)
  assert.equal(targets.length, 3)
})

test('canonical addresses, QR code, sharing image and sitemap use the same domain', () => {
  const sitemap = text('sitemap.xml')
  const kit = pages.get('print/')
  assert.equal(text('assets/visit.svg'), qrCode(base.href))
  assert.ok(text('robots.txt').includes(base.href + 'sitemap.xml'))
  assert.ok(existsSync(new URL('assets/share.jpg', output)))
  for (const [route, html] of pages) {
    const url = new URL(route, base)
    assert.ok(sitemap.includes('<loc>' + url + '</loc>'))
    assert.ok(html.includes('rel="canonical" href="' + url + '"'))
    assert.ok(html.includes('property="og:image" content="' + base + 'assets/share.jpg"'))
  }
  assert.equal((kit.match(/<article /g) || []).length, 5)
  assert.equal((kit.match(/class="slip"/g) || []).length, 4)
  assert.equal(kit.split('href="' + base.href + '"').length - 1, 8)
})

test('the offline manifest contains all local files used by the activities', () => {
  const saved = JSON.parse(text('sw.js').match(/const FILES = (\[[\s\S]*?\])/)[1])
  for (const route of routes) assert.ok(saved.includes(route))
  for (const path of saved) {
    assert.ok(!path.includes('?') && !path.includes('..'))
    assert.ok(pages.has(path) || existsSync(new URL(path, output)), path)
  }
  for (const [, file] of [...pages.values()].join('').matchAll(/(?:href|src)="\.*\/(assets\/[^"]+)"/g)) {
    assert.ok(saved.includes(file), file)
  }
  assert.doesNotMatch(text('assets/note.js'), /\b(localStorage|sessionStorage|indexedDB|sendBeacon|XMLHttpRequest|fetch)\b/)
})
