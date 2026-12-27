const grid = document.querySelector("#activityGrid");
const searchInput = document.querySelector("#searchInput");
const emptyState = document.querySelector("#emptyState");
const resultCount = document.querySelector("#resultCount");
const sortSelect = document.querySelector("#sortSelect");
const learningGrid = document.querySelector("#learningGrid");
const dialog = document.querySelector("#workDialog");

let activities = [];
let notes = [];
let csharpProjects = [];
let activeFilter = "All";
let currentCode = "";
let previewObserver;

const aliases = {
  form: ["survey", "input", "validation", "email", "contact"],
  layout: ["grid", "flexbox", "flex", "columns", "rows", "cards"],
  responsive: ["mobile", "media query", "breakpoint", "viewport"],
  animation: ["transition", "transform", "keyframes"],
  table: ["tables", "tabular"],
  accessibility: ["semantic", "aria", "keyboard", "screen reader"],
  image: ["picture", "photo", "alt"],
  navigation: ["nav", "menu"],
  box: ["padding", "margin", "border"],
  html: ["markup", "element", "tag"],
  css: ["stylesheet", "style", "selector"],
  project: ["certification", "tribute", "landing", "documentation"]
};

const norm = value => String(value ?? "")
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]+/g, " ")
  .trim();

function safeActivityPath(path) {
  if (typeof path !== "string" || !path.startsWith("content/") ||
      path.includes("..") || path.includes("\\") || path.startsWith("/") ||
      /^[a-z]+:/i.test(path)) {
    throw new Error("The activity contains an invalid local file path.");
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(path);
  } catch {
    throw new Error("The activity path contains invalid URL encoding.");
  }
  if (decodedPath.includes("..") || decodedPath.includes("\\") || decodedPath.startsWith("/")) {
    throw new Error("The activity contains an invalid local file path.");
  }

  const url = new URL(path, document.baseURI);
  const contentRoot = new URL("content/", document.baseURI).pathname;
  if (url.origin !== location.origin || !url.pathname.startsWith(contentRoot)) {
    throw new Error("Only files inside the local content folder can be previewed.");
  }
  return url.href;
}

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

function score(item, query) {
  if (!query) return 1;
  const title = norm(item.title);
  const all = norm([item.title, item.category, item.type, item.path].join(" "));
  const parts = norm(query).split(" ").filter(Boolean);
  let points = title === norm(query) ? 100 : title.includes(norm(query)) ? 60 : all.includes(norm(query)) ? 30 : 0;
  for (const word of parts) {
    const matched = all.includes(word) ||
      (aliases[word] || []).some(alias => all.includes(norm(alias))) ||
      (word.length > 3 && title.split(" ").some(part => distance(word, part) <= 1));
    if (!matched) return 0;
    points += title.includes(word) ? 18 : 9;
  }
  return points;
}

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  return node;
}

function buildActivityCard(item, index) {
  const card = make("article", "activity-card");
  const top = make("div", "card-top");
  top.append(make("span", "tag", item.type), make("span", "card-number", String(index + 1).padStart(2, "0")));
  card.append(top, make("h3", "", item.title), make("p", "card-category", item.category));

  const preview = make("a", "card-preview");
  const path = safeActivityPath(item.path);
  preview.href = path;
  preview.target = "_blank";
  preview.rel = "noopener noreferrer";
  preview.setAttribute("aria-label", "Open " + item.title + " in a new tab");

  const windowBox = make("span", "preview-window");
  const chrome = make("span", "preview-chrome");
  chrome.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 3; i++) chrome.append(make("i"));
  chrome.append(make("b", "", item.title));
  const status = make("span", "preview-status", "Loading live page…");
  status.setAttribute("aria-hidden", "true");
  windowBox.append(chrome, status);
  preview.append(windowBox);
  preview.dataset.previewPath = item.path;
  card.append(preview);

  const actions = make("div", "card-actions");
  const codeButton = make("button", "card-button", "View code");
  codeButton.type = "button";
  codeButton.dataset.action = "code";
  codeButton.dataset.path = item.path;
  actions.append(codeButton);
  card.append(actions);
  return { card, preview };
}

