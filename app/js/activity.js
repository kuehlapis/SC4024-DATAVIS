/* global d3 */
// Chart 12: do strict rules leave dead listings? 100% stacked bars (Ch 5-2), one per city: reviewed in the last year,
// dormant (reviews, but none in the last year), never reviewed. An ordered purple ramp, darkest = most alive, lightest = never reviewed, same in both themes
// (Ch 8.1 rule 5); purple keeps it apart from the blue/orange/green rule-group dots.
import { svg, GROUPS, groupColour, groupShape, showTip, hideTip, onEnter } from "./common.js";

const SEGS = [
  ["active", "Reviewed in the last year", "var(--live-1)"],
  ["dormant", "Dormant (no review in a year)", "var(--live-2)"],
  ["never", "Never reviewed", "var(--live-3)"],
];

export function activity(el, rows, cities) {
  const W = 1200, H = 430;
  const s = svg(el, H, W);
  const group = new Map(cities.map(c => [c.city, c.group]));
  const x = d3.scaleLinear([0, 100], [190, 860]);
  const GAP = 14; // small gap after the 4 least active cities, so the boxed group stands apart
  const yb = d3.scaleBand(rows.map(r => r.city), [36, H - 8 - GAP]).padding(0.18);
  const rank = new Map(rows.map((r, i) => [r.city, i]));
  const y = Object.assign(c => yb(c) + (rank.get(c) >= 4 ? GAP : 0), { bandwidth: () => yb.bandwidth() });

  s.append("g").attr("class", "axis").attr("transform", "translate(0,30)")
    .call(d3.axisTop(x).ticks(5).tickFormat(d => `${d}%`).tickSize(0).tickPadding(6)).select(".domain").remove();
  const row = s.append("g").selectAll("g").data(rows).join("g").attr("transform", r => `translate(0,${y(r.city)})`)
    .on("mousemove", (e, r) => showTip(e, `<b>${r.city}</b> (${GROUPS.find(g => g.key === group.get(r.city)).label})<br>` +
      SEGS.map(([k, name]) => `${name}: ${r[k]}%`).join("<br>")))
    .on("mouseleave", hideTip);
  row.append("path").attr("transform", `translate(20,${y.bandwidth() / 2})`).attr("d", r => groupShape(group.get(r.city), 7)).style("fill", r => groupColour(group.get(r.city)));
  row.append("text").attr("class", "label").attr("x", 176).attr("y", y.bandwidth() / 2 + 6).attr("text-anchor", "end").text(r => r.city);
  const seg = row.selectAll("rect").data(r => {
    let at = 0;
    return SEGS.map(([k, , fill]) => ({ k, fill, from: (at += r[k]) - r[k], to: at }));
  }).join("rect").attr("height", y.bandwidth()).style("fill", d => d.fill);
  row.append("text").attr("class", "seg-label").attr("x", x(0) + 6).attr("y", y.bandwidth() / 2 + 6).style("fill", "#fff").text(r => `${Math.round(r.active)}%`);

  // the reading: the least active cities are the minimum-stay ones
  const lowest = rows.slice(0, 4);
  const bracketY0 = y(lowest[0].city), bracketY1 = y(lowest.at(-1).city) + y.bandwidth();
  // enclosure (Gestalt common region): an orange outline, the minimum-stay colour, around the four rows
  s.append("rect").attr("x", 6).attr("y", bracketY0 - 5).attr("width", x(100) + 4 - 6).attr("height", bracketY1 - bracketY0 + 10)
    .attr("rx", 8).style("fill", "none").style("stroke", "var(--series-2)").style("stroke-width", 1.5);
  const p = s.append("g").attr("transform", `translate(${x(100) + 30},${bracketY0 + 16})`);
  p.append("text").attr("class", "label").style("font-weight", 600).text("The 4 least active cities");
  p.append("text").attr("class", "label").style("font-weight", 600).attr("y", 24).text("all have minimum-stay rules");
  const lg = s.append("g").attr("transform", `translate(${x(100) + 30},${bracketY1 + 70})`);
  lg.selectAll("g").data(SEGS).join("g").attr("transform", (d, i) => `translate(0,${i * 28})`).call(g => {
    g.append("rect").attr("y", -14).attr("width", 18).attr("height", 18).attr("rx", 3).style("fill", d => d[2]);
    g.append("text").attr("x", 28).text(d => d[1]);
  });
  lg.append("text").attr("class", "note").attr("y", 100).text("Marker = the city's rule group (Act 1)");
  lg.selectAll("g.grp").data(GROUPS).join("g").attr("class", "grp").attr("transform", (d, i) => `translate(0,${128 + i * 28})`).call(g => {
    g.append("path").attr("transform", "translate(9,-5)").attr("d", d => groupShape(d.key, 7)).style("fill", d => `var(${d.colour})`);
    g.append("text").attr("x", 28).text(d => d.label);
  });

  onEnter(el, () => {
    seg.interrupt().attr("x", x(0)).attr("width", 0)
      .transition().delay((d, i, n) => 200 + i * 350).duration(600).ease(d3.easeCubicOut)
      .attr("x", d => x(d.from)).attr("width", d => Math.max(0, x(d.to) - x(d.from) - (d.k === "never" ? 0 : 2)));
  });
}
