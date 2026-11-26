// NusaStat — main.js
// Hash router plus the data explorer's controls. No framework, no
// network: every page renders from the local datasets in data.js, and
// the explorer only re-sorts and re-filters rows that are already here.

import { ROUTES, describeSeries } from "./views.js";
import { EXPLORER_SERIES } from "./data.js";
import { fmtNum } from "./format.js";

const app = document.getElementById("app");
const navLinks = [...document.querySelectorAll(".site-nav a")];

// Explorer state: which series is on show, and the table sort direction.
let picked = 0;
let sortAsc = true;

// Render the current hash route, falling back to home for unknown routes.
function render() {
  const path = location.hash.replace(/^#/, "") || "/";
  const view = ROUTES[path] || ROUTES["/"];
  app.innerHTML = view();
  navLinks.forEach((a) => {
    const target = a.getAttribute("href").replace(/^#/, "") || "/";
    const current = target === path;
    a.classList.toggle("active", current);
    if (current) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (path === "/data") bindExplorer();
  window.scrollTo(0, 0);
}

// Fill the explorer table with one series; the value header flips the sort.
function renderSeriesTable(index) {
  picked = index;
  const entry = EXPLORER_SERIES[index];
  const { source, note, rows } = describeSeries(entry.series);
  document.getElementById("series-title").textContent = entry.indicator;
  document.getElementById("series-source").textContent = "Sumber: " + source;
  document.getElementById("series-note").textContent = note;
  const table = document.getElementById("series-table");
  const ordered = [...rows].sort((a, b) =>
    sortAsc ? a.value - b.value : b.value - a.value);
  const arrow = sortAsc ? " ▲" : " ▼";
  table.innerHTML =
    `<thead><tr><th scope="col">Periode</th>` +
    `<th scope="col" id="sort-value" tabindex="0">Nilai (${entry.series.unit})${arrow}</th></tr></thead>` +
    "<tbody>" + ordered.map((r) =>
      `<tr><th scope="row">${r.label}</th><td>${fmtNum(r.value)}</td></tr>`).join("") + "</tbody>";
  const header = document.getElementById("sort-value");
  const flip = () => { sortAsc = !sortAsc; renderSeriesTable(picked); };
  header.addEventListener("click", flip);
  header.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
  });
}

// List every series below the table; picking one opens it above.
function renderSeriesIndex(filter = "") {
  const list = document.getElementById("series-list");
  const needle = filter.trim().toLowerCase();
  const items = EXPLORER_SERIES.map((s, i) => ({ s, i }))
    .filter(({ s }) => !needle || s.indicator.toLowerCase().includes(needle));
  list.innerHTML = items.length
    ? items.map(({ s, i }) =>
      `<li><button type="button" data-index="${i}">${s.indicator} <span>· ${s.series.unit}</span></button></li>`).join("")
    : `<li class="empty">Tidak ada indikator yang cocok dengan “${filter}”.</li>`;
  list.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    const pick = document.getElementById("series-pick");
    pick.value = b.dataset.index;
    renderSeriesTable(Number(b.dataset.index));
  }));
}

function bindExplorer() {
  sortAsc = true;
  renderSeriesTable(0);
  renderSeriesIndex();
  document.getElementById("series-pick").addEventListener("change", (e) => {
    renderSeriesTable(Number(e.target.value));
  });
  document.getElementById("series-search").addEventListener("input", (e) => {
    renderSeriesIndex(e.target.value);
  });
}

window.addEventListener("hashchange", render);
render();
