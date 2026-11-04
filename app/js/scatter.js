/* global d3 */
// Chart 12: rule strength vs dead listings by city, derived from cities.json. Scatter plot (Ch 5-3): x = share of listings
// needing 30+ nights, y = ghost ratio (100 - active share), colour + shape = rule group. Markers are one size so position
// carries the message; listing counts are in the tooltip. Dashed line = least-squares trend.
import { svg, axes, GROUPS, groupColour, groupShape, placeLabels, showTip, hideTip, onEnter, fmtInt } from "./common.js";

const H = 480, MARK = 8, TEXT = 17;

export function scatter(el, { cities }) {
  const s = svg(el, H);
  const x = d3.scaleLinear([-3, 90], [100, 1150]);
  const y = d3.scaleLinear([0, 80], [H - 80, 56]);
  const ghost = d => 100 - d.active;
  axes(s, x, y, {
    xTicks: 9, yTicks: 4, xFormat: d => `${d}%`,
    xLabel: "Rule strength: listings needing 30+ nights  →", yLabel: "Dead listings (ghost ratio)  ↑",
  });

  // trend behind the markers, from the data itself
  const mx = d3.mean(cities, d => d.min30), my = d3.mean(cities, ghost);
  const slope = d3.sum(cities, d => (d.min30 - mx) * (ghost(d) - my)) / d3.sum(cities, d => (d.min30 - mx) ** 2);
  const fit = v => my + slope * (v - mx);
  s.append("line").attr("x1", x(0)).attr("y1", y(fit(0))).attr("x2", x(85)).attr("y2", y(fit(85)))
    .style("stroke", "var(--text-muted)").style("stroke-width", 1.5).style("stroke-dasharray", "6 5");
  const r = slope * d3.deviation(cities, d => d.min30) / d3.deviation(cities, ghost);
  s.append("text").attr("class", "note").attr("x", x(85)).attr("y", y(fit(85)) - 12).attr("text-anchor", "end")
    .text(`Trend · r = ${r.toFixed(2)}`);

  // labels: right of the marker where possible; the crowded corner has two fixed spots (shortcut: recheck if the data changes)
  const SPOTS = { Lisbon: [4, 19.8], "Mexico City": [-1.5, 16] };
  const nodes = cities.map(d => ({ d, x: x(d.min30), y: y(ghost(d)), r: MARK + 2, text: d.city }));
  const fixed = nodes.filter(n => SPOTS[n.d.city]);
  fixed.forEach(n => { n.label = { x: x(SPOTS[n.d.city][0]), y: y(SPOTS[n.d.city][1]), anchor: "start" }; });
  const boxes = fixed.map(n => ({ x0: n.label.x, x1: n.label.x + n.text.length * 9, y0: n.label.y - 15, y1: n.label.y + 4 }));
  const marks = nodes.map(n => ({ x0: n.x - n.r, x1: n.x + n.r, y0: n.y - n.r, y1: n.y + n.r }));
  const others = placeLabels(nodes.filter(n => !SPOTS[n.d.city]).sort((a, b) => a.x - b.x),
    { obstacles: [...boxes, ...marks], charW: 9, h: 17, pad: 3 });
  const all = [...others, ...fixed];
  console.assert(all.every(n => n.label), "scatter: a city has no label");
  s.append("g").selectAll("text").data(all.filter(n => n.label)).join("text").attr("class", "label halo").style("font-size", `${TEXT}px`)
    .attr("x", n => n.label.x).attr("y", n => n.label.y).attr("text-anchor", n => n.label.anchor).text(n => n.text);

  const at = d => `translate(${x(d.min30)},${y(ghost(d))})`;
  const dot = s.append("g").selectAll("path").data(cities).join("path").attr("class", "city")
    .attr("d", d => groupShape(d.group, MARK)).attr("transform", d => `${at(d)} scale(0)`).style("fill", d => groupColour(d.group))
    .on("mousemove", (e, d) => showTip(e, `<b>${d.city}</b> · ${fmtInt(d.n)} listings<br>${GROUPS.find(g => g.key === d.group).label}<br>` +
      `Needing 30+ nights: ${d.min30}%<br>Dead (dormant + never reviewed): ${Math.round(ghost(d))}%`))
    .on("mouseleave", hideTip);

  // legend: one row above the plot, same as chart 2
  const lg = s.append("g");
  let cx = 0;
  for (const g of GROUPS) {
    lg.append("path").attr("transform", `translate(${cx + 8},-6)`).attr("d", groupShape(g.key, 8)).style("fill", `var(${g.colour})`);
    const t = lg.append("text").attr("x", cx + 24).text(g.label);
    cx += 24 + t.node().getComputedTextLength() + 28;
  }
  lg.attr("transform", `translate(${1150 - cx + 28},24)`);

  onEnter(el, () => {
    dot.interrupt().attr("transform", d => `${at(d)} scale(0)`)
      .transition().delay((d, i) => 100 + i * 40).duration(500).ease(d3.easeCubicOut).attr("transform", d => `${at(d)} scale(1)`);
  });
}
