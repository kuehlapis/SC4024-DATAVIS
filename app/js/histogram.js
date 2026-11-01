/* global d3 */
// Charts 6, 10: minimum-nights histogram that morphs between snapshots, with an outline ("ghost") of the previous one.
import { svg, bar, showTip, hideTip } from "./common.js";

export function histogram(el, { w = 1200, h = 360, top, legal, ticks, yMax, band, rule }) {
  const s = svg(el, h, w);
  const x = d3.scaleBand(d3.range(1, top + 1), [70, w - 20]).paddingInner(0);
  const y = d3.scaleLinear([0, yMax], [h - 56, 20]).nice();
  const bw = Math.min(24, x.bandwidth() - 2);
  const off = (x.bandwidth() - bw) / 2;
  const name = d => (d === top ? `${top}+ nights` : `${d} night${d > 1 ? "s" : ""}`);

  s.append("g").attr("class", "grid").attr("transform", "translate(70,0)")
    .call(d3.axisLeft(y).ticks(3).tickSize(-(w - 90)).tickFormat(""));
  if (band) {
    const [a, b, text] = band;
    s.append("rect").attr("class", "band").attr("x", x(a)).attr("width", x(b) + x.bandwidth() - x(a)).attr("y", y.range()[1]).attr("height", y(0) - y.range()[1]);
    s.append("text").attr("class", "annotation").attr("x", (x(a) + x(b)) / 2).attr("y", y.range()[1] + 22).attr("text-anchor", "middle").text(text);
  }
  s.append("g").attr("class", "axis").attr("transform", `translate(0,${y(0)})`)
    .call(d3.axisBottom(x).tickValues(ticks).tickFormat(d => (d === top ? `${top}+` : d)).tickSizeOuter(0));
  s.append("g").attr("class", "axis y").attr("transform", "translate(70,0)")
    .call(d3.axisLeft(y).ticks(3).tickFormat(d => `${d}%`).tickSize(0).tickPadding(8));
  s.append("text").attr("class", "axis-title").attr("x", w - 20).attr("y", h - 4).attr("text-anchor", "end").text("Minimum nights");

  // the law as a marked line, so the spike visibly sits on it (Kosslyn: information changes)
  if (rule) {
    s.append("line").attr("class", "law").attr("x1", x(legal)).attr("x2", x(legal)).attr("y1", y(0)).attr("y2", y.range()[1]);
    s.append("text").attr("class", "annotation").attr("x", x(legal) - 8).attr("y", (y(0) + y.range()[1]) / 2 + 6).attr("text-anchor", "end").text(rule);
  }
  const bins = d3.range(1, top + 1);
  const bars = s.append("g").selectAll("path").data(bins).join("path").attr("class", "bar")
    .style("fill", d => (d >= legal ? "var(--series-2)" : "var(--series-1)"));
  const ghost = s.append("path").attr("class", "ghost");
  const outline = vals => "M" + bins.map(d => `${x(d)},${y(vals[d - 1])}H${x(d) + x.bandwidth()}`).join("L");
  const callout = s.append("text").attr("class", "label halo").attr("text-anchor", "middle");

  let cur = null, prev = null;
  s.append("g").selectAll("rect").data(bins).join("rect").attr("class", "hit")
    .attr("x", d => x(d)).attr("width", x.bandwidth()).attr("y", y.range()[1]).attr("height", y(0) - y.range()[1])
    .on("mousemove", (e, d) => showTip(e, `<b>${name(d)}</b>: ${cur[d - 1].toFixed(1)}% of listings` +
      (prev ? `<br>Previous snapshot: ${prev[d - 1].toFixed(1)}%` : "")))
    .on("mouseleave", hideTip);

  return {
    update(vals, previous) {
      const from = cur ?? vals.map(() => 0);
      cur = vals; prev = previous;
      bars.interrupt().attr("d", d => bar(x(d) + off, y(from[d - 1]), bw, y(0) - y(from[d - 1])))
        .transition().duration(900).ease(d3.easeCubicInOut)
        .attr("d", d => bar(x(d) + off, y(vals[d - 1]), bw, y(0) - y(vals[d - 1])));
      ghost.interrupt().attr("d", previous ? outline(previous) : null).style("opacity", 0)
        .transition().delay(900).duration(400).style("opacity", previous ? 1 : 0);
      const peak = d3.maxIndex(vals.slice(legal - 1)) + legal; // tallest bar at or past the law
      callout.interrupt().style("opacity", 0).attr("x", x(peak) + x.bandwidth() / 2).attr("y", y(vals[peak - 1]) - 10)
        .text(`${name(peak)}: ${Math.round(vals[peak - 1])}%`)
        .transition().delay(900).duration(300).style("opacity", 1);
    },
  };
}
