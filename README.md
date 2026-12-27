# FreeCodeCamp Learning Archive

A personal, evolving archive of my **freeCodeCamp Responsive Web Design** practice. It brings exercises, labs, workshops, certification projects and learning notes into one place.

This is more than a list of completed tasks. The goal is to keep a useful record of what I tried, what I learned, and what may help another learner understand the same topics.

> **Status:** In progress. Content and learning notes will be expanded as I continue learning.

## Open the archive

- **Live site:** https://muneeb-pt.github.io/freecodecamp.org/
- **Repository:** https://github.com/Muneeb-PT/freecodecamp.org
- **Learning source:** https://www.freecodecamp.org/learn/2022/responsive-web-design/

If the live site is not available yet, run it locally using the instructions below.

## What you can do here

### Explore the activity library
- Browse the indexed HTML5 and CSS3 activities.
- Filter by subject, lab, workshop or certification project.
- Sort activity titles alphabetically.
- Search using partial words and related topic terms. For example, try `form`, `layout`, `responsive` or `animation`.
- See each activity rendered directly inside its card; the preview expands on desktop hover and opens the original activity in a new tab when clicked.
- See lightweight loading skeletons while the catalogue and notes are being fetched.
- Browse a separate C# / .NET learning track, with the Foundational C# certificate and room for future notes and projects.
- Inspect an activity's source code using the separate **View code** action.

### Use the Learning Desk
The Learning Desk contains short, practical notes intended to make the topics easier to revisit and share. Current notes cover:

- HTML document structure
- Semantic HTML
- Forms and labels
- The CSS box model
- Flexbox
- CSS Grid
- Responsive design
- Accessibility basics
- Browser debugging

Each note includes an explanation, a small example and something to try. These are working notes, not a claim that the topics are fully mastered.

### Other interface features
- Responsive layout for desktop and smaller screens
- Light and dark themes
- Keyboard-friendly navigation and a skip-to-content link
- Certificate image link

## Run locally

The dashboard loads its catalogue and notes from JSON files with JavaScript `fetch()`. For that reason, use a local web server instead of opening `index.html` directly.

### Option 1: Python

From the repository root, run:

```bash
py -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

Stop the server with `Ctrl + C`.

### Option 2: VS Code

Open the repository folder in Visual Studio Code, install or enable **Live Server**, then right-click `index.html` and choose **Open with Live Server**.

## Project structure

```text
freecodecamp-learning-archive/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── data/
│   ├── activities.json
│   └── learning-notes.json
├── content/
│   ├── HTML5/
│   ├── CSS3/
│   └── Certification Projects/
└── certificate/
    └── Responsive-Web-Design.png
```

- `index.html` — page structure and interface sections
- `css/style.css` — layout, responsive styling, themes and dialogs
- `js/app.js` — activity loading, search, filters, sorting, previews and notes
- `data/activities.json` — searchable activity catalogue and file paths
- `data/learning-notes.json` — shareable topic notes and examples
- `content/Responsive Web Design Curriculum/` — original HTML5, CSS3 and certification project files
- `certificate/` — Responsive Web Design and Foundational C# certificate images

## Technology used

- HTML5
- CSS3
- Vanilla JavaScript
- JSON for the activity catalogue and learning notes
- Git and GitHub for version control and hosting

The dashboard is intentionally built with standard web technologies. A framework or backend is not required for the current scope.

## How the catalogue works

The dashboard reads entries from `data/activities.json`. Each entry describes an activity with its title, category, type and relative file path. The original exercise files remain in their curriculum folders; the dashboard links to them rather than replacing their source. The C# / .NET track is kept separate until its exercises and project files are organised.

Learning notes are stored separately in `data/learning-notes.json`, so notes can be added or improved without mixing them into the activity catalogue.

## Contributing to the learning notes

These notes are being developed as a learning resource. When adding or correcting a note:

1. Keep the explanation clear and technically accurate.
2. Include a small example where it helps.
3. Explain why or when the concept is useful.
4. Mention common mistakes when relevant.
5. Add a practical task that lets the reader test the idea.
6. Verify examples in a browser before describing them as working.

If you spot an error or have a useful improvement, feel free to open an issue or suggest a change.


## Engineering and safety practices

This repository is a static, browser-based learning archive. It currently has no login system, backend API, database, payment flow or AI endpoint, so security controls for those systems are outside the present scope. If those features are ever introduced, they must be designed and reviewed before release.

For the current site:

- Do not commit API keys, passwords, tokens or private configuration files.
- Build interface content with DOM text nodes rather than inserting catalogue or note values as executable HTML.
- Validate activity paths and keep previews restricted to files in the repository's local `content/` directory.
- Render activity previews in sandboxed iframes and load them lazily to avoid starting every preview at once.
- Keep the implementation small: standard HTML, CSS and JavaScript are sufficient for this static archive.
- Preserve clear separation between page structure, styling, behaviour and JSON content.
- Report meaningful loading or source-view errors instead of silently swallowing failures.
- Check keyboard use, reduced-motion preferences and smaller screen layouts when changing the interface.
- Review changes and test the affected behaviour before considering a task complete. A successful commit alone is not proof that the feature works in a browser.

These are practical guardrails, not a claim that the project has undergone a formal security audit or a complete automated test suite.

## Current scope and next steps

The current focus is the Responsive Web Design learning archive. Possible future additions include deeper JavaScript notes, programming and engineering topics, and carefully documented projects as those subjects are studied.

The archive will grow based on real learning and tested work rather than adding sections just to make the site look bigger.

---

**Learning in public, one experiment at a time.**
