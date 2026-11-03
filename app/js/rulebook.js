/* global d3 */
// Chart 16: the "Rulebook" heatmap (Ch 5-3): cities × minimum-stay band, colour = % of the city's listings in that band.
// Chart 17: "aligned at the law": small-multiple histograms (Ch 5-4, Ch 10) shifted so 0 = each city's legal minimum.
import { svg, GROUPS, groupColour, showTip, hideTip, onEnter } from "./common.js";

// the band each minimum-stay city's law falls in (outlined in the heatmap)
const LAW_BAND = { "New York": "30", "Singapore": "90–99", "Istanbul": "100–364", "Hong Kong": "28–29", "Barcelona": "31–32" };

export function heatmap(el, { bands, cities }) {
  const W = 1200, H = 430;
  const s = svg(el, H, W);
  const order = ["minimum-stay", "licence", "open"];
  const rows = [...cities].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || b.bands[4] + b.bands[7] + b.bands[8] - (a.bands[4] + a.bands[7] + a.bands[8]));
  const x = d3.scaleBand(bands, [200, 930]).padding(0.06);
  const y = d3.scaleBand(rows.map(r => r.city), [56, H - 6]).padding(0.08);
  const colour = d3.scaleThreshold([2, 5, 10, 20, 40, 60], ["--surface-2", "--seq-150", "--seq-250", "--seq-350", "--seq-450", "--seq-550", "--seq-700"].map(t => `var(${t})`));

  s.append("text").attr("class", "axis-title").attr("x", x.range()[0]).attr("y", 18).text("Minimum stay (nights)");
  s.append("g").selectAll("text").data(bands).join("text").attr("class", "axis-label").attr("x", b => x(b) + x.bandwidth() / 2).attr("y", 46)
    .attr("text-anchor", "middle").text(b => b);
  const row = s.append("g").selectAll("g").data(rows).join("g").attr("transform", r => `translate(0,${y(r.city)})`);
  row.append("circle").attr("cx", 24).attr("cy", y.bandwidth() / 2).attr("r", 6).style("fill", r => groupColour(r.group));
  row.append("text").attr("class", "label").attr("x", 186).attr("y", y.bandwidth() / 2 + 6).attr("text-anchor", "end").text(r => r.city);
  const cell = row.selectAll("g").data(r => r.bands.map((v, i) => ({ v, band: bands[i], city: r.city }))).join("g")
    .attr("transform", d => `translate(${x(d.band)},0)`)
    .on("mousemove", (e, d) => showTip(e, `<b>${d.city}</b><br>${d.v}% of listings need ${d.band} nights${LAW_BAND[d.city] === d.band ? "<br><i>This is where its law sets the minimum</i>" : ""}`))
    .on("mouseleave", hideTip);
  const rect = cell.append("rect").attr("rx", 3).attr("width", x.bandwidth()).attr("height", y.bandwidth());
  cell.filter(d => LAW_BAND[d.city] === d.band).append("rect").attr("class", "law-cell").attr("x", -2).attr("y", -2)
    .attr("width", x.bandwidth() + 4).attr("height", y.bandwidth() + 4).attr("rx", 4);
  cell.filter(d => d.v >= 10).append("text").attr("class", "cell-num").attr("x", x.bandwidth() / 2).attr("y", y.bandwidth() / 2 + 6)
    .attr("text-anchor", "middle").style("fill", d => (d.v >= 40 ? "#fff" : "var(--text-primary)")).text(d => Math.round(d.v));

  const lg = s.append("g").attr("transform", "translate(955,70)");
  lg.append("text").attr("class", "legend-title").text("% of listings");
  lg.selectAll("rect").data(colour.range()).join("rect").attr("x", (d, i) => i * 30).attr("y", 12).attr("width", 28).attr("height", 14).style("fill", d => d);
  lg.selectAll(".t").data(["0", "5", "20", "60+"]).join("text").attr("class", "note").attr("x", (d, i) => [0, 60, 120, 180][i]).attr("y", 46).text(d => d);
  lg.append("rect").attr("class", "law-cell").attr("y", 74).attr("width", 28).attr("height", 18).attr("rx", 4);
  lg.append("text").attr("class", "note").attr("x", 38).attr("y", 89).text("= its legal minimum");
  GROUPS.forEach((g, i) => {
    lg.append("circle").attr("cx", 8).attr("cy", 128 + i * 26).attr("r", 6).style("fill", `var(${g.colour})`);
    lg.append("text").attr("class", "note").attr("x", 24).attr("y", 134 + i * 26).text(g.label);
  });

  onEnter(el, () => {
    rect.interrupt().style("fill", "var(--surface-2)")
      .transition().delay((d, i, n) => 150 + rows.findIndex(r => r.city === d.city) * 70).duration(400).style("fill", d => colour(d.v));
  });
}

