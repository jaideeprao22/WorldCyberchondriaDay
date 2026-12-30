# World Cyberchondria Day

Observed on 31 December every year. Founded by Dr. Jaideep Rao M.

The site is prebuilt in [docs](docs). It includes the illustrated home page, a private note for the doctor, the five-minute classroom activity, eight source-checking examples, an A4 print kit and a privacy page.

## Publish

1. Open **Settings → Pages** for this repository.
2. In **Build and deployment**, choose **Deploy from a branch**.
3. Choose **main** and **/docs**, then click **Save**.

GitHub Pages can serve the committed files directly. The included Vercel settings use the same directory. Neither host needs application secrets or a database.

## Opening times

On 31 December 2026 in India, the full site opens at midnight and the founding declaration links appear at noon. These times are implemented in [open.js](docs/assets/open.js). The declaration must also be published separately on Zenodo.

The browser uses its device clock with the Indian time offset. Before launch it displays the cover and requests no indexing. A static launch screen cannot keep files in a public repository confidential. JavaScript is needed to reveal the full site and run the activities.

## Updating the site

Use Node.js 22.12 or later. From the project directory run

```sh
npm ci
npm run build
npm run check
npm test
```

- Edit [Story.tsx](src/Story.tsx) and [home.css](src/home.css) for the home page. The scroll position is mapped to the film in [flow.ts](src/flow.ts) and [player.ts](src/player.ts).
- The other pages use the HTML templates in [src](src). The A4 sheets are in [sheets.mjs](src/sheets.mjs). Shared styling, activity scripts, fonts and artwork live in [docs/assets](docs/assets).
- To change the official address, update only `address` in [site.json](site.json). Run the build and checks above, then commit the source and rebuilt `docs` together. The sitemap, canonical links, sharing image URLs, printed addresses and QR codes update together. Configure the domain at the host and DNS provider too.
- To inspect the full site locally before launch, run `npm run preview:build` and serve the ignored `.preview` directory on localhost. Publish only `docs`.

React and Tailwind run during the build. The browser receives static HTML, CSS and JavaScript, with locally served images and fonts. The home page scrolls through one silent 3D film. The same strands form a question mark, unwind into loops and gather around the gold centre of the WCD emblem. The transformation finishes within the first three screen heights of scrolling. Scrolling back through that distance retraces the motion. The film stays paused when scrolling stops. The motion control and the system reduced-motion preference let visitors turn off the effect.

The film and its initial byte request use the same host session as the page so private previews can serve both. If the browser cannot seek the video, the player draws from a sheet of 101 frames of the same animation. The [artwork source](artwork) is only needed to change the sculpture or render new footage.

## Privacy and offline use

The classroom activity runs locally after loading. On HTTPS or localhost, a service worker also caches the public pages and compact artwork for offline visits. Load the site once and let it finish preparing the cache before disconnecting. Offline visits can use a compact set of frames without downloading the film.

Note answers live in memory in the current tab and are cleared on exit or reload. Copy, printing and sharing are initiated by the visitor. The calendar export omits the answers. There are no analytics, advertising, accounts or site cookies.

The page text and print kit are licensed under [CC BY 4.0](LICENSE). The font, Lucide and Tailwind notices are in [docs/assets](docs/assets).
