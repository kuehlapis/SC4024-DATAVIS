/* global d3 */
// Chart 7: share of listings at 30+ nights per borough; Manhattan highlighted, the slider's snapshot marked.
import { svg, axes, lawMarkers, showTip, hideTip, parseMonth, fmtMonth } from "./common.js";

export function boroughs(el, snaps) {
  const W = 710, H = 165;
  const s = svg(el, H, W);
  const x = d3.scaleTime([parseMonth("2019-01"), parseMonth("2027-01")], [70, W - 120]);
  const y = d3.scaleLinear([0, 100], [H - 40, 44]);
  axes(s, x, y, { xTicks: 4, yTicks: 2, xFormat: d3.timeFormat("%Y") });
  lawMarkers(s, x, y);
  const now = s.append("rect").attr("class", "now").attr("width", 18).attr("y", y(100)).attr("height", y(0) - y(100));

  const names = Object.keys(snaps[0].boroughs);
  const series = names.map(b => ({ b, pts: snaps.map(d => ({ date: parseMonth(d.date), v: d.boroughs[b].min30, partial: d.date === "2024-01" })) }))
    .sort((a, b) => (a.b === "Manhattan") - (b.b === "Manhattan")); // Manhattan drawn last, on top
  const line = d3.line().x(d => x(d.date)).y(d => y(d.v));
  const g = s.append("g").selectAll("g").data(series).join("g").attr("class", d => (d.b === "Manhattan" ? "focus" : "context"));
  g.append("path").attr("class", "line").attr("d", d => line(d.pts));
  g.selectAll("circle").data(d => d.pts).join("circle").attr("class", d => `end-dot${d.partial ? " partial" : ""}`)
    .attr("cx", d => x(d.date)).attr("cy", d => y(d.v)).attr("r", 4.5);
  const m = series.find(d => d.b === "Manhattan").pts;
  const top = d3.max(series.filter(d => d.b !== "Manhattan"), d => d.pts.at(-1).v);
  s.append("text").attr("class", "label").attr("x", x(m.at(-1).date) + 10).attr("y", y(m.at(-1).v) + 20).text("Manhattan");
  s.append("text").attr("class", "label muted").attr("x", x(m.at(-1).date) + 10).attr("y", y(top) - 6).text("Others");
  s.append("text").attr("class", "axis-title").attr("x", 0).attr("y", 16).text("% requiring 30+ nights");

  s.append("rect").attr("class", "hit").attr("x", x.range()[0]).attr("width", x.range()[1] - x.range()[0]).attr("y", y(100)).attr("height", y(0) - y(100))
    .on("mousemove", e => {
      const t = x.invert(d3.pointer(e)[0]);
      const i = d3.minIndex(snaps, d => Math.abs(parseMonth(d.date) - t));
      const d = snaps[i];
      showTip(e, `<b>${fmtMonth(parseMonth(d.date))}</b>${d.date === "2024-01" ? " (incomplete file)" : ""}<br>` +
        names.map(b => `${b}: ${d.boroughs[b].min30}%`).join("<br>"));
    })
    .on("mouseleave", hideTip);

  return {
    show(date) {
      now.transition().duration(600).attr("x", x(parseMonth(date)) - 9);
    },
  };
}
