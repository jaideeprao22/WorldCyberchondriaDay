// Each drawing inherits the text colour and has a separate text label.
const lines = {
  pencil: '<path d="m15 5 4 4m-1.8-6.2a2.8 2.8 0 0 1 4 4L8 20l-5.5 1.5L4 16z"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  back: '<path d="M21 12H4m7 7-7-7 7-7"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  down: '<path d="M12 3v17m7-7-7 7-7-7"/>',
  up: '<path d="M12 21V4m-7 7 7-7 7 7"/>',
  plus: '<path d="M3 12h18M12 3v18"/>',
  pause: '<path stroke-width="3.6" stroke-linecap="butt" d="M8 5v14m8-14v14"/>',
  play: '<path d="M7 4v16l12-8Z" fill="currentColor"/>',
  menu: '<path d="M2 7h20M2 17h20"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  trash: '<path d="M3 6h18m-12 0V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5q0-2-2-2H5Q3 3 3 5v9q0 2 2 2h3"/>',
  share: '<path d="M12 14V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2"/>',
  download: '<path d="M12 3v13m-5-5 5 5 5-5M3 16v5h18v-5"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  collapse: '<path d="M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6"/>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6"/>',
  calendar: '<rect x="2.5" y="4.5" width="19" height="17" rx="3"/><path d="M7 2v5m10-5v5M2.5 10h19m-14 5h.1m4.4 0h.1m4.4 0h.1"/>',
  print: '<path d="M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6zm11-2.5h1"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  note: '<path d="M4 2.5h16v13l-6 6H4Z"/><path d="M14 21v-6h6M8 8h8M8 12h5"/>',
  screen: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4M10 7v6l5-3Z"/>',
  book: '<path d="M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v15"/>',
  shield: '<path d="M12 2 3 6v5q0 7 9 11 9-4 9-11V6Z"/><path d="m8 12 3 3 5-6"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.1"/>',
  alert: '<path d="M10 4q2-3.5 4 0l8 14q1.5 3-2 3H4q-3.5 0-2-3Z"/><path d="M12 9v5m0 3v.2"/>'
}

export function icon(name) {
  if (!lines[name]) throw new Error('Unknown icon ' + name)
  return `<svg aria-hidden="true" class="icon i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${lines[name]}</svg>`
}

// A pixel globe for the wordmark, with a heart cut into its centre.
export const globe = `<svg class="globe" viewBox="0 0 36 34" aria-hidden="true" fill="currentColor">
  <path d="M12 1h12v2h4v2h3v3h2v4h2v10h-2v4h-2v3h-3v2h-4v2H12v-2H8v-2H5v-3H3v-4H1V12h2V8h2V5h3V3h4Z"/>
  <path class="cutout" d="M10 11h6v2h4v-2h6v2h2v5h-2v2h-2v2h-2v2h-2v2h-4v-2h-2v-2h-2v-2h-2v-2H8v-5h2Z"/>
</svg>`
