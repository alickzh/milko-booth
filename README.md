# Milko web photo booth

The booth as a website: guests open it on their phone, pick a strip, take 3 photos with the
front camera, and share or save a black & white Milko strip (1200×3600 JPEG).
Everything runs in the browser; photos never leave the guest's phone.

- `strips.js`: the two strip designs drawn on canvas (same designs as the print booth)
- `film.js`: black & white film filter
- `app.js`, `index.html`, `app.css`: the app
- `assets/`: logo pieces (rebuild with `booth-scripts/make_web_assets.py`) and Courier Prime (OFL)

Run locally: `cd web && python3 -m http.server 8090` then open http://localhost:8090.
Phones need HTTPS for the camera, so test on phones from the hosted site.
Any static host works (GitHub Pages, Netlify, Vercel, Cloudflare Pages); no build step.