function loadCardPreview(link) {
  if (link.dataset.loaded === "true") return;
  let path;
  try {
    path = safeActivityPath(link.dataset.previewPath);
  } catch (error) {
    link.querySelector(".preview-status").textContent = "Preview unavailable";
    console.error("Preview path rejected:", error);
    return;
  }

  const frame = document.createElement("iframe");
  frame.src = path;
  frame.title = "Live preview of " + link.getAttribute("aria-label");
  frame.loading = "eager";
  frame.tabIndex = -1;
  frame.setAttribute("aria-hidden", "true");
  frame.setAttribute("sandbox", "allow-scripts allow-forms");
  frame.addEventListener("load", () => {
    const status = link.querySelector(".preview-status");
    if (status) status.remove();
  }, { once: true });
  frame.addEventListener("error", () => {
    const status = link.querySelector(".preview-status");
    if (status) status.textContent = "Preview could not be loaded";
  }, { once: true });
  link.querySelector(".preview-window").append(frame);
  link.dataset.loaded = "true";
}

function observePreviews() {
  if (previewObserver) previewObserver.disconnect();
  if ("IntersectionObserver" in window) {
    previewObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          loadCardPreview(entry.target);
          previewObserver.unobserve(entry.target);
        }
      }
    }, { rootMargin: "260px 0px" });
    grid.querySelectorAll(".card-preview").forEach(link => previewObserver.observe(link));
  } else {
    grid.querySelectorAll(".card-preview").forEach(link => {
      if (link.getBoundingClientRect().top < innerHeight + 250) loadCardPreview(link);
    });
  }
}

function render() {
  const query = searchInput.value.trim();
  const filter = activeFilter.toLowerCase();
  const shown = activities
    .map(item => ({ ...item, rank: score(item, query) }))
    .filter(item => (activeFilter === "All" || item.category.toLowerCase() === filter || item.type.toLowerCase() === filter) && (!query || item.rank))
    .sort((a, b) => sortSelect.value === "az" ? a.title.localeCompare(b.title) :
      sortSelect.value === "za" ? b.title.localeCompare(a.title) :
      b.rank - a.rank || a.title.localeCompare(b.title));

  grid.replaceChildren();
  shown.forEach((item, index) => {
    try {
      const built = buildActivityCard(item, index);
      grid.append(built.card);
    } catch (error) {
      console.error("Could not render activity:", item.title, error);
    }
  });
  emptyState.hidden = grid.children.length > 0;
  resultCount.textContent = grid.children.length + " / " + activities.length + " activities";
  observePreviews();
}


function csharpAssetUrl(path, raw = false) {
  // Use GitHub's file endpoints for archived C# files. This avoids GitHub
  // Pages/Jekyll path handling issues with spaces and the "#" in "C#".
  const encoded = String(path).split("/").map(segment => {
    try { return encodeURIComponent(decodeURIComponent(segment)); }
    catch { return encodeURIComponent(segment); }
  }).join("/");
  const host = raw ? "https://raw.githubusercontent.com" : "https://github.com";
  const suffix = raw ? "main/" : "blob/main/";
  return host + "/Muneeb-PT/freecodecamp.org/" + suffix + encoded;
}

