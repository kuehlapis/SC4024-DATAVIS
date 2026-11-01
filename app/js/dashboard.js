/* global d3 */
// Chart 20: closing dashboard (Ch 14; Few: one screen, no clutter). Three takeaways, each a key number with a mini chart
// drawn from the same data as the full charts: share at the legal line (17), survival bars (9), Lorenz curves (3).
import { svg } from "./common.js";

const W = 340, H = 150;

export function dashboard({ rulebook, survival, lorenz }) {
  // 1 · rules leave fingerprints: share of listings right at each city's legal minimum (chart 17)
  {
    const s = svg(document.getElementById("d1"), H, W);
    const rows = rulebook.aligned;
    const y = d3.scaleBand(rows.map(r => r.city), [4, H - 4]).padding(0.25);
    const x = d3.scaleLinear([0, 100], [110, W - 50]);
    const g = s.selectAll("g").data(rows).join("g").attr("transform", r => `translate(0,${y(r.city)})`);
    g.append("text").attr("class", "note").attr("x", 100).attr("y", y.bandwidth() / 2 + 6).attr("text-anchor", "end").text(r => r.city);
    g.append("rect").attr("x", x(0)).attr("width", r => x(r.at_law) - x(0)).attr("height", y.bandwidth()).attr("rx", 2).style("fill", "var(--series-2)");
    g.append("text").attr("class", "note").attr("x", r => x(r.at_law) + 6).attr("y", y.bandwidth() / 2 + 6).text(r => `${Math.round(r.at_law)}%`);
  }
  // 2 · strict rules shrink markets: 2019 listings still listed
  {
    const s = svg(document.getElementById("d2"), H, W);
    const x = d3.scaleBand(survival.points.map(p => p.date), [20, W - 20]).padding(0.35);
    const y = d3.scaleLinear([0, 100], [H - 26, 8]);
    const g = s.selectAll("g").data(survival.points).join("g").attr("transform", p => `translate(${x(p.date)},0)`);
    g.append("rect").attr("width", x.bandwidth()).attr("y", y(100)).attr("height", y(0) - y(100)).style("fill", "var(--surface-2)");
    g.append("rect").attr("width", x.bandwidth()).attr("y", p => y(p.alive)).attr("height", p => y(0) - y(p.alive)).style("fill", "var(--series-2)");
    g.append("text").attr("class", "note").attr("x", x.bandwidth() / 2).attr("y", H - 6).attr("text-anchor", "middle").text(p => p.date.slice(0, 4));
  }
  // 3 · ordinary hosts didn't come back: first and last Lorenz curves
  {
    const s = svg(document.getElementById("d3"), H, W);
    const n = lorenz[0].curve.length - 1;
    const x = d3.scaleLinear([0, 1], [90, 220]), y = d3.scaleLinear([0, 1], [H - 10, 10]);
    const line = d3.line().x((v, i) => x(i / n)).y(v => y(v));
    s.append("path").attr("class", "reference").attr("d", `M${x(0)},${y(0)}L${x(1)},${y(1)}`);
    [[lorenz[0], "--seq-250", "2019"], [lorenz.at(-1), "--seq-700", "2026"]].forEach(([d, c, label], i) => {
      s.append("path").attr("class", "curve").style("stroke", `var(${c})`).attr("d", line(d.curve));
      s.append("text").attr("class", "note").attr("x", 232).attr("y", 60 + i * 26).text(`${label}: ${d.gini.toFixed(2)}`);
    });
  }
}
