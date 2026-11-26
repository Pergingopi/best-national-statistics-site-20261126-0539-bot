// NusaStat — charts.js
// Hand-rolled SVG charts with no dependencies. Each function takes plain
// data and returns an SVG string, so the site renders its graphics without
// fetching any chart library — the first load stays a handful of kilobytes.

import { esc, fmtNum } from "./format.js";

// Pick human-friendly axis steps (1, 2, 2.5, 5 or 10 times a power of
// ten) that span the whole data range, so no point or bar can ever leave
// the plot area.
function axisTicks(low, high, wanted = 4) {
  const span = high - low || 1;
  const rawStep = span / wanted;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rawStep) ||
    10 * magnitude;
  const first = Math.floor(low / step) * step;
  const ticks = [];
  for (let v = first; v <= high + step * 0.001; v += step) ticks.push(v);
  while (ticks[ticks.length - 1] < high) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

// Line chart with a soft fill under the line, a dot and a value label on
// every point, and a light grid. `labels` are the x-axis captions.
export function lineChart({ labels, values, unit, color = "#0e6b5c", height = 260 }) {
  const width = 640;
  const padL = 56, padR = 18, padT = 18, padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const floor = Math.min(0, min - (max - min) * 0.15);
  const ticks = axisTicks(floor, max);
  const topValue = Math.max(...ticks);
  const bottom = Math.min(...ticks, floor);
  const xAt = (i) => padL + (i / (values.length - 1)) * innerW;
  const yAt = (v) => padT + (1 - (v - bottom) / (topValue - bottom)) * innerH;
  const line = values.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(" ");
  const fill = `${padL},${yAt(bottom)} ${line} ${xAt(values.length - 1).toFixed(1)},${yAt(bottom)}`;
  const grid = ticks
    .map(
      (t) =>
        `<line x1="${padL}" y1="${yAt(t)}" x2="${width - padR}" y2="${yAt(t)}" stroke="#e3e8e6" stroke-width="1"/>` +
        `<text x="${padL - 8}" y="${yAt(t) + 4}" text-anchor="end" font-size="11" fill="#5b6b66">${fmtNum(t, topValue < 10 ? 2 : 0)}</text>`,
    )
    .join("");
  const dots = values
    .map((v, i) => {
      // End labels point inward so they never collide with the axis labels.
      const anchor = i === 0 ? "start" : i === values.length - 1 ? "end" : "middle";
      const lx = i === 0 ? xAt(i) + 4 : i === values.length - 1 ? xAt(i) - 4 : xAt(i);
      return (
        `<circle cx="${xAt(i)}" cy="${yAt(v)}" r="4.5" fill="${color}" stroke="#fff" stroke-width="2">` +
        `<title>${esc(labels[i])}: ${fmtNum(v)} ${esc(unit)}</title></circle>` +
        `<text x="${lx}" y="${yAt(v) - 10}" text-anchor="${anchor}" font-size="11.5" font-weight="600" fill="#1d2b27">${fmtNum(v)}</text>`
      );
    })
    .join("");
  const axis = labels
    .map((l, i) => {
      const anchor = i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle";
      return `<text x="${xAt(i)}" y="${height - 10}" text-anchor="${anchor}" font-size="11.5" fill="#5b6b66">${esc(l)}</text>`;
    })
    .join("");
  return (
    `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik garis ${esc(unit)}" preserveAspectRatio="xMidYMid meet">` +
    grid +
    `<polygon points="${fill}" fill="${color}" opacity="0.10"/>` +
    `<polyline points="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` +
    dots + axis + `</svg>`
  );
}

