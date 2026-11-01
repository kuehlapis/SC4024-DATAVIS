/* global d3 */
// Chart 15: can you trust the stars? Violin plots (Ch 5-4) of guest ratings per city (listings with 3+ reviews),
// drawn horizontally so 16 city names stay readable; a white tick marks each median.
import { svg, showTip, hideTip, onEnter } from "./common.js";

export function violins(el, { edges, cities }) {
  const W = 1200, H = 430;
  const s = svg(el, H, W);
  const x = d3.scaleLinear([3, 5], [170, 900]);
  const y = d3.scaleBand(cities.map(c => c.city), [40, H - 30]).padding(0.08);
  const half = y.bandwidth() / 2;

  // the band where almost every listing sits
  s.append("rect").attr("class", "band").attr("x", x(4.5)).attr("width", x(5) - x(4.5)).attr("y", 34).attr("height", H - 64);
  s.append("text").attr("class", "annotation").attr("x", (x(4.5) + x(5)) / 2).attr("y", 26).attr("text-anchor", "middle").text("4.5 – 5 stars");
  s.append("g").attr("class", "axis").attr("transform", `translate(0,${H - 28})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d => `${d}★`).tickSizeOuter(0));

  const shape = d3.area().curve(d3.curveBasis).x((v, i) => x(edges[i]));
  const row = s.append("g").selectAll("g").data(cities).join("g").attr("transform", c => `translate(0,${y(c.city) + half})`)
    .on("mousemove", (e, c) => showTip(e, `<b>${c.city}</b><br>Median rating ${c.median}★ (${c.n.toLocaleString()} listings with 3+ reviews)<br>Rated below 4★: ${c.below4}%`))
    .on("mouseleave", hideTip);
  row.append("text").attr("class", "label").attr("x", 156).attr("y", 6).attr("text-anchor", "end").text(c => c.city);
  const violin = row.append("path").style("fill", "var(--seq-400)");
  row.append("line").attr("x1", c => x(c.median)).attr("x2", c => x(c.median)).attr("y1", -half + 2).attr("y2", half - 2)
    .style("stroke", "var(--surface)").attr("stroke-width", 2.5);
  row.append("text").attr("class", "label").style("font-weight", 600).attr("x", 930).attr("y", 6).text(c => c.median.toFixed(2));
  row.append("text").attr("class", "note").attr("x", 1010).attr("y", 6).text(c => `${c.below4}%`);
  s.append("text").attr("class", "axis-title").attr("x", 930).attr("y", 26).text("Median");
  s.append("text").attr("class", "axis-title").attr("x", 1010).attr("y", 26).text("Below 4★");

  onEnter(el, () => {
    violin.interrupt().attr("d", c => shape.y0(0).y1(0)(c.density))
      .transition().delay((c, i) => 150 + i * 50).duration(600)
      .attr("d", c => shape.y0(v => v * (half - 1)).y1(v => -v * (half - 1))(c.density));
  });
}
