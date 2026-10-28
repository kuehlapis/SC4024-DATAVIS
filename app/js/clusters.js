/* global d3 */
// Chart 2: bubble scatter; cities move to their scores, then take their k-means colour (staged transition).
import { svg, axes, GROUPS, groupColour, placeLabels, showTip, hideTip, onEnter, fmtInt } from "./common.js";

const H = 600;

export function clusters(el, { cities, silhouette }) {
  const s = svg(el, H);
  const x = d3.scaleLinear([0, 100], [100, 880]);
  const y = d3.scaleLinear([0, 100], [H - 80, 30]);
  const r = d3.scaleSqrt([0, d3.max(cities, d => d.n)], [0, 30]);
  axes(s, x, y, {
    xTicks: 5, yTicks: 5, xFormat: d => `${d}%`,
    xLabel: "Listings showing a licence number", yLabel: "Listings requiring 30+ nights",
  });

  const order = [...cities].sort((a, b) => b.n - a.n); // big bubbles behind small ones
  const start = d3.scalePoint(order.map(d => d.city), [130, 850]).padding(0.5);
  const node = s.append("g").selectAll("g").data(order).join("g").attr("class", "node")
    .on("mousemove", (e, d) => showTip(e, `<b>${d.city}</b> · ${fmtInt(d.n)} listings<br>Licence shown: ${d.licence}%<br>30+ nights: ${d.min30}%` +
      `<br>From hosts with 10+ listings: ${d.host10}%<br>Reviewed in last year: ${d.active}%<br>Group: ${GROUPS.find(g => g.key === d.group).label}`))
    .on("mouseleave", hideTip);
  const dot = node.append("circle").attr("class", "bubble").attr("r", d => r(d.n));
  // labels that can't find a free spot join the nearest placed label of the same group (e.g. the open-city pile)
  // the y-axis tick labels are off limits
  const items = placeLabels(order.map(d => ({ d, x: x(d.licence), y: y(d.min30), r: r(d.n), text: d.city })), { obstacles: [{ x0: 0, x1: x(0) + 2, y0: 0, y1: H }] });
  for (const it of items.filter(it => !it.label)) {
    const near = o => Math.hypot(o.x - it.x, o.y - it.y);
    const host = d3.least(items.filter(o => o.label && o.d.group === it.d.group), near) ?? d3.least(items.filter(o => o.label), near);
    host.text += `, ${it.text}`;
  }
  const labels = s.append("g").selectAll("text").data(items.filter(it => it.label)).join("text").attr("class", "label halo")
    .attr("x", it => it.label.x).attr("y", it => it.label.y).attr("text-anchor", it => it.label.anchor).text(it => it.text);

  // legend
  const lg = s.append("g").attr("transform", "translate(930,60)");
  lg.append("text").attr("class", "legend-title").text("Groups found by k-means");
  const row = lg.selectAll(".row").data(GROUPS).join("g").attr("class", "row").attr("transform", (d, i) => `translate(0,${34 + i * 30})`);
  row.append("circle").attr("cx", 8).attr("cy", -6).attr("r", 8).style("fill", d => `var(${d.colour})`);
  row.append("text").attr("x", 26).text(d => `${d.label} (${cities.filter(c => c.group === d.key).length})`);
  lg.append("text").attr("class", "note").attr("y", 150).text("Inputs: licence %, 30+ nights %,");
  lg.append("text").attr("class", "note").attr("y", 172).text("big-host %, active %");
  lg.append("text").attr("class", "note").attr("y", 206).text(`Silhouette ${silhouette.toFixed(2)}: loose groups`);
  lg.append("text").attr("class", "note").attr("y", 240).text("Bubble area = listings");

  onEnter(el, () => {
    // stage 0: unsorted row, all grey
    node.interrupt().attr("transform", d => `translate(${start(d.city)},${y(4)})`);
    dot.interrupt().style("fill", "var(--neutral)");
    labels.interrupt().style("opacity", 0);
    // stage 1: move to their scores
    node.transition().delay((d, i) => 300 + i * 50).duration(1100).ease(d3.easeCubicInOut)
      .attr("transform", d => `translate(${x(d.licence)},${y(d.min30)})`);
    // stage 2: names; stage 3: colour by cluster
    labels.transition().delay(1900).duration(400).style("opacity", 1);
    dot.transition().delay(2600).duration(600).style("fill", d => groupColour(d.group));
  });
}
