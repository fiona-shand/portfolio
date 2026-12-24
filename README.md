# Fiona Shand

[**fionashand.dev**](https://fionashand.dev) · My engineering portfolio, including my work at Optum, AI Snackables, the Anthropic FDE Residency and personal projects.


## How it works

A small Python script generates static HTML pages. The project folder animation uses CSS. The incident visualisation and outfit forecast use vanilla JavaScript. The travel globe uses d3-geo, with map shapes from [Natural Earth](https://www.naturalearthdata.com).

- `build.py` contains the page templates, copy and navigation order.
- `dist/` contains the deployable site, including the styles, scripts, photos, fonts and font licences.

## Local preview

From the repository root, run these commands with Python 3.9 or newer.

```sh
python3 build.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8000/ so root-relative links resolve. To change the globe, edit the places in `build.py` and the countries in `globe/build.mjs`, then run `npm install && npm run build` in `globe/`.

Keep the assets in `dist/` when rebuilding. The generator writes only the HTML pages.

## Deployment

Cloudflare publishes `dist/` whenever `main` changes, using the settings in `wrangler.jsonc`. Run `build.py` and commit the result before pushing.
