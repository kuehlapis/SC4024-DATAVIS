/* global d3 */
// Rule strength vs ghost ratio by city; derived from cities.json.
import { svg, GROUPS, groupColour, showTip, hideTip, onEnter } from "./common.js";

export function scatter(el, { cities }) {
  const W = 1200, H = 640;
  const s = svg(el, H, W);
  const x = d3.scaleLinear([0, 100], [120, 950]);
  const y = d3.scaleLinear([0, 100], [H - 90, 90]);
  const size = d3.scaleSqrt([0, d3.max(cities, d => d.n)], [3, 12]);
  // common-scale axes
  // common-scale axes (tick-only labels to avoid overlap)
  s.append("g").attr("class", "axis").attr("transform", `translate(0,${H - 44})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d => (d === 0 ? "" : d))).select(".domain").remove();
  s.append("g").attr("class", "axis").attr("transform", "translate(78,0)")
    .call(d3.axisLeft(y).ticks(5).tickFormat(d => `${d}`)).select(".domain").remove();
  // restore bubble size legend
  s.append("text").attr("class", "annotation").attr("x", 535).attr("y", H - 10).attr("text-anchor", "middle").text("Rule strength (min30)");
  s.append("text").attr("class", "annotation").attr("x", 34).attr("y", (y.range()[1] + y.range()[0]) / 2).attr("text-anchor", "middle")
    .attr("transform", `rotate(-90,34,${(y.range()[1] + y.range()[0]) / 2})`).text("Ghost ratio (%)");
  const dot = s.append("g").selectAll("circle").data(cities).join("circle")
    .attr("cx", d => x(d.min30)).attr("cy", d => y(100 - (d.active || 0)))
    .attr("r", 0).style("fill", d => groupColour(d.group)).style("opacity", .82)
    .style("stroke", "var(--surface)").style("stroke-width", 1.2)
    .on("mousemove", (e, d) => showTip(e,
      `<b>${d.city}</b> (${GROUPS.find(g=>g.key===d.group).label})<br>` +
      `Min nights ≥30: ${d.min30}%<br>` +
      `Ghost (dormant+never): ${Math.round(100 - d.active)}%<br>` +
      `Listings: ${d.n.toLocaleString()}`))
    .on("mouseleave", hideTip);
  // highlight the extremes
  (function () {
    dot.interrupt().attr("r", 0)
      .transition().delay((d, i) => 50 + i * 50).duration(700).ease(d3.easeCubicOut)
      .attr("r", d => Math.max(4, size(d.n)));
  })();
  return dot;
}
