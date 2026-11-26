// NusaStat — sections.js
// Shared page furniture: the headline KPI strip, the card that wraps a
// chart, and the "Sumber: ..." line that sits under every figure so no
// number on the site ever stands without its source.

import { HEADLINES } from "./data.js";
import { esc } from "./format.js";

export function headlineStrip() {
  const cards = HEADLINES.map(
    (h) =>
      `<a class="kpi" href="${h.href}"><span class="kpi-value">${esc(h.value)}</span>` +
      `<span class="kpi-label">${esc(h.label)}</span><span class="kpi-note">${esc(h.note)}</span></a>`,
  ).join("");
  return `<section class="kpis" aria-label="Angka utama">${cards}</section>`;
}

export function figureCard(title, body, note) {
  return (
    `<article class="card chart-card"><h3>${esc(title)}</h3>${body}` +
    (note ? `<p class="card-note">${esc(note)}</p>` : "") +
    `</article>`
  );
}

export function cite(source) {
  return `<p class="source">Sumber: ${esc(source)}</p>`;
}
