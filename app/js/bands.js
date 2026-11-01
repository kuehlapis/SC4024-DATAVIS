/* global d3 */
// Chart 10: Singapore listings by minimum-stay band, Aug 2019 → Sept 2026, as a slope chart (Ch 3, Ben Fry's slope
// chart; Ch 9 slopegraph): one line per band from its 2019 share (left) to its 2026 share (right).
import { svg, showTip, hideTip, fmtInt } from "./common.js";

const BANDS = [
  { label: "Under a week", from: 1, to: 6 },
  { label: "1–4 weeks", from: 7, to: 29 },
  { label: "1–3 months", from: 30, to: 89 },
  { label: "3 months +", from: 90, to: 120, legal: true },
];

// push labels apart vertically so close values (e.g. 0.5% and 2%) stay readable; returns label y per row
function spread(ys, gap = 24) {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  for (let k = 1; k < order.length; k++) order[k].y = Math.max(order[k].y, order[k - 1].y + gap);
  const shift = Math.max(0, d3.mean(order, o => o.y) - d3.mean(ys)); // re-centre the group on the true values
  const out = [];
  for (const o of order) out[o.i] = o.y - shift;
  return out;
}

export function bands(el, [before, after]) {
  const W = 1200, H = 360;
  const s = svg(el, H, W);
  const rows = BANDS.map(b => ({
    ...b,
    a: d3.sum(before.hist.slice(b.from - 1, b.to)),
    z: d3.sum(after.hist.slice(b.from - 1, b.to)),
    colour: b.legal ? "var(--series-2)" : "var(--series-1)", // orange = legal for homes (3 months +), blue = banned for homes
  }));
  const L = 330, R = 700;
  const y = d3.scaleLinear([0, 70], [H - 24, 76]);
  const fmt = v => (v < 1 ? `${v.toFixed(1)}%` : `${Math.round(v)}%`);

  // the two time axes, with each snapshot's listing count under its date
  for (const [x, d, n] of [[L, "Aug 2019", before.n], [R, "Sept 2026", after.n]]) {
    s.append("line").attr("class", "reference").attr("x1", x).attr("x2", x).attr("y1", y(0)).attr("y2", y(70));
    s.append("text").attr("class", "label").style("font-weight", 600).attr("x", x).attr("y", 30).attr("text-anchor", "middle").text(d);
    s.append("text").attr("class", "note").attr("x", x).attr("y", 54).attr("text-anchor", "middle").text(`${fmtInt(n)} listings`);
  }

  const leftY = spread(rows.map(r => y(r.a) + 6)), rightY = spread(rows.map(r => y(r.z) + 6));
  const row = s.append("g").selectAll("g").data(rows).join("g")
    .on("mousemove", (e, r) => showTip(e, `<b>${r.label}</b>${r.legal ? " (legal for homes)" : " (banned for homes)"}<br>Aug 2019: ${r.a.toFixed(1)}% of listings<br>Sept 2026: ${r.z.toFixed(1)}%`))
    .on("mouseleave", hideTip);
  const line = row.append("line").attr("stroke-width", r => (r.legal ? 5 : 3)).attr("stroke-linecap", "round").style("stroke", r => r.colour)
    .attr("x1", L).attr("y1", r => y(r.a));
  const hit = row.append("line").attr("stroke", "transparent").attr("stroke-width", 22).attr("x1", L).attr("y1", r => y(r.a)).attr("x2", R).attr("y2", r => y(r.z));
  row.append("circle").attr("class", "end-dot").attr("r", 7).attr("cx", L).attr("cy", r => y(r.a)).style("fill", r => r.colour);
  const end = row.append("circle").attr("class", "end-dot").attr("r", 8).attr("cx", R).attr("cy", r => y(r.z)).style("fill", r => r.colour);
  row.append("text").attr("class", "label").attr("x", L - 16).attr("y", (r, i) => leftY[i]).attr("text-anchor", "end")
    .text(r => `${r.label}  ${fmt(r.a)}`);
  const right = row.append("text").attr("class", "label").style("font-weight", 600).attr("x", R + 16).attr("y", (r, i) => rightY[i])
    .text(r => `${fmt(r.z)}  ${r.label}`);
  hit.raise();

  // the insight, stated next to the lines
  const p = s.append("g").attr("transform", "translate(930,130)").attr("text-anchor", "start");
  p.append("text").attr("class", "note").text("Need 3 months or more:");
  p.append("text").attr("class", "stat").attr("y", 48).text(`${Math.round(rows[3].a)}% → ${Math.round(rows[3].z)}%`);
  p.append("text").attr("class", "note").attr("y", 92).text("Blue = under 3 months,");
  p.append("text").attr("class", "note").attr("y", 116).text("banned for homes");

  return {
    // 0 = Aug 2019 (lines not yet drawn), 1 = Sept 2026 (each line grows to its 2026 value)
    show(i) {
      const t = d3.transition().duration(i ? 1100 : 300).ease(d3.easeCubicInOut);
      line.transition(t).delay((r, k) => (i ? k * 150 : 0)).attr("x2", i ? R : L).attr("y2", r => (i ? y(r.z) : y(r.a)));
      end.transition(t).delay((r, k) => (i ? k * 150 : 0)).style("opacity", i ? 1 : 0);
      right.interrupt().style("opacity", 0);
      if (i) right.transition().delay((r, k) => 1000 + k * 150).duration(300).style("opacity", 1);
    },
  };
}
