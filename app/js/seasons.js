/* global d3 */
// Chart 14: when is each city busiest? Radial time (Ch 9): a Nightingale rose per city, one wedge per month (January at the
// top, clockwise), wedge area = reviews that month vs the city's monthly average (2023-2025). Small multiples (Ch 10).
import { svg, showTip, hideTip, onEnter } from "./common.js";

const GROUPS = [
  ["North of the equator", ["London", "Paris", "Amsterdam", "Barcelona", "Rome", "Lisbon", "Istanbul", "New York", "Tokyo", "Mexico City", "Hong Kong"]],
  ["Near the equator", ["Bangkok", "Singapore"]],
  ["South of the equator", ["Rio", "Cape Town", "Sydney"]],
];
const MONTHS = d3.range(12).map(m => d3.timeFormat("%b")(new Date(2020, m, 1)));
// colour = calendar season, so the hemisphere flip pops out: Jun–Aug orange, Dec–Feb blue, other months grey
const season = m => ([5, 6, 7].includes(m) ? "var(--series-2)" : [11, 0, 1].includes(m) ? "var(--series-1)" : "var(--neutral)");

export function seasons(el, data) {
  const W = 1200, H = 430;
  const s = svg(el, H, W);
  const R = 52, CELL = 132;
  const max = d3.max(Object.values(data).flat());
  const r = d3.scaleSqrt([0, max], [0, R]); // area, not radius, follows the value (Nightingale)
  const arc = d3.arc().innerRadius(0).padAngle(0.02);
  const wedges = [];
  // layout: the 11 northern cities in two rows on the left; equator (top) and southern (bottom) cities on the right
  const XR = 830;
  const place = [
    ...GROUPS[0][1].map((c, i) => ({ c, x: 80 + (i % 6) * CELL, y: 110 + Math.floor(i / 6) * 160 })),
    ...GROUPS[1][1].map((c, i) => ({ c, x: XR + (i + 0.5) * CELL, y: 110 })),
    ...GROUPS[2][1].map((c, i) => ({ c, x: XR + i * CELL, y: 300 })),
  ];
  s.append("text").attr("class", "legend-title").attr("x", 30).attr("y", 30).text(GROUPS[0][0]);
  s.append("text").attr("class", "legend-title").attr("x", XR - 50).attr("y", 30).text(GROUPS[1][0]);
  s.append("text").attr("class", "legend-title").attr("x", XR - 50).attr("y", 226).text(GROUPS[2][0]);

  const g = s.append("g").selectAll("g").data(place).join("g").attr("transform", p => `translate(${p.x},${p.y})`);
  g.append("circle").attr("class", "reference").attr("r", r(1)).style("stroke-dasharray", "3 3"); // average month
  const w = g.selectAll("path").data(p => data[p.c].map((v, m) => ({ v, m, c: p.c }))).join("path")
    .style("fill", d => season(d.m))
    .on("mousemove", (e, d) => showTip(e, `<b>${d.c}</b>, ${MONTHS[d.m]}<br>${Math.round(d.v * 100)}% of an average month's reviews`))
    .on("mouseleave", hideTip);
  wedges.push(w);
  g.append("text").attr("class", "label").attr("y", R + 26).attr("text-anchor", "middle").text(p => p.c);

  const lg = s.append("g").attr("transform", "translate(30,420)");
  [["var(--series-2)", "Jun–Aug"], ["var(--series-1)", "Dec–Feb"], ["var(--neutral)", "other months"]].forEach(([fill, text], i) => {
    lg.append("rect").attr("x", i * 130).attr("y", -14).attr("width", 16).attr("height", 16).attr("rx", 3).style("fill", fill);
    lg.append("text").attr("x", i * 130 + 24).attr("class", "note").text(text);
  });
  lg.append("text").attr("class", "note").attr("x", 420).text("January at the top, clockwise · dashed ring = an average month");

  onEnter(el, () => {
    w.interrupt().attr("d", d => arc.outerRadius(0).startAngle(d.m * Math.PI / 6).endAngle((d.m + 1) * Math.PI / 6)())
      .transition().delay(d => 200 + d.m * 60).duration(500)
      .attrTween("d", d => { const i = d3.interpolate(0, r(d.v)); return t => arc.outerRadius(i(t)).startAngle(d.m * Math.PI / 6).endAngle((d.m + 1) * Math.PI / 6)(); });
  });
}
