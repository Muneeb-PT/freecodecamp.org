# FreeCodeCamp Learning Archive

A small, responsive archive for browsing the HTML5, CSS3 and certification-project work in this repository.

## Run locally
The dashboard loads its activity catalogue with `fetch()`, so use a local web server rather than opening `index.html` directly.

**Python**
```bash
py -m http.server 8000
```
Open http://localhost:8000.

Or use the VS Code Live Server extension.

## Features
- Activity catalogue generated from the repository's existing exercise folders
- Search by activity title, category or type
- Filters for HTML5, CSS3, labs, workshops and certification projects
- A–Z / Z–A sorting
- Responsive layout with a mobile navigation menu
- Light/dark theme preference saved in the browser
- Link to the original certificate image

## Project structure
- `content/HTML5` — HTML practice
- `content/CSS3` — CSS practice
- `content/Certification Projects` — five certification projects
- `certificate` — certificate image
- `data/activities.json` — activity catalogue
- `css/style.css` and `js/app.js` — dashboard presentation and behaviour

The exercise source files are linked directly; this dashboard does not rewrite them.