function renderCsharp() {
  const root = document.querySelector("#csharpGroups");
  if (!root) return;
  const query = norm(searchInput.value);
  const filtered = csharpProjects.filter(item => !query ||
    norm([item.title, item.track, item.kind, item.summary, ...(item.sources || [])].join(" ")).includes(query));
  root.replaceChildren();
  document.querySelector("#csharpCount").textContent = csharpProjects.length;

  const groups = [...new Set(filtered.map(item => item.track))];
  if (!filtered.length) {
    root.append(make("p", "empty-state", "No C# activities match this search."));
    return;
  }
  groups.forEach(track => {
    const group = make("section", "csharp-group");
    group.append(make("div", "csharp-group-heading", track));
    const cards = make("div", "csharp-grid");
    filtered.filter(item => item.track === track).forEach((item, index) => {
      const card = make("article", "csharp-card");
      const top = make("div", "csharp-card-top");
      top.append(make("span", "tag", item.kind), make("span", "card-number", String(index + 1).padStart(2, "0")));
      card.append(top, make("h3", "", item.title), make("p", "csharp-description", item.summary));
      if (item.screenshot) {
        const shot = make("a", "csharp-output");
        shot.href = csharpAssetUrl(item.screenshot, true);
        shot.target = "_blank";
        shot.rel = "noopener noreferrer";
        const img = make("img");
        img.src = csharpAssetUrl(item.screenshot);
        img.alt = "Recorded console output for " + item.title;
        img.loading = "lazy";
        shot.append(img, make("span", "", "View output ↗"));
        card.append(shot);
      } else {
        card.append(make("p", "csharp-no-output", "No output screenshot archived yet."));
      }
      const links = make("div", "csharp-links");
      (item.sources || []).forEach((source, sourceIndex) => {
        const link = make("a", "csharp-file-link", item.sources.length > 1 ? (source.endsWith("Billing.cs") ? "Billing.cs ↗" : "Program.cs ↗") : "View C# source ↗");
        link.href = csharpAssetUrl(source);
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        links.append(link);
      });
      if (item.guide) {
        const guide = make("a", "csharp-file-link secondary", "Exercise instructions ↗");
        guide.href = csharpAssetUrl(item.guide);
        guide.target = "_blank";
        guide.rel = "noopener noreferrer";
        links.append(guide);
      }
      card.append(links);
      cards.append(card);
    });
    group.append(cards);
    root.append(group);
  });
}

function renderNotes() {
  learningGrid.replaceChildren();
  learningGrid.setAttribute("aria-busy", "false");
  notes.forEach((note, index) => {
    const card = make("article", "learning-card");
    const top = make("div", "note-top");
    top.append(make("span", "tag", note.area), make("span", "card-number", "NOTE " + String(index + 1).padStart(2, "0")));
    card.append(top, make("h3", "", note.topic), make("p", "", note.summary));
    const details = document.createElement("details");
    details.append(make("summary", "", "Try it / see an example"), make("p", "", note.try));
    const pre = document.createElement("pre");
    pre.append(make("code", "", note.example));
    details.append(pre);
    card.append(details);
    learningGrid.append(card);
  });
}

async function getText(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error("Could not load " + path + " (" + response.status + ").");
  return response.text();
}

function view(which) {
  document.querySelectorAll(".dialog-tab").forEach(button => {
    const active = button.dataset.view === which;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  document.querySelector("#previewPanel").hidden = which !== "preview";
  document.querySelector("#codePanel").hidden = which !== "code";
}

async function openWork(path, which) {
  const item = activities.find(activity => activity.path === path);
  if (!item) return;
  const safePath = safeActivityPath(path);
  document.querySelector("#dialogTitle").textContent = item.title;
  document.querySelector("#dialogMeta").textContent = item.category + " / " + item.type;
  document.querySelector("#dialogPath").textContent = path;
  document.querySelector("#openOriginal").href = safePath;
  const workFrame = document.querySelector("#workFrame");
  // Treat every archived exercise as untrusted content, even though it is hosted
  // on the same origin as the dashboard.
  workFrame.setAttribute("sandbox", "allow-scripts allow-forms");
  workFrame.src = which === "preview" ? safePath : "about:blank";
  view(which);
  if (!dialog.open) dialog.showModal();

  if (which !== "code") return;
  const output = document.querySelector("#codeOutput");
  const tabs = document.querySelector("#codeTabs");
  output.textContent = "Loading source…";
  tabs.replaceChildren();
  const folder = path.slice(0, path.lastIndexOf("/"));
  const candidates = [path, folder + "/styles.css", folder + "/style.css"];
  const loaded = [];
  try {
    loaded.push({ path, source: await getText(safePath) });
  } catch (error) {
    output.textContent = "The activity source could not be loaded. " + error.message;
    console.error(error);
    return;
  }
  for (const candidate of candidates.slice(1)) {
    try {
      loaded.push({ path: candidate, source: await getText(safeActivityPath(candidate)) });
    } catch (error) {
      if (!(error.message.includes("(404)"))) console.warn("Optional stylesheet unavailable:", error.message);
    }
  }
  const show = index => {
    currentCode = loaded[index].source;
    output.textContent = currentCode;
    tabs.querySelectorAll("button").forEach((button, position) => button.classList.toggle("active", position === index));
  };
  loaded.forEach((file, index) => {
    const button = make("button", "code-tab", file.path.endsWith(".css") ? "CSS" : "HTML");
    button.type = "button";
    if (index === 0) button.classList.add("active");
    button.addEventListener("click", () => show(index));
    tabs.append(button);
  });
  show(0);
}

grid.addEventListener("click", event => {
  const button = event.target.closest("[data-action='code']");
  if (button) openWork(button.dataset.path, "code").catch(error => {
    document.querySelector("#codeOutput").textContent = "Could not open source: " + error.message;
    console.error(error);
  });
});

grid.addEventListener("pointerover", event => {
  const link = event.target.closest(".card-preview");
  if (link) loadCardPreview(link);
});
grid.addEventListener("focusin", event => {
  const link = event.target.closest(".card-preview");
  if (link) loadCardPreview(link);
});

document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
  render();
}));

