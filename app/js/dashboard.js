/* global d3 */
// Chart 20: closing dashboard (Ch 14; Few: one screen, no clutter). Three takeaways, each a headline, a key number and a
// mini chart drawn from the same data as the full charts: share at the legal line (17), survival (9), host concentration (3).
// Every mini chart labels its own values, so none needs an axis.
import { svg } from "./common.js";

const W = 340, H = 210;

// labelled columns: one per date, value printed on top, a faint 100% track behind
function columns(el, pts, fill) {
  const s = svg(el, H, W);
  const x = d3.scaleBand(pts.map(p => p.label), [16, W - 16]).padding(0.3);
  const y = d3.scaleLinear([0, 100], [H - 30, 28]);
  const g = s.selectAll("g").data(pts).join("g").attr("transform", p => `translate(${x(p.label)},0)`);
  g.append("rect").attr("width", x.bandwidth()).attr("y", y(100)).attr("height", y(0) - y(100)).attr("rx", 3).style("fill", "var(--surface-2)");
  g.append("rect").attr("width", x.bandwidth()).attr("y", p => y(p.v)).attr("height", p => y(0) - y(p.v)).attr("rx", 3).style("fill", fill);
  g.append("text").attr("class", "label").style("font-weight", 600).attr("x", x.bandwidth() / 2).attr("y", p => y(p.v) - 8)
    .attr("text-anchor", "middle").text(p => `${Math.round(p.v)}%`);
  g.append("text").attr("class", "note").attr("x", x.bandwidth() / 2).attr("y", H - 6).attr("text-anchor", "middle").text(p => p.label);
}

export function dashboard({ rulebook, survival, lorenz }) {
  // 1 · rules leave fingerprints: lollipops, share of all listings right at each city's legal minimum (chart 17)
  {
    const s = svg(document.getElementById("d1"), H, W);
    const rows = [...rulebook.aligned].sort((a, b) => b.at_law - a.at_law);
    const y = d3.scaleBand(rows.map(r => r.city), [10, H - 10]).padding(0.28);
    const x = d3.scaleLinear([0, 100], [110, W - 50]);
    const g = s.selectAll("g").data(rows).join("g").attr("transform", r => `translate(0,${y(r.city) + y.bandwidth() / 2})`);
    g.append("text").attr("class", "note").attr("x", 100).attr("y", 6).attr("text-anchor", "end").text(r => r.city);
    g.append("line").attr("x1", x(0)).attr("x2", x(100)).style("stroke", "var(--surface-2)").style("stroke-width", 2);
    g.append("line").attr("x1", x(0)).attr("x2", r => x(r.at_law)).style("stroke", "var(--series-2)").style("stroke-width", 3);
    g.append("circle").attr("cx", r => x(r.at_law)).attr("r", 7).style("fill", "var(--series-2)");
    g.append("text").attr("class", "note").style("fill", "var(--text-primary)").attr("x", r => x(r.at_law) + 13).attr("y", 6).text(r => `${Math.round(r.at_law)}%`);
  }
  // 2 · waffle: 100 squares = New York's July 2019 listings (chart 9)
  {
    const s = svg(document.getElementById("d2"), H, W);
    const [, mid, end] = survival.points.map(p => Math.round(p.alive)); // 100, 32, 15
    const cell = 14, gap = 3, x0 = 8, y0 = 14;
    const kind = i => (i < end ? 0 : i < mid ? 1 : 2);
    const fills = ["var(--series-2)", "color-mix(in srgb, var(--series-2) 35%, var(--surface-2))", "var(--surface-2)"];
    s.selectAll("rect").data(d3.range(100)).join("rect")
      .attr("x", i => x0 + (i % 10) * (cell + gap)).attr("y", i => y0 + Math.floor(i / 10) * (cell + gap))
      .attr("width", cell).attr("height", cell).attr("rx", 2).style("fill", i => fills[kind(i)]);
    const lg = s.append("g").attr("transform", `translate(${x0 + 10 * (cell + gap) + 14},${y0 + 14})`);
    [[fills[0], `${end} still listed`], [fills[1], `${mid - end} lasted to 2023`], [fills[2], `${100 - mid} gone by 2023`]].forEach(([f, t], i) => {
      lg.append("rect").attr("y", i * 34 - 13).attr("width", 14).attr("height", 14).attr("rx", 2).style("fill", f)
        .style("stroke", i === 2 ? "var(--text-muted)" : "none");
      lg.append("text").attr("class", "note").style("font-size", "15px").attr("x", 22).attr("y", i * 34).text(t);
    });
    lg.append("text").attr("class", "note").style("font-size", "15px").attr("y", 3 * 34 + 6).text("1 square = 1%");
  }
  // 3 · line on a real time axis: share of listings run by single-listing hosts (chart 3); snapshots are unevenly spaced
  {
    const s = svg(document.getElementById("d3"), H, W);
    const pts = lorenz.map(d => ({ t: d3.timeParse("%Y-%m")(d.date), v: d.single }));
    const x = d3.scaleTime([new Date(2019, 0, 1), new Date(2027, 0, 1)], [30, W - 20]);
    const y = d3.scaleLinear([0, 100], [H - 30, 14]);
    s.append("g").attr("class", "grid").attr("transform", `translate(${x.range()[0]},0)`)
      .call(d3.axisLeft(y).tickValues([0, 50, 100]).tickSize(x.range()[0] - x.range()[1]).tickFormat(""));
    s.append("g").attr("class", "axis").attr("transform", `translate(0,${H - 30})`)
      .call(d3.axisBottom(x).ticks(d3.timeYear.every(1)).tickFormat(d => (d.getFullYear() % 2 ? d.getFullYear() : "")).tickSizeOuter(0));
    s.append("path").datum(pts).attr("d", d3.line().x(p => x(p.t)).y(p => y(p.v)))
      .style("fill", "none").style("stroke", "var(--text-secondary)").style("stroke-width", 3);
    s.selectAll("circle").data(pts).join("circle").attr("cx", p => x(p.t)).attr("cy", p => y(p.v)).attr("r", 6).style("fill", "var(--text-primary)");
    s.selectAll("text.v").data(pts).join("text").attr("class", "label v").style("font-weight", 600).attr("text-anchor", "middle")
      .attr("x", p => x(p.t)).attr("y", (p, i) => (i === 2 ? y(p.v) + 28 : y(p.v) - 14)).text(p => `${Math.round(p.v)}%`); // 2024 sits under its dot, clear of 2023
  }
}
