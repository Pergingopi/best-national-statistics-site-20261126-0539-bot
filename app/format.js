// NusaStat — format.js
// Text helpers shared by the chart builders and the page renderers:
// HTML escaping for anything interpolated into markup, and Indonesian
// number formatting (thousands with ".", decimals with ",").

export function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function fmtNum(value, decimals = 2) {
  const fixed = Number(value).toFixed(decimals);
  const [whole, frac] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decimals === 0 ? grouped : grouped + "," + frac;
}
