# ShellThisBox

## Local preview

Run `Start-Local.cmd` and open http://localhost:1315/. Close the preview terminal to stop Hugo. Local preview disables analytics and requests no indexing.

## Technique Map

Open http://localhost:1315/technique-map/ to browse topics and compare writeups.
The map uses `data/technique_map.json` for stages and technique titles and `data/journeys/` for writeup paths. Use `technique_map_techniques` in article front matter to link to published topics.

## Editing

- Theme and library styles: `static/css/stb.css`, `static/css/library.css`
- Home layout: `layouts/home.html` and `layouts/partials/home-library.html`
- Map: `layouts/technique-map.html`, `assets/css/reading-map.css`, `static/js/map-page.js`, `static/js/map-tree.js`, `static/js/reading-map.js`
- Articles: `content/`
- Service enumeration reference: `data/service_guide.json`
