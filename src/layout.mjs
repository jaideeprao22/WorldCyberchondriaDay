import { tsImport } from 'tsx/esm/api'
import { readFileSync } from 'node:fs'
const { renderOpening, renderHome, renderHeader, renderFooter } = await tsImport('./Story.tsx', import.meta.url)
const title = 'World Cyberchondria Day'
const favicon = readFileSync(new URL('../docs/assets/mark.svg', import.meta.url)).toString('base64')

export function layout({ page, root, site, content, preview, has }) {
  const pageTitle = page.path ? page.title + ' — ' + title : title + ', 31 December — Dr. Jaideep Rao M.'
  const canonical = site.href + page.path
  const body = page.path ? content : renderHome(content)
  // Only the home page reads the local film. Pages with visitor input
  // prohibit every scripted network connection.
  const mediaPolicy = page.path ? "connect-src 'none'" : "connect-src 'self'; media-src 'self' blob:"
  const poster = page.path ? '' : `
  <link rel="preload" as="image" type="image/webp" media="(max-width: 47.5rem)" href="./assets/art/question-sm.webp" fetchpriority="high">
  <link rel="preload" as="image" type="image/webp" media="not all and (max-width: 47.5rem)" href="./assets/art/question.webp" fetchpriority="high">`
  return `<!doctype html>
<html lang="en"${preview ? ' data-preview' : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'none'; ${mediaPolicy}; form-action 'none'; frame-src 'none'; object-src 'none'; img-src 'self' data:; worker-src 'self'">
  <title>${pageTitle}</title>
  <meta name="author" content="Dr. Jaideep Rao M.">
  <meta name="description" content="${page.description}">
  <meta name="theme-color" content="#031116">
  <noscript><meta name="robots" content="noindex,nofollow"></noscript>
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${page.description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${site}assets/share.jpg">
  <meta property="og:image:alt" content="World Cyberchondria Day, 31 December. A woven question mark curves above a point of golden light.">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="data:image/svg+xml;base64,${favicon}" type="image/svg+xml">
  <script src="${root}assets/open.js"></script>${poster}
  <link rel="stylesheet" href="${root}assets/site.css">
  ${has('css') ? `<link rel="stylesheet" href="${root}assets/${page.key}.css">` : ''}
  ${has('js') ? `<script defer src="${root}assets/${page.key}.js"></script>` : ''}
</head>
<body class="page-${page.key}">
  ${renderOpening()}
  <template id="site">
    <a class="skip" href="#main">Skip to main content</a>
    <div id="top"></div>
    ${renderHeader(page.key, root)}
    ${body}
    ${renderFooter(root)}
  </template>
</body>
</html>
`
}
