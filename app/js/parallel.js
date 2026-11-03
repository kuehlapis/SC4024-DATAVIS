/* global d3 */
// Chart 18: why did the clusters form? Parallel coordinates (Ch 10): one line per city across the four k-means scores,
// coloured by group. Drag on an axis to brush a range; cities outside it fade (Ch 8.2: filter / select).
import { svg, GROUPS, groupColour, showTip, hideTip, onEnter } from "./common.js";

const AXES = [
  ["licence", "Licence shown", ["licence cities", "on top"]],
  ["min30", "Need 30+ nights", ["minimum-stay", "cities higher"]],
  ["host10", "Big hosts (10+)", ["groups mixed:", "doesn't split them"]],
  ["active", "Reviewed last year", ["minimum-stay", "cities lowest"]],
];

export function parallel(el, { cities }) {
  const W = 1200, H = 430;
  const s = svg(el, H, W);
  const x = d3.scalePoint(AXES.map(a => a[0]), [110, 860]);
  const y = d3.scaleLinear([0, 100], [H - 66, 64]);
  const line = d => d3.line()(AXES.map(([k]) => [x(k), y(d[k])]));
  const brushed = new Map();

  const paths = s.append("g").selectAll("path").data(cities).join("path").attr("class", "pc-line").attr("d", line)
    .style("stroke", d => groupColour(d.group))
    .on("mousemove", (e, d) => showTip(e, `<b>${d.city}</b> (${GROUPS.find(g => g.key === d.group).label})<br>` + AXES.map(([k, name]) => `${name}: ${d[k]}%`).join("<br>")))
    .on("mouseleave", hideTip);
  const axis = s.append("g").selectAll("g").data(AXES).join("g").attr("transform", a => `translate(${x(a[0])},0)`);
  axis.append("g").attr("class", "axis y").each(function () { d3.select(this).call(d3.axisLeft(y).ticks(4).tickFormat(d => `${d}%`).tickSize(0).tickPadding(8)); });
  axis.append("line").attr("class", "reference").attr("y1", y(0)).attr("y2", y(100));
  axis.append("text").attr("class", "label").style("font-weight", 600).attr("y", 36).attr("text-anchor", "middle").text(a => a[1]);
  axis.append("text").attr("class", "annotation").attr("y", H - 32).attr("text-anchor", "middle").text(a => a[2][0]);
  axis.append("text").attr("class", "annotation").attr("y", H - 12).attr("text-anchor", "middle").text(a => a[2][1]);
  const labels = s.append("g").selectAll("text").data(cities).join("text").attr("class", "note").attr("x", x("active") + 22);
  // spread the city names at the last axis so close values stay readable
  const order = [...cities].sort((a, b) => b.active - a.active);
  let prev = -Infinity;
  for (const d of order) { d.ly = Math.max(y(d.active) + 6, prev + 17); prev = d.ly; }
  labels.attr("y", d => d.ly).style("font-size", "10px").style("fill", d => groupColour(d.group)).text(d => d.city);

  const update = () => {
    const keep = d => [...brushed].every(([k, [a, b]]) => d[k] >= a && d[k] <= b);
    paths.classed("faded", d => !keep(d));
    labels.classed("faded", d => !keep(d));
  };
  axis.append("g").attr("class", "brush").each(function ([k]) {
    d3.select(this).call(d3.brushY().extent([[-14, y(100)], [14, y(0)]]).on("brush end", e => {
      if (e.selection) brushed.set(k, e.selection.map(y.invert).reverse()); else brushed.delete(k);
      update();
    }));
  });
  s.append("text").attr("class", "note").attr("x", 1180).attr("y", H - 12).attr("text-anchor", "end").text("Drag on an axis to filter");

  onEnter(el, () => {
    paths.interrupt().each(function () { const n = this.getTotalLength(); d3.select(this).attr("stroke-dasharray", `${n} ${n}`).attr("stroke-dashoffset", n); })
      .transition().delay((d, i) => 150 + i * 60).duration(900).attr("stroke-dashoffset", 0)
      .on("end", function () { d3.select(this).attr("stroke-dasharray", null); });
  });
}