document.querySelectorAll("[data-query]").forEach(button => button.addEventListener("click", () => {
  searchInput.value = button.dataset.query;
  activeFilter = "All";
  document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item.dataset.filter === "All"));
  render();
  document.querySelector("#activity-library").scrollIntoView({ behavior: "smooth" });
}));

searchInput.addEventListener("input", () => { render(); renderCsharp(); });
sortSelect.addEventListener("change", render);
document.querySelectorAll(".dialog-tab").forEach(button => button.addEventListener("click", () => view(button.dataset.view)));
document.querySelector("#closeDialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => { document.querySelector("#workFrame").src = "about:blank"; });

document.querySelector("#copyCode").addEventListener("click", async () => {
  const button = document.querySelector("#copyCode");
  try {
    await navigator.clipboard.writeText(currentCode);
    button.textContent = "Copied";
  } catch (error) {
    button.textContent = "Copy unavailable";
    console.warn("Clipboard access was not granted:", error);
  }
  window.setTimeout(() => { button.textContent = "Copy code"; }, 1300);
});

function setTheme(isDark) {
  document.body.classList.toggle("dark", isDark);
  try { localStorage.setItem("archive-theme", isDark ? "dark" : "light"); }
  catch (error) { console.warn("Theme preference could not be saved:", error); }
}
try {
  setTheme(localStorage.getItem("archive-theme") === "dark");
} catch (error) {
  console.warn("Theme preference could not be read:", error);
}
document.querySelector("#themeToggle").addEventListener("click", () => setTheme(!document.body.classList.contains("dark")));

const menuToggle = document.querySelector("#menuToggle");
const sideNav = document.querySelector("#sideNav");
menuToggle.addEventListener("click", () => {
  const open = sideNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
sideNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  sideNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

async function init() {
  try {
    const [activityResponse, notesResponse, csharpResponse] = await Promise.all([
      fetch("data/activities.json"),
      fetch("data/learning-notes.json"),
      fetch("data/csharp-projects.json")
    ]);
    if (!activityResponse.ok || !notesResponse.ok || !csharpResponse.ok) throw new Error("Archive data could not be loaded. Check the JSON files and local server.");
    activities = await activityResponse.json();
    notes = await notesResponse.json();
    csharpProjects = await csharpResponse.json();
    document.querySelector("#htmlCount").textContent = activities.filter(item => item.category === "HTML5").length;
    document.querySelector("#cssCount").textContent = activities.filter(item => item.category === "CSS3").length;
    document.querySelector("#projectCount").textContent = activities.filter(item => item.category === "Certification Projects").length;
    document.querySelector("#totalCount").textContent = activities.length;
    render();
    renderNotes();
    renderCsharp();
  } catch (error) {
    grid.replaceChildren(make("p", "loading-state", "The archive could not load its data. Run it through a local web server, then refresh."));
    learningGrid.replaceChildren(make("p", "loading-state", "Learning notes are unavailable. Check the data file and refresh."));
    learningGrid.setAttribute("aria-busy", "false");
    const csharpRoot = document.querySelector("#csharpGroups");
    if (csharpRoot) csharpRoot.replaceChildren(make("p", "loading-state", "C# activities could not be loaded. Check data/csharp-projects.json."));
    resultCount.textContent = "Catalogue unavailable";
    console.error("Archive initialisation failed:", error);
  }
}

// Startup is intentionally fire-and-forget; init handles its own errors.
void init();
