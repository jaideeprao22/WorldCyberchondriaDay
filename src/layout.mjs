import { globe, icon } from './icons.mjs'

const title = 'World Cyberchondria Day'
const founder = 'https://jaideeprao.com/'
const brand = `<span class="wordmark">${globe}WCD</span>`
const brandLink = root => `<a class="brand" href="${root}" aria-label="WCD — World Cyberchondria Day home">${brand}</a>`

function picture(root) {
  return `<div class="machine lit" aria-hidden="true">
    <img src="${root}assets/heart-800.webp" width="1254" height="1254"
      srcset="${root}assets/heart-480.webp 480w, ${root}assets/heart-800.webp 800w, ${root}assets/heart-1254.webp 1254w"
      sizes="(max-width: 760px) 88vw, (max-width: 1550px) 47vw, 735px"
      fetchpriority="high" alt="">
  </div>`
}

const headline = `<h1 class="display">World <span>Cyberchondria</span> Day<span class="stop">.</span></h1>`
const dateMark = `<span class="date-mark" aria-hidden="true">${icon('calendar')}</span>`

function cover() {
  return `<main id="opening" class="cover">
    <div class="cover-frame wrap">
      <div class="rule top-rule" aria-hidden="true">${globe}<span></span><i class="stripes"></i></div>
      <div class="hero-grid">
        <div class="intro">
          <p class="eyeline">${dateMark}Opens on 31 December 2026</p>
          ${headline}
          <p class="byline">Dr. Jaideep Rao M.</p>
        </div>
        <div class="machine" aria-hidden="true"><span class="cover-art"></span></div>
      </div>
      <div class="rule bottom-rule" aria-hidden="true">${icon('plus')}<span></span>${icon('plus')}</div>
    </div>
  </main>`
}

function nav(page, pages, root) {
  const links = [
    ['home', 'About the day', '#meaning'],
    ['note', 'My note'], ['class', 'Class activity'], ['practice', 'Practice'], ['print', 'Print kit']
  ].filter(([key]) => pages.some(p => p.key === key))
  return `<header class="site-header wrap" id="top">
    ${brandLink(root)}
    <button type="button" class="menu-btn btn clean" aria-controls="navigation" aria-expanded="false">
      <span>Menu</span>${icon('menu')}${icon('close')}
    </button>
    <nav id="navigation" aria-label="Main navigation">
      ${links.map(([key, text, anchor]) => `<a href="${anchor ? (page.path ? root : '') + anchor : root + key + '/'}"${key === page.key && !anchor ? ' aria-current="page"' : ''}>${text}</a>`).join('\n      ')}
      <a class="contact" href="${founder}">Contact ${icon('external')}</a>
    </nav>
  </header>`
}

function footer(root) {
  return `<footer class="footer">
    <div class="wrap">
      <div class="footline">
        ${brandLink(root)}
        <nav aria-label="Site">
          <a href="${root}privacy/">Privacy</a>
          <a href="${founder}">Dr. Rao’s home</a>
          <a href="${founder}">Research</a>
          <a href="${founder}">Contact</a>
          <a href="#top">Back to top ${icon('up')}</a>
        </nav>
      </div>
      <div class="fineprint">
        <p>For information only. A doctor’s advice comes first.</p>
        <p>© 2026 Dr. Jaideep Rao M. <a href="https://creativecommons.org/licenses/by/4.0/" rel="noreferrer">CC BY 4.0</a></p>
      </div>
    </div>
  </footer>`
}

export function layout({ page, pages, root, site, content, preview, has }) {
  const pageTitle = page.path ? page.title + ' — ' + title : title + ', 31 December — Dr. Jaideep Rao M.'
  const canonical = site.href + page.path
  const body = content.replace('{{picture}}', picture(root)).replace('{{headline}}', headline)
    .replace('{{dateMark}}', dateMark)
  return `<!doctype html>
<html lang="en"${preview ? ' data-preview' : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'none'; connect-src 'none'; form-action 'none'; frame-src 'none'; object-src 'none'; img-src 'self' data:; worker-src 'self'">
  <title>${pageTitle}</title>
  <meta name="author" content="Dr. Jaideep Rao M.">
  <meta name="description" content="${page.description}">
  <meta name="theme-color" content="#f4eae0">
  <noscript><meta name="robots" content="noindex,nofollow"></noscript>
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${page.description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${site}assets/share.jpg">
  <meta property="og:image:alt" content="World Cyberchondria Day, 31 December. A glowing pixel heart on a vintage computer.">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${root}assets/mark.svg" type="image/svg+xml">
  <script src="${root}assets/open.js"></script>
  <link rel="stylesheet" href="${root}assets/site.css">
  ${has('css') ? `<link rel="stylesheet" href="${root}assets/${page.key}.css">` : ''}
  ${has('js') ? `<script defer src="${root}assets/${page.key}.js"></script>` : ''}
</head>
<body class="page-${page.key}">
  ${cover()}
  <template id="site">
    <a class="skip" href="#main">Skip to main content</a>
    ${nav(page, pages, root)}
    ${body}
    ${footer(root)}
  </template>
</body>
</html>
`
}
