# Maker Row

Maker Row is a browser-based marketplace with an image/video editor and a
timeline studio. The app uses HTML, CSS, and JavaScript and stores shared media
locally in the browser.

## Run locally

Open this folder in VS Code and start **Live Server**. The project root serves
`index.html`; no package installation or build is needed.

Use the navigation to move between the marketplace, **Editor**, and **Studio**.
The pages are `index.html`, `editor/editor.html`, and `studio/studio.html`.

## Shared local media

Image exports, video frames, and explicitly saved source clips are kept in the
browser's IndexedDB media library. They are never uploaded. Studio can place
saved images, videos, and audio on its timeline, and the seller dashboard can
attach saved images to listings. Marketplace demo data, including seller
listings, otherwise remains in memory and resets when the page is reloaded.
