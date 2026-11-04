/* global d3 */
// Rule strength vs ghost ratio by city; derived from cities.json. Bubble scatter (Ch 5): x = share of listings needing
// 30+ nights, y = ghost ratio (100 - active share), size = listings, colour = rule group. Light gridlines every 10/20%.
import { svg, GROUPS, groupColour, showTip, hideTip, placeLabels } from "./common.js";

export function scatter(el, { cities }) {
  const W = 1200, H = 470;
  const s = svg(el, H, W);
  const L = 90, R = 960, T = 20, B = H - 70; // plot area; legend sits to the right of R
  const x = d3.scaleLinear([0, 90], [L, R]);
  const y = d3.scaleLinear([0, 80], [B, T]);
  const size = d3.scaleSqrt([0, d3.max(cities, d => d.n)], [5, 22]);

  // gridlines behind everything, then axes with % ticks
  s.append("g").attr("class", "grid").attr("transform", `translate(${L},0)`)
    .call(d3.axisLeft(y).tickValues(d3.range(0, 81, 10)).tickSize(L - R).tickFormat(""));
  s.append("g").attr("class", "grid").attr("transform", `translate(0,${B})`)
    .call(d3.axisBottom(x).tickValues(d3.range(0, 91, 10)).tickSize(T - B).tickFormat(""));
  s.append("g").attr("class", "axis").attr("transform", `translate(0,${B})`)
    .call(d3.axisBottom(x).tickValues(d3.range(0, 91, 10)).tickFormat(d => `${d}%`).tickSizeOuter(0));
  s.append("g").attr("class", "axis").attr("transform", `translate(${L},0)`)
    .call(d3.axisLeft(y).tickValues(d3.range(0, 81, 10)).tickFormat(d => `${d}%`).tickSizeOuter(0));
  s.append("text").attr("class", "axis-title").attr("x", (L + R) / 2).attr("y", H - 12).attr("text-anchor", "middle")
    .text("Rule strength: % of listings needing 30+ nights →");
  s.append("text").attr("class", "axis-title").attr("text-anchor", "middle")
    .attr("transform", `translate(22,${(T + B) / 2}) rotate(-90)`).text("Ghost ratio: % dead listings →");

  // collision-avoiding direct labels so viewers never need hover to identify a city
  const nodes = cities.map(d => ({ d, x: x(d.min30), y: y(100 - (d.active || 0)), r: size(d.n) + 2, text: d.city }));
  const obstacles = [{ x0: -100, x1: L + 4, y0: 0, y1: H }, { x0: 0, x1: W + 100, y0: B - 2, y1: H + 40 },
    { x0: R + 10, x1: W + 400, y0: 0, y1: H }, { x0: 0, x1: W, y0: -100, y1: T - 14 }];
  const placed = placeLabels([...nodes].sort((a, b) => b.d.min30 - a.d.min30), { obstacles, charW: 9.2, h: 18, pad: 4 });
  s.append("g").selectAll("text").data(placed.filter(p => p.label)).join("text")
    .attr("class", "note").style("font-size", "17px").attr("text-anchor", p => p.label.anchor)
    .attr("x", p => p.label.x).attr("y", p => p.label.y).style("fill", p => groupColour(p.d.group)).text(p => p.text);
  const dot = s.append("g").selectAll("circle").data(cities).join("circle")
    .attr("cx", d => x(d.min30)).attr("cy", d => y(100 - (d.active || 0)))
    .attr("r", 0).style("fill", d => groupColour(d.group)).style("opacity", .85)
    .style("stroke", "var(--surface)").style("stroke-width", 1.5)
    .on("mousemove", (e, d) => showTip(e,
      `<b>${d.city}</b> (${GROUPS.find(g => g.key === d.group).label})<br>` +
      `Needing 30+ nights: ${d.min30}%<br>` +
      `Ghost ratio (dormant + never reviewed): ${Math.round(100 - d.active)}%<br>` +
      `Listings: ${d.n.toLocaleString()}`))
    .on("mouseleave", hideTip);

  // legend: colour = rule group, size = listings
  const lg = s.append("g").attr("transform", `translate(${R + 40},${T + 20})`);
  lg.append("text").attr("class", "legend-title").text("Rule group");
  lg.selectAll("g").data(GROUPS).join("g").attr("transform", (d, i) => `translate(0,${30 + i * 28})`).call(g => {
    g.append("circle").attr("cx", 8).attr("cy", -6).attr("r", 7).style("fill", d => `var(${d.colour})`);
    g.append("text").attr("x", 24).text(d => d.label);
  });
  const sz = s.append("g").attr("transform", `translate(${R + 40},${T + 160})`);
  sz.append("text").attr("class", "legend-title").text("Listings");
  [10000, 50000, 90000].forEach((n, i) => {
    sz.append("circle").attr("cx", 22).attr("cy", 40 + i * 50).attr("r", size(n))
      .style("fill", "none").style("stroke", "var(--text-muted)");
    sz.append("text").attr("class", "note").attr("x", 56).attr("y", 46 + i * 50).text(`${n / 1000}k`);
  });

  dot.interrupt().attr("r", 0)
    .transition().delay((d, i) => 50 + i * 50).duration(700).ease(d3.easeCubicOut)
    .attr("r", d => size(d.n));
  return dot;
}
