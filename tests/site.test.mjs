import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { qrCode } from '../src/sheets.mjs'

const output = new URL('../docs/', import.meta.url)
const text = path => readFileSync(new URL(path, output), 'utf8')
const base = new URL(JSON.parse(text('../site.json')).address.replace(/\/?$/, '/'))
const routes = ['', 'note/', 'class/', 'print/', 'practice/', 'privacy/']
const pages = new Map(routes.map(route => [route, text(route + 'index.html')]))
const home = pages.get('')

test('the launch screen precedes the inert site on every public page', () => {
  const script = text('assets/open.js')
  assert.ok(script.includes('2026-12-31T00:00:00+05:30'))
  assert.ok(script.includes('2026-12-31T12:00:00+05:30'))
  assert.ok(script.includes('10.5281/zenodo.25775018'))
  for (const html of pages.values()) {
    assert.doesNotMatch(html, /<html[^>]+data-preview|\{\{/)
    const cover = html.split('<template id="site">')[0].split('<body')[1]
    assert.match(cover, /Opens on 31 December 2026/)
    assert.match(cover, /Dr\. Jaideep Rao M\./)
    assert.doesNotMatch(cover, /<a |<button|<input|<textarea/)
    assert.match(html, /<template id="site">/)
    assert.match(html, /<meta name="robots" content="noindex,nofollow">/)
    assert.match(html, /connect-src 'none'/)
    assert.match(html, /form-action 'none'/)
  }
  assert.equal((home.match(/data-declaration=/g) || []).length, 2)
  assert.doesNotMatch(home, /href="[^"]*zenodo/)
})

test('every page, stylesheet, script, image and fragment resolves under a project path', () => {
  const root = new URL('https://example.org/project/')
  for (const [route, html] of pages) {
    for (const [, attr, value] of html.matchAll(/\b(href|src|srcset)="([^"]+)"/g)) {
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
    for (const match of html.matchAll(/data-art="(\w+)"/g)) {
      for (const suffix of ['', '-sm']) assert.ok(existsSync(new URL('assets/art/' + match[1] + suffix + '.webp', output)))
    }
  }
  assert.equal((home.match(/class="story-scene /g) || []).length, 6)
  assert.equal((home.match(/data-art=/g) || []).length, 6)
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
