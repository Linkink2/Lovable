# Maker Row

Maker Row brings the marketplace together with Social Center's image/video editor
and STUDIO's timeline, VFX and SFX tools.

## Run locally

Open this workspace or `Loveable-Market-main` in VS Code and start **Live
Server**. The workspace settings serve `Loveable-Market-main/public/index.html`;
no package installation or build is needed for the HTML/CSS/JavaScript app.

The shared navigation connects the marketplace, **Editor**, and **Studio**.
The editor and Studio are served from `/editor/index.html` and
`/studio/index.html`.

## Shared local media

Image exports, video frames and explicitly saved source clips are kept in the
browser's IndexedDB media library. They are never uploaded. Studio can place
saved images, videos and audio on its timeline, and the seller dashboard can
attach saved images to listings. Marketplace demo data, including seller
listings, otherwise remains in memory and resets when the page is reloaded.
