/* global d3 */
// Shared helpers: SVG setup, colours, tooltip, axes, law markers.

export const GROUPS = [
  { key: "open", label: "Open", colour: "--series-1" },
  { key: "minimum-stay", label: "Minimum stay", colour: "--series-2" },
  { key: "licence", label: "Licence required", colour: "--series-3" },
];
// redundant encoding (Ch 3, Ch 6-3): each rule group also has its own shape, equal in area to a circle of radius r
const SHAPES = { open: d3.symbolCircle, "minimum-stay": d3.symbolSquare, licence: d3.symbolTriangle };
export const groupShape = (key, r) => d3.symbol(SHAPES[key], Math.PI * r * r)();
export const groupColour = key => `var(${GROUPS.find(g => g.key === key).colour})`;

// canvas can't read var(), so resolve tokens to hex when drawing
export const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export const parseMonth = d3.timeParse("%Y-%m");
export const fmtMonth = d3.timeFormat("%b %Y");
export const fmtInt = d3.format(",");

export const LAWS = [
  { date: parseMonth("2022-01"), label: "Law passed" },
  { date: parseMonth("2023-09"), label: "Enforced" },
];

export function svg(el, h, w = 1200) {
  return d3.select(el).append("svg").attr("viewBox", `0 0 ${w} ${h}`).attr("class", "chart");
}

export function axes(g, x, y, { xTicks, yTicks, xFormat, yFormat = d => `${d}%`, xLabel, yLabel }) {
  const [x0, x1] = x.range(), [y0, y1] = y.range();
  g.append("g").attr("class", "grid").attr("transform", `translate(${x0},0)`)
    .call(d3.axisLeft(y).ticks(yTicks).tickSize(x0 - x1).tickFormat(""));
  g.append("g").attr("class", "axis").attr("transform", `translate(0,${y0})`)
    .call(d3.axisBottom(x).ticks(xTicks).tickFormat(xFormat).tickSizeOuter(0));
  g.append("g").attr("class", "axis y").attr("transform", `translate(${x0},0)`)
    .call(d3.axisLeft(y).ticks(yTicks).tickFormat(yFormat).tickSize(0).tickPadding(10));
  if (xLabel) g.append("text").attr("class", "axis-title").attr("x", (x0 + x1) / 2).attr("y", y0 + 52).attr("text-anchor", "middle").text(xLabel);
  // horizontal, above the axis, so it reads without tilting your head (Ch 8.1)
  if (yLabel) g.append("text").attr("class", "axis-title").attr("x", x0 - 50).attr("y", y1 - 34).text(yLabel);
}

export function lawMarkers(g, x, y) {
  const [y0, y1] = y.range();
  const m = g.append("g").selectAll("g").data(LAWS).join("g").attr("transform", d => `translate(${x(d.date)},0)`);
  m.append("line").attr("class", "law").attr("y1", y0).attr("y2", y1);
  m.append("text").attr("class", "annotation").attr("y", y1 - 8).attr("text-anchor", "middle").text(d => d.label);
}

// rounded data-end, square at the baseline
export function bar(x, y, w, h, r = 4) {
  const k = Math.min(r, h, w / 2);
  return `M${x},${y + h}V${y + k}Q${x},${y} ${x + k},${y}H${x + w - k}Q${x + w},${y} ${x + w},${y + k}V${y + h}Z`;
}

const tip = d3.select("body").append("div").attr("class", "tooltip").attr("role", "status");
export function showTip(event, html) {
  tip.html(html).classed("on", true)
    .style("left", `${Math.min(event.clientX + 16, innerWidth - 280)}px`)
    .style("top", `${Math.min(event.clientY + 16, innerHeight - 140)}px`);
}
export const hideTip = () => tip.classed("on", false);

// run fn every time the element scrolls into view (replays the animation)
export function onEnter(el, fn, onLeave = () => {}) {
  new IntersectionObserver(([e]) => (e.isIntersecting ? fn() : onLeave()), { threshold: 0.55 }).observe(el);
}

// Inside Airbnb's geojson uses the opposite ring order to d3, which would fill the whole globe
export function rewind(geo) {
  const flip = poly => poly.map(ring => ring.slice().reverse());
  for (const f of geo.features) {
    if (d3.geoArea(f) > 2 * Math.PI) {
      const g = f.geometry;
      g.coordinates = g.type === "Polygon" ? flip(g.coordinates) : g.coordinates.map(flip);
    }
  }
  return geo;
}

// Greedy label placement, highest priority first: try right, left, below, above; null if every spot collides.
// Circles count as obstacles so labels never sit on another mark.
export function placeLabels(items, { charW = 10.5, h = 21, pad = 5, obstacles = [] } = {}) {
  const boxes = [...obstacles, ...items.map(d => ({ x0: d.x - d.r, x1: d.x + d.r, y0: d.y - d.r, y1: d.y + d.r }))];
  const free = b => !boxes.some(o => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0);
  for (const d of items) {
    const w = d.text.length * charW;
    d.label = null;
    for (const o of [
      { x: d.x + d.r + pad, y: d.y + h * 0.35, anchor: "start" },
      { x: d.x - d.r - pad, y: d.y + h * 0.35, anchor: "end" },
      { x: d.x, y: d.y + d.r + h, anchor: "middle" },
      { x: d.x, y: d.y - d.r - pad, anchor: "middle" },
      { x: d.x + d.r * 0.7, y: d.y - d.r - pad, anchor: "start" },
    ]) {
      const x0 = o.anchor === "start" ? o.x : o.anchor === "end" ? o.x - w : o.x - w / 2;
      const b = { x0, x1: x0 + w, y0: o.y - h * 0.8, y1: o.y + h * 0.2 };
      if (free(b)) { boxes.push(b); d.label = o; break; }
    }
  }
  return items;
}
