/* global d3 */
// Chart 9: survival curve of the July 2019 NYC listings (step line: we only know who is alive at each snapshot).
import { svg, axes, lawMarkers, showTip, hideTip, onEnter, parseMonth, fmtMonth, fmtInt } from "./common.js";

export function survival(el, data) {
  const H = 560;
  const s = svg(el, H);
  const x = d3.scaleTime([parseMonth("2019-01"), parseMonth("2027-01")], [100, 820]);
  const y = d3.scaleLinear([0, 100], [H - 70, 50]);
  axes(s, x, y, { xTicks: 8, yTicks: 5, xFormat: d3.timeFormat("%Y"), yLabel: "2019 listings still listed" });
  lawMarkers(s, x, y);

  const pts = data.points.map(d => ({ ...d, t: parseMonth(d.date) }));
  const step = [...pts, { ...pts.at(-1), t: parseMonth("2026-12") }];
  const area = d3.area().curve(d3.curveStepAfter).x(d => x(d.t)).y0(y(0)).y1(d => y(d.alive));
  const line = d3.line().curve(d3.curveStepAfter).x(d => x(d.t)).y(d => y(d.alive));
  const wash = s.append("path").attr("class", "wash").attr("d", area(step));
  const path = s.append("path").attr("class", "line focus-line").attr("d", line(step));
  const dots = s.append("g").selectAll("g").data(pts).join("g").attr("transform", d => `translate(${x(d.t)},${y(d.alive)})`)
    .on("mousemove", (e, d) => showTip(e, `<b>${fmtMonth(d.t)}</b><br>${d.alive}% of the ${fmtInt(data.cohort)} July 2019 listings still listed`))
    .on("mouseleave", hideTip);
  dots.append("circle").attr("class", "hit-dot").attr("r", 16);
  dots.append("circle").attr("class", "end-dot focus").attr("r", 6);
  dots.append("text").attr("class", "label halo").attr("x", 10).attr("y", -12).text(d => `${Math.round(d.alive)}%`);

  const p = s.append("g").attr("transform", "translate(870,110)");
  p.append("text").attr("class", "note").text("Of the survivors,");
  p.append("text").attr("class", "note").attr("y", 26).text("the share needing 30+ nights:");
  p.append("text").attr("class", "hero").attr("y", 90).text(`${Math.round(data.survivors_min30_2019)}% → ${Math.round(data.survivors_min30_2026)}%`);
  p.append("text").attr("class", "note").attr("y", 130).text(`${fmtInt(data.survivors)} listings, 2019 → 2026`);
  p.append("text").attr("class", "note").attr("y", 200).text("Jan 2024 left out: its file holds");
  p.append("text").attr("class", "note").attr("y", 224).text("fewer 2019 listings than 2026,");
  p.append("text").attr("class", "note").attr("y", 248).text("so it is incomplete.");

  onEnter(el, () => {
    const len = path.node().getTotalLength();
    path.interrupt().attr("stroke-dasharray", `${len} ${len}`).attr("stroke-dashoffset", len)
      .transition().duration(2200).ease(d3.easeCubicInOut).attr("stroke-dashoffset", 0);
    wash.interrupt().style("opacity", 0).transition().delay(1800).duration(600).style("opacity", 1);
    dots.interrupt().style("opacity", 0).transition().delay((d, i) => 300 + i * 900).duration(300).style("opacity", 1);
  });
}