export function aligned(el, { aligned: rows }) {
  const W = 1200, H = 640;
  const s = svg(el, H, W);
  const fullOffsets = rows[0].offsets;
  const keep = fullOffsets.filter(o => Math.abs(o) <= 4);
  rows.forEach(r => {
    const idx = keep.map(o => fullOffsets.indexOf(o));
    r.offsets = keep;
    r.share = idx.map(i => r.share[i]);
  });
  const offsets = rows[0].offsets;
  const x = d3.scaleBand(offsets, [260, 960]).padding(0.15);
  const rowH = (H - 80) / rows.length;
  const y = d3.scaleLinear([0, d3.max(rows, r => d3.max(r.share))], [rowH - 8, 6]); // one shared scale, so heights compare
  const zero = x(0) - (x.step() * x.padding()) / 2;

  s.append("g").attr("class", "axis").attr("transform", `translate(0,${H - 50})`)
    .call(d3.axisBottom(x).tickValues([-4, -2, 0, 2, 4]).tickFormat(d => (d > 0 ? `+${d}` : d)).tickSizeOuter(0));
  s.append("text").attr("class", "axis-title").attr("x", 610).attr("y", H - 6).attr("text-anchor", "middle").text("Nights from the legal minimum");
  s.append("line").attr("class", "law").attr("x1", zero).attr("x2", zero).attr("y1", 18).attr("y2", H - 50);
  s.append("text").attr("class", "annotation").attr("x", zero).attr("y", 18).attr("text-anchor", "middle").text("Legal minimum");
  s.append("text").attr("class", "axis-title").attr("x", 990).attr("y", 18).text("At the line (0 to +2)");

  const row = s.append("g").selectAll("g").data(rows).join("g").attr("transform", (r, i) => `translate(0,${24 + i * rowH})`);
  row.append("text").attr("class", "label").style("font-weight", 600).attr("x", 30).attr("y", rowH / 2).text(r => r.city);
  row.append("text").attr("class", "note").attr("x", 30).attr("y", rowH / 2 + 22).text(r => `law: ${r.law} nights`);
  row.append("text").attr("class", "stat").style("font-size", "30px").attr("x", 990).attr("y", rowH / 2 + 12).text(r => `${Math.round(r.at_law)}%`);
  const bars = row.selectAll("rect").data(r => r.share.map((v, i) => ({ v, k: offsets[i], city: r.city, law: r.law }))).join("rect")
    .attr("x", d => x(d.k)).attr("width", x.bandwidth()).attr("rx", 2).style("fill", d => (d.k >= 0 ? "var(--series-2)" : "var(--series-1)"))
    .on("mousemove", (e, d) => showTip(e, `<b>${d.city}</b>: ${d.law + d.k} nights<br>${d.v}% of listings`))
    .on("mouseleave", hideTip);

  onEnter(el, () => {
    bars.interrupt().attr("y", y(0)).attr("height", 0)
      .transition().delay(d => 200 + Math.abs(d.k) * 30).duration(600).attr("y", d => y(d.v)).attr("height", d => d.v > 0.05 ? Math.max(2.5, y(0) - y(d.v)) : 0);
  });
}
