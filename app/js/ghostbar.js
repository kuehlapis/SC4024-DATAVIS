/* global d3 */
// Derived feature: ghost ratio by city, sorted. Bars show 100-active.
import { svg, GROUPS, groupColour, showTip, hideTip, onEnter } from "./common.js";

export function ghostbar(el, rows, cities) {
  const W = 1200, H = 640;
  const groupOf = new Map((cities || []).map(c => [c.city, c.group]));
  const data = rows.map(r => ({ city: r.city, ghost: 100 - r.active, group: groupOf.get(r.city), active: r.active }))
    .sort((a, b) => b.ghost - a.ghost);
  const s = svg(el, H, W);
  const y = d3.scaleBand(data.map(d => d.city), [36, H - 8]).padding(0.18);
  const x = d3.scaleLinear([0, 100], [190, 880]);
  s.append("g").attr("class", "axis").attr("transform", `translate(0,30)`)
    .call(d3.axisTop(x).ticks(5).tickFormat(d => `${d}%`).tickSize(0).tickPadding(6)).select(".domain").remove();
  const row = s.append("g").selectAll("g").data(data).join("g").attr("transform", d => `translate(0,${y(d.city)})`)
    .on("mousemove", (e, d) => showTip(e, `<b>${d.city}</b><br>Ghost ratio: ${d.ghost.toFixed(1)}%<br>Active: ${Math.round(d.active)}%`))
    .on("mouseleave", hideTip);
  row.append("circle").attr("cx", 20).attr("cy", y.bandwidth() / 2).attr("r", 6).style("fill", d => groupColour(d.group));
  row.append("text").attr("class", "label").attr("x", 176).attr("y", y.bandwidth() / 2 + 6).attr("text-anchor", "end").text(d => d.city);
  const bar = row.append("rect").attr("y", 4).attr("height", y.bandwidth() - 8).attr("rx", 6)
    .style("fill", d => groupColour(d.group)).style("opacity", .85);
  row.append("text").attr("class", "seg-label").attr("x", d => x(d.ghost) + 6).attr("y", y.bandwidth() / 2 + 6).text(d => `${Math.round(d.ghost)}%`);
  if (data.length > 0) {
    const low = data.slice(-3);
    const b0 = y(low[0].city), b1 = y(low[low.length - 1].city) + y.bandwidth();
    s.append("path").attr("class", "join").attr("d", `M${x(0) - 8},${b0}h8V${b1}h-8`);
  }
  s.append("text").attr("class", "note").attr("x", 920).attr("y", 50).attr("text-anchor", "start").text("Derived: 1 - active");
  // immediate draw (also animates on view)
  (function () {
    bar.interrupt().attr("x", x(0)).attr("width", 0)
      .transition().delay((d, i) => 80 + i * 40).duration(650).ease(d3.easeCubicOut)
      .attr("x", x(0)).attr("width", d => Math.max(0, x(d.ghost) - x(0)));
  })();
  return row;
}