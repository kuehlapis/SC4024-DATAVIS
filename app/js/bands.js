/* global d3 */
// Chart 10: Singapore listings by minimum-stay band, Aug 2019 → Sept 2026. Arrow (dumbbell) chart: one row per band,
// so the before→after shift is the whole picture instead of a few spikes in a 120-bin histogram.
import { svg, showTip, hideTip, fmtInt } from "./common.js";

const BANDS = [
  { label: "Under a week", sub: "1–6 nights", from: 1, to: 6 },
  { label: "1–4 weeks", sub: "7–29 nights", from: 7, to: 29 },
  { label: "1–3 months", sub: "30–89 nights", from: 30, to: 89 },
  { label: "3 months +", sub: "90+ nights", from: 90, to: 120, legal: true },
];

export function bands(el, [before, after]) {
  const W = 1200, H = 360;
  const s = svg(el, H, W);
  const rows = BANDS.map(b => ({
    ...b,
    a: d3.sum(before.hist.slice(b.from - 1, b.to)),
    z: d3.sum(after.hist.slice(b.from - 1, b.to)),
    colour: b.legal ? "var(--series-2)" : "var(--series-1)", // same encoding as before: orange = at or past the legal minimum
  }));
  const x = d3.scaleLinear([0, 70], [300, 820]);
  const y = d3.scaleBand(rows.map(r => r.label), [64, H - 20]).padding(0.28);
  const cy = r => y(r.label) + y.bandwidth() / 2;

  // the three bands under 3 months are banned for private homes (hotels and serviced apartments are licensed separately)
  const ruleY = (y(rows[2].label) + y.bandwidth() + y(rows[3].label)) / 2;
  s.append("rect").attr("class", "band").attr("x", 12).attr("width", x(70) - 12).attr("y", y(rows[0].label) - 10).attr("height", ruleY - y(rows[0].label) + 10).attr("rx", 10);
  s.append("line").attr("class", "law").attr("x1", 12).attr("x2", x(70)).attr("y1", ruleY).attr("y2", ruleY);
  s.append("text").attr("class", "annotation").attr("x", x(70)).attr("y", ruleY - 8).attr("text-anchor", "end").text("▲ banned for private homes · 3-month line · legal ▼");

  s.append("g").attr("class", "grid").attr("transform", "translate(0,52)")
    .call(d3.axisTop(x).ticks(4).tickSize(-(H - 72)).tickFormat(""));
  s.append("g").attr("class", "axis").attr("transform", "translate(0,52)")
    .call(d3.axisTop(x).ticks(4).tickFormat(d => `${d}%`).tickSize(0).tickPadding(8)).select(".domain").remove();
  s.append("text").attr("class", "axis-title").attr("x", 24).attr("y", 30).text("Share of listings");

  const row = s.append("g").selectAll("g").data(rows).join("g")
    .on("mousemove", (e, r) => showTip(e, `<b>${r.label}</b> (${r.sub})<br>Aug 2019: ${r.a.toFixed(1)}% of listings<br>Sept 2026: ${r.z.toFixed(1)}%`))
    .on("mouseleave", hideTip);
  row.append("rect").attr("class", "hit").attr("x", 12).attr("width", x(70) - 12).attr("y", r => y(r.label)).attr("height", y.bandwidth());
  row.append("text").attr("class", "label").attr("x", 24).attr("y", r => cy(r) - 4).text(r => r.label);
  row.append("text").attr("class", "note").attr("x", 24).attr("y", r => cy(r) + 20).text(r => r.sub);

  const dir = r => Math.sign(r.z - r.a) || 1;
  const line = row.append("line").attr("stroke-width", 4).attr("stroke-linecap", "round").style("stroke", r => r.colour).attr("y1", cy).attr("y2", cy);
  const head = row.append("path").attr("d", "M-2,-9 L12,0 L-2,9 Z").style("fill", r => r.colour);
  row.append("circle").attr("class", "end-dot partial").attr("r", 8).attr("cx", r => x(r.a)).attr("cy", cy);
  const dot = row.append("circle").attr("class", "end-dot").attr("r", 10).attr("cy", cy).style("fill", r => r.colour);
  // 2019 value sits behind the arrow's tail, 2026 value beyond its head
  row.append("text").attr("class", "note").attr("y", r => cy(r) + 7)
    .attr("x", r => x(r.a) - dir(r) * 16).attr("text-anchor", r => (dir(r) > 0 ? "end" : "start")).text(r => `${Math.round(r.a)}%`);
  const value = row.append("text").attr("class", "label").style("font-weight", 600).attr("y", r => cy(r) + 7)
    .attr("x", r => x(r.z) + dir(r) * 18).attr("text-anchor", r => (dir(r) > 0 ? "start" : "end"))
    .text(r => (r.z < 1 ? `${r.z.toFixed(1)}%` : `${Math.round(r.z)}%`));

  // listings tile
  const p = s.append("g").attr("transform", "translate(890,120)");
  p.append("text").attr("class", "note").text("Listings on Airbnb");
  const count = p.append("text").attr("class", "hero").attr("y", 62);
  const change = p.append("g").attr("transform", "translate(0,98)");
  change.append("text").attr("class", "note").text(`down from ${fmtInt(before.n)}`);
  change.append("text").attr("class", "note").attr("y", 26).text(`in Aug 2019 (−${Math.round((1 - after.n / before.n) * 100)}%)`);

  return {
    // 0 = Aug 2019 (arrows collapsed on the 2019 values), 1 = Sept 2026 (arrows grow to the new values)
    show(i) {
      const to = r => (i ? r.z : r.a);
      const t = d3.transition().duration(i ? 1100 : 400).ease(d3.easeCubicInOut);
      line.transition(t).delay((r, k) => k * 120).attr("x1", r => x(r.a)).attr("x2", r => x(to(r)) - dir(r) * (i ? 22 : 0));
      head.transition(t).delay((r, k) => k * 120).style("opacity", i ? 1 : 0)
        .attr("transform", r => `translate(${x(to(r)) - dir(r) * 22},${cy(r)}) scale(${dir(r)},1)`);
      dot.transition(t).delay((r, k) => k * 120).attr("cx", r => x(to(r))).style("opacity", i ? 1 : 0);
      value.interrupt().style("opacity", 0).attr("x", r => x(r.z) + dir(r) * 18);
      if (i) value.transition().delay((r, k) => 1100 + k * 120).duration(300).style("opacity", 1);
      count.text(fmtInt(i ? after.n : before.n));
      change.transition().duration(300).style("opacity", i ? 1 : 0);
    },
  };
}
