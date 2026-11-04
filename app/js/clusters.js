/* global d3 */
// Chart 2: bubble scatter; cities move to their scores, then take their k-means colour (staged transition).
import { svg, axes, GROUPS, groupColour, groupShape, placeLabels, showTip, hideTip, onEnter, fmtInt } from "./common.js";

const H = 430;

export function clusters(el, { cities, silhouette }) {
  const s = svg(el, H);
  // axes start a little below 0% so cities at 0% sit beside the axes, not on top of the tick labels
  const x = d3.scaleLinear([-4, 100], [100, 1040]); // wide plot (legend sits in one row above); right margin for labels
  const y = d3.scaleLinear([-8, 100], [H - 80, 60]);
  const r = d3.scaleSqrt([0, d3.max(cities, d => d.n)], [0, 26]);
  axes(s, x, y, {
    xTicks: 5, yTicks: 5, xFormat: d => `${d}%`,
    // axis titles name the rule each direction stands for, so the groups read as law types straight from the chart
    xLabel: "Listings showing a licence number  →  licence cities", yLabel: "Listings requiring 30+ nights  ↑  minimum-stay cities",
  });

  const order = [...cities].sort((a, b) => b.n - a.n); // big bubbles behind small ones
  // gently nudge overlapping bubbles apart (the open cities all sit near 0%, 0%); tooltips keep the exact values
  const pos = order.map(d => ({ d, x: x(d.licence), y: y(d.min30), r: r(d.n) }));
  const sim = d3.forceSimulation(pos).stop()
    .force("x", d3.forceX(p => x(p.d.licence)).strength(0.6)).force("y", d3.forceY(p => y(p.d.min30)).strength(0.6))
    .force("collide", d3.forceCollide(p => p.r + 1));
  for (let i = 0; i < 200; i++) {
    sim.tick();
    for (const p of pos) { p.x = Math.max(x(-4) + p.r, p.x); p.y = Math.min(y(-8) - p.r, p.y); } // stay inside the padded plot
  }
  const at = new Map(pos.map(p => [p.d.city, p]));
  const start = d3.scalePoint(order.map(d => d.city), [130, 1100]).padding(0.5);
  const node = s.append("g").selectAll("g").data(order).join("g").attr("class", "node")
    .on("mousemove", (e, d) => showTip(e, `<b>${d.city}</b> · ${fmtInt(d.n)} listings<br>Licence shown: ${d.licence}%<br>30+ nights: ${d.min30}%` +
      `<br>From hosts with 10+ listings: ${d.host10}%<br>Reviewed in last year: ${d.active}%<br>Group: ${GROUPS.find(g => g.key === d.group).label}`))
    .on("mouseleave", hideTip);
  const dot = node.append("path").attr("class", "bubble").attr("d", d => groupShape(d.group, r(d.n)));
  // Labels with no free spot join the nearest same-group label (e.g. the open-city pile), then all labels are placed
  // once more so the longer merged text is checked for room. A label that still has no spot stays at its own mark.
  const circle = p => ({ x0: p.x - p.r, x1: p.x + p.r, y0: p.y - p.r, y1: p.y + p.r });
  const offLimits = [{ x0: 0, x1: x(-4) - 6, y0: 0, y1: H }, { x0: 0, x1: 1200, y0: y(-8), y1: H }, { x0: 560, x1: 1200, y0: 0, y1: 56 }, { x0: 1180, x1: 1400, y0: 0, y1: H }]; // ticks, legend, right edge
  let items = placeLabels(pos.map(p => ({ ...p, text: p.d.city })), { obstacles: offLimits });
  const merged = [];
  for (const it of items.filter(it => !it.label)) {
    const near = o => Math.hypot(o.x - it.x, o.y - it.y);
    const host = d3.least(items.filter(o => o.label && o.d.group === it.d.group && near(o) < 120), near);
    if (host) { host.text += `, ${it.text}`; merged.push(it); }
  }
  items = placeLabels(items.filter(it => !merged.includes(it)), { obstacles: [...offLimits, ...merged.map(circle)] });
  // last resort: join whichever label is right beside it (Hong Kong sits on Bangkok), else keep it at its mark
  for (const it of items.filter(it => !it.label)) {
    const fits = o => o.label.anchor !== "start" || o.label.x + (o.text.length + it.text.length + 2) * 10.5 < 1190;
    const host = d3.least(items.filter(o => o.label && Math.hypot(o.x - it.x, o.y - it.y) < 60 && fits(o)), o => Math.hypot(o.x - it.x, o.y - it.y));
    const right = it.x + it.r + 5 + it.text.length * 10.5 < 1190;
    if (host) { host.text += `, ${it.text}`; it.hidden = true; }
    else it.label = right ? { x: it.x + it.r + 5, y: it.y + 7, anchor: "start" } : { x: it.x - it.r - 5, y: it.y + 7, anchor: "end" };
  }
  const labels = s.append("g").selectAll("text").data(items.filter(it => it.label && !it.hidden)).join("text").attr("class", "label halo")
    .attr("x", it => it.label.x).attr("y", it => it.label.y).attr("text-anchor", it => it.label.anchor).text(it => it.text);

  // legend: one row above the plot, so the plot gets the full width; laid out by measured text width
  const lg = s.append("g");
  let cx = 0;
  for (const g of GROUPS) {
    lg.append("path").attr("transform", `translate(${cx + 8},-6)`).attr("d", groupShape(g.key, 8)).style("fill", `var(${g.colour})`);
    const text = lg.append("text").attr("x", cx + 24).text(`${g.label} (${cities.filter(c => c.group === g.key).length})`);
    cx += 24 + text.node().getComputedTextLength() + 28;
  }
  lg.attr("transform", `translate(${1150 - cx + 28},24)`);
  s.append("text").attr("class", "note").attr("x", 1150).attr("y", 50).attr("text-anchor", "end").text("Marker area = listings, any shape · overlaps nudged slightly");

  onEnter(el, () => {
    // stage 0: unsorted row, all grey
    node.interrupt().attr("transform", d => `translate(${start(d.city)},${y(4)})`);
    dot.interrupt().style("fill", "var(--neutral)");
    labels.interrupt().style("opacity", 0);
    // stage 1: move to their scores
    node.transition().delay((d, i) => 300 + i * 50).duration(1100).ease(d3.easeCubicInOut)
      .attr("transform", d => `translate(${at.get(d.city).x},${at.get(d.city).y})`);
    // stage 2: names; stage 3: colour by cluster
    labels.transition().delay(1900).duration(400).style("opacity", 1);
    dot.transition().delay(2600).duration(600).style("fill", d => groupColour(d.group));
  });
}
