/* global d3 */
// Chart 3: NYC Lorenz curves; each snapshot bends out of the previous one, earlier ones stay as references.
import { svg, axes, onEnter, hideTip, showTip, parseMonth, fmtMonth } from "./common.js";

const H = 480;
const RAMP = ["--seq-250", "--seq-400", "--seq-550", "--seq-700"]; // older = lighter
const dash = d => (d.date === "2024-01" ? "8 6" : null); // incomplete file looks different (Kosslyn: information changes)

export function lorenz(el, snaps) {
  const s = svg(el, H);
  const x = d3.scaleLinear([0, 1], [110, 450]); // square plot: both axes are shares
  const y = d3.scaleLinear([0, 1], [H - 80, 60]);
  axes(s, x, y, {
    xTicks: 5, yTicks: 5, xFormat: d3.format(".0%"), yFormat: d3.format(".0%"),
    xLabel: "Hosts, from fewest to most listings (cumulative)", yLabel: "Listings (cumulative)",
  });
  const n = snaps[0].curve.length - 1;
  const line = d3.line().x((v, i) => x(i / n)).y(v => y(v));
  const equal = d3.range(n + 1).map(i => i / n);
  s.append("path").attr("class", "reference").attr("d", line(equal));
  s.append("text").attr("class", "annotation").attr("transform", `translate(${x(0.42)},${y(0.47)}) rotate(-45)`).text("Perfect equality");

  const curves = s.append("g").selectAll("path").data(snaps).join("path").attr("class", "curve")
    .style("stroke", (d, i) => `var(${RAMP[i]})`).style("stroke-dasharray", dash);
  const first = snaps[0], last = snaps.at(-1);
  // first curve labelled above-left, last below-right, so neither sits on another curve
  const curveLabel = (d, at, dx, dy, anchor) => s.append("text").attr("class", "label halo")
    .attr("x", x(at) + dx).attr("y", y(d.curve[Math.round(at * n)]) + dy).attr("text-anchor", anchor)
    .text(fmtMonth(parseMonth(d.date))); // Gini is in the table, so the label stays short
  const labels = [curveLabel(first, 0.45, -8, -12, "end"), curveLabel(last, 0.7, 10, 26, "start")];

  // one point on the curves in plain words (Kosslyn: appropriate knowledge): the share of listings the bottom half of hosts hold
  const half = Math.round(n / 2), a = first.curve[half], b = last.curve[half];
  const reading = s.append("g");
  reading.append("line").attr("class", "crosshair").style("stroke-dasharray", "3 3").attr("x1", x(0.5)).attr("x2", x(0.5)).attr("y1", y(a)).attr("y2", y(b));
  reading.selectAll("circle").data([[a, RAMP[0]], [b, RAMP.at(-1)]]).join("circle").attr("class", "end-dot").attr("r", 6)
    .attr("cx", x(0.5)).attr("cy", d => y(d[0])).style("fill", d => `var(${d[1]})`);
  reading.append("text").attr("class", "label halo").attr("x", x(0.54)).attr("y", y(0.16)).text("Bottom half of hosts:");
  reading.append("text").attr("class", "label halo").style("font-weight", 600).attr("x", x(0.54)).attr("y", y(0.16) + 24)
    .text(`${Math.round(a * 100)}% → ${Math.round(b * 100)}% of listings`);

  // stats panel
  const p = s.append("g").attr("transform", "translate(530,70)");
  p.append("text").attr("class", "hero").text(`${first.gini.toFixed(2)} → ${last.gini.toFixed(2)}`);
  p.append("text").attr("class", "note").attr("y", 36).text("Gini: 0 = every host equal, 1 = one host owns all");
  const cols = [["Snapshot", 0], ["Gini", 170], ["Top 1% hosts", 250], ["1-listing hosts", 410]];
  const head = p.append("g").attr("transform", "translate(0,90)");
  head.selectAll("text").data(cols).join("text").attr("class", "th").attr("x", d => d[1]).text(d => d[0]);
  head.append("text").attr("class", "note").attr("x", 250).attr("y", 28).text("(both: share of all listings)");
  const rows = p.selectAll(".row").data(snaps).join("g").attr("class", "row").attr("transform", (d, i) => `translate(0,${156 + i * 44})`);
  rows.append("line").attr("class", "key-line").attr("x2", 24).attr("y1", -7).attr("y2", -7).style("stroke", (d, i) => `var(${RAMP[i]})`).style("stroke-dasharray", d => (dash(d) ? "5 3" : null));
  rows.append("text").attr("x", 34).text(d => fmtMonth(parseMonth(d.date)) + (d.date === "2024-01" ? "*" : ""));
  rows.append("text").attr("class", "num").attr("x", 170).text(d => d.gini.toFixed(2));
  rows.append("text").attr("class", "num").attr("x", 250).text(d => `${d.top1}%`);
  rows.append("text").attr("class", "num").attr("x", 410).text(d => `${d.single}%`);
  p.append("text").attr("class", "note").attr("y", 350).text("* Jan 2024 file is incomplete (dashed)");

  // crosshair: what share of listings the bottom X% of hosts hold
  const cross = s.append("g").attr("display", "none");
  cross.append("line").attr("class", "crosshair").attr("y1", y(0)).attr("y2", y(1));
  const marks = cross.selectAll("circle").data(snaps).join("circle").attr("class", "end-dot").attr("r", 5)
    .style("fill", (d, i) => `var(${RAMP[i]})`);
  s.append("rect").attr("class", "hit").attr("x", x(0)).attr("y", y(1)).attr("width", x(1) - x(0)).attr("height", y(0) - y(1))
    .on("mousemove", e => {
      const i = Math.max(0, Math.min(n, Math.round(x.invert(d3.pointer(e)[0]) * n)));
      cross.attr("display", null).select("line").attr("x1", x(i / n)).attr("x2", x(i / n));
      marks.attr("cx", x(i / n)).attr("cy", d => y(d.curve[i]));
      showTip(e, `Bottom <b>${Math.round((i / n) * 100)}%</b> of hosts hold:<br>` +
        snaps.map(d => `${fmtMonth(parseMonth(d.date))}: ${Math.round(d.curve[i] * 100)}% of listings`).join("<br>"));
    })
    .on("mouseleave", () => { cross.attr("display", "none"); hideTip(); });

  onEnter(el, () => {
    labels.forEach(l => l.interrupt().style("opacity", 0));
    rows.interrupt().style("opacity", 0.15);
    curves.interrupt().attr("d", line(equal)).style("opacity", 0)
      .transition().delay((d, i) => 400 + i * 1300).duration(1100).ease(d3.easeCubicInOut)
      .style("opacity", 1)
      .attrTween("d", (d, i) => d3.interpolate(line(i ? snaps[i - 1].curve : equal), line(d.curve)));
    rows.transition().delay((d, i) => 400 + i * 1300).duration(400).style("opacity", 1);
    labels[0].transition().delay(1500).duration(400).style("opacity", 1);
    labels[1].transition().delay(400 + 3 * 1300 + 1100).duration(400).style("opacity", 1);
    reading.interrupt().style("opacity", 0).transition().delay(400 + 3 * 1300 + 1700).duration(500).style("opacity", 1);
  });
}