// Vertical bar chart with the value printed above each bar.
export function barChart({ labels, values, unit, color = "#c98a1b", height = 260 }) {
  const width = 640;
  const padL = 56, padR = 18, padT = 26, padB = 34;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const max = Math.max(...values);
  const ticks = axisTicks(0, max);
  const topValue = Math.max(...ticks);
  const slot = innerW / values.length;
  const barW = Math.min(56, slot * 0.58);
  const grid = ticks
    .map((t) => {
      const gy = padT + (1 - t / topValue) * innerH;
      return (
        `<line x1="${padL}" y1="${gy}" x2="${width - padR}" y2="${gy}" stroke="#e3e8e6" stroke-width="1"/>` +
        `<text x="${padL - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#5b6b66">${fmtNum(t, topValue < 10 ? 1 : 0)}</text>`
      );
    })
    .join("");
  const bars = values
    .map((v, i) => {
      const h = (v / topValue) * innerH;
      const bx = padL + i * slot + (slot - barW) / 2;
      const by = padT + innerH - h;
      return (
        `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${color}">` +
        `<title>${esc(labels[i])}: ${fmtNum(v)} ${esc(unit)}</title></rect>` +
        `<text x="${(bx + barW / 2).toFixed(1)}" y="${(by - 7).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#1d2b27">${fmtNum(v)}</text>` +
        `<text x="${(bx + barW / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle" font-size="11.5" fill="#5b6b66">${esc(labels[i])}</text>`
      );
    })
    .join("");
  return (
    `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik batang ${esc(unit)}" preserveAspectRatio="xMidYMid meet">` +
    grid + bars + `</svg>`
  );
}

// Horizontal bars for ranked categories (sectors, generations, islands).
export function hbarChart({ rows, unit, color = "#0e6b5c", height = 240 }) {
  const width = 640;
  const padL = 8, padR = 84, padT = 8;
  const rowH = Math.max(30, (height - padT - 8) / rows.length);
  const max = Math.max(...rows.map((r) => r.value));
  const trackW = width - padL - padR;
  const bars = rows
    .map((row, i) => {
      const y = padT + i * rowH;
      const w = (row.value / max) * trackW;
      return (
        `<text x="${padL}" y="${y + 14}" font-size="12.5" fill="#1d2b27">${esc(row.name)}</text>` +
        `<rect x="${padL}" y="${y + 20}" width="${trackW}" height="10" rx="5" fill="#eef2f0"/>` +
        `<rect x="${padL}" y="${y + 20}" width="${w.toFixed(1)}" height="10" rx="5" fill="${color}">` +
        `<title>${esc(row.name)}: ${fmtNum(row.value)} ${esc(unit)}</title></rect>` +
        `<text x="${padL + trackW + 8}" y="${y + 29}" font-size="12" font-weight="600" fill="#1d2b27">${fmtNum(row.value)}</text>`
      );
    })
    .join("");
  return (
    `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Grafik batang horizontal ${esc(unit)}" preserveAspectRatio="xMidYMid meet">` +
    bars + `</svg>`
  );
}

// Donut chart for shares (island distribution). Each slice is a stroked
// circle arc; the centre carries the headline total.
export function donutChart({ rows, center, colors = ["#0e6b5c", "#c98a1b", "#3d7ea6", "#7a5ea8", "#b5543f", "#5a8a3c"] }) {
  const size = 260;
  const cx = size / 2, cy = size / 2, r = 88;
  const circ = 2 * Math.PI * r;
  const total = rows.reduce((s, row) => s + row.value, 0);
  let offset = 0;
  const arcs = rows
    .map((row, i) => {
      const frac = row.value / total;
      const arc =
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="34" ` +
        `stroke-dasharray="${(frac * circ).toFixed(2)} ${(circ - frac * circ).toFixed(2)}" stroke-dashoffset="${(-offset * circ).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})">` +
        `<title>${esc(row.name)}: ${fmtNum(row.value)} juta jiwa (${fmtNum((row.value / total) * 100, 1)}%)</title></circle>`;
      offset += frac;
      return arc;
    })
    .join("");
  const legend = rows
    .map(
      (row, i) =>
        `<li><span class="dot" style="background:${colors[i % colors.length]}"></span>${esc(row.name)} — <strong>${fmtNum(row.value)} jt</strong> (${fmtNum((row.value / total) * 100, 1)}%)</li>`,
    )
    .join("");
  return (
    `<div class="donut-wrap"><svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Diagram donat" class="donut">` +
    arcs +
    `<text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="26" font-weight="700" fill="#1d2b27">${esc(center)}</text>` +
    `<text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="12" fill="#5b6b66">juta jiwa · 2025</text>` +
    `</svg><ul class="legend">${legend}</ul></div>`
  );
}
