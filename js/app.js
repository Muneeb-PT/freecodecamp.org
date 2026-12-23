const grid = document.querySelector("#activityGrid");
const searchInput = document.querySelector("#searchInput");
const emptyState = document.querySelector("#emptyState");
const resultCount = document.querySelector("#resultCount");
const sortSelect = document.querySelector("#sortSelect");
let activities = [];
let activeFilter = "All";

const counts = (items) => {
  const html = items.filter(x => x.category === "HTML5").length;
  const css = items.filter(x => x.category === "CSS3").length;
  const projects = items.filter(x => x.category === "Certification Projects").length;
  document.querySelector("#htmlCount").textContent = html;
  document.querySelector("#cssCount").textContent = css;
  document.querySelector("#projectCount").textContent = projects;
  document.querySelector("#totalCount").textContent = items.length;
};

function render() {
  const term = searchInput.value.trim().toLowerCase();
  let shown = activities.filter(item => {
    const matchesFilter = activeFilter === "All" || item.category === activeFilter || item.type === activeFilter;
    const matchesSearch = [item.title, item.category, item.type].join(" ").toLowerCase().includes(term);
    return matchesFilter && matchesSearch;
  });
  shown.sort((a,b) => a.title.localeCompare(b.title));
  if (sortSelect.value === "za") shown.reverse();

  grid.innerHTML = shown.map((item,index) => {
    const safeTitle = item.title.replace(/</g,"&lt;").replace(/>/g,"&gt;");
    const label = item.category === "Certification Projects" ? "Project" : item.type;
    return `<article class="activity-card">
      <div class="card-top"><span class="tag">${label}</span><span class="card-number">${String(index+1).padStart(2,"0")}</span></div>
      <h3>${safeTitle}</h3>
      <div class="card-bottom"><span>${item.category}</span><a class="open-link" href="${encodeURI(item.path)}" target="_blank" rel="noreferrer">Open files ↗</a></div>
    </article>`;
  }).join("");
  emptyState.hidden = shown.length !== 0;
  resultCount.textContent = `${shown.length} of ${activities.length} activities`;
}

async function init() {
  try {
    const response = await fetch("data/activities.json");
    if (!response.ok) throw new Error(`Catalogue request failed: ${response.status}`);
    activities = await response.json();
    counts(activities);
    render();
  } catch (error) {
    grid.innerHTML = '<p class="loading-state">The activity catalogue could not be loaded. Run the site through a local server (not by opening the HTML file directly), then refresh.</p>';
    console.error(error);
  }
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
    render();
  });
});
searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);
document.querySelector("#themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("archive-theme", document.body.classList.contains("dark") ? "dark" : "light");
});
if (localStorage.getItem("archive-theme") === "dark") document.body.classList.add("dark");
const menuToggle = document.querySelector("#menuToggle");
const sideNav = document.querySelector("#sideNav");
menuToggle.addEventListener("click", () => {
  const isOpen = sideNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
sideNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  sideNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded","false");
}));
document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault(); searchInput.focus();
  }
});
init();