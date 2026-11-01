/* global d3 */
// Chart 11: who is left in Singapore? Squarified treemaps (Ch 12) of the 2026 listings: one panel per stay band, blocks =
// kind of place, labelled directly. Click a panel to drill down to its property types (Ch 8.2: abstract / elaborate).
import { svg, showTip, hideTip, fmtInt } from "./common.js";

const KINDS = new Map([
  ["Hotel, hostel or guesthouse", ["Hotels & hostels", "var(--series-1)", "#fff"]],
  ["Serviced apartment", ["Serviced apartments", "var(--seq-250)", "#0b0b0b"]],
  ["Home (flat, condo or house)", ["Homes", "var(--series-2)", "#fff"]],
]);
const PANELS = [
  ["Under a week", "Mostly hotels and serviced apartments"],
  ["3 months +", "Mostly homes"],
];
const W = 1200, H = 430, TOP = 76, BOTTOM = 30, GAP = 40;

export function treemap(el, data) {
  const s = svg(el, H, W);
  const layer = s.append("g");
  const band = name => data.children.find(c => c.name === name);
  const thin = data.children.find(c => !PANELS.some(([p]) => p === c.name));
  let focus = null;

  // one panel: a squarified treemap of `node` inside [x0, x1]; blocks = kinds of place, or property types when drilled in
  function panel(g, node, x0, x1, title, sub, drilled) {
    const root = d3.hierarchy(node).sum(d => d.value ?? 0).sort((a, b) => b.value - a.value);
    d3.treemap().tile(d3.treemapSquarify).size([x1 - x0, H - TOP - BOTTOM]).paddingInner(3).round(true)(root);
    const p = g.append("g").attr("transform", `translate(${x0},0)`);
    p.append("text").attr("class", "label").style("font-weight", 600).attr("y", 26).text(`${title} · ${fmtInt(root.value)} listings`);
    p.append("text").attr("class", "note").attr("y", 54).text(sub);
    const cells = drilled ? root.leaves() : root.children;
    const kind = d => KINDS.get(drilled ? d.parent.data.name : d.data.name);
    const cell = p.append("g").attr("transform", `translate(0,${TOP})`).selectAll("g").data(cells).join("g")
      .attr("transform", d => `translate(${d.x0},${d.y0})`).style("cursor", "pointer")
      .on("click", () => { hideTip(); draw(drilled ? null : title); })
      .on("mousemove", (e, d) => showTip(e, `<b>${drilled ? d.data.name : kind(d)[0]}</b><br>${fmtInt(d.value)} listings · ${Math.round((d.value / root.value) * 100)}% of ${title}` +
        `<br><i>${drilled ? "Click to go back" : "Click to see property types"}</i>`))
      .on("mouseleave", hideTip);
    cell.append("rect").attr("rx", 4).attr("width", d => d.x1 - d.x0).attr("height", d => d.y1 - d.y0).style("fill", d => kind(d)[1]);
    const w = d => d.x1 - d.x0, h = d => d.y1 - d.y0, roomy = d => w(d) > 120 && h(d) > 60;
    const name = d => (drilled ? d.data.name : kind(d)[0]);
    const pct = d => `${Math.round((d.value / root.value) * 100)}%`;
    // name + share where both fit; share alone in smaller blocks
    cell.filter(roomy).append("text").attr("class", "cell-label").attr("x", 10).attr("y", 26).style("fill", d => kind(d)[2])
      .text(d => { const max = Math.floor((w(d) - 16) / 10); return name(d).length > max ? name(d).slice(0, max - 1) + "…" : name(d); });
    cell.filter(roomy).append("text").attr("class", "cell-value").attr("x", 10).attr("y", 56).style("fill", d => kind(d)[2]).text(pct);
    cell.filter(d => !roomy(d) && w(d) > 46 && h(d) > 30).append("text").attr("class", "cell-label").attr("x", 8).attr("y", 24)
      .style("fill", d => kind(d)[2]).text(pct);
  }

  function draw(title) {
    focus = title;
    const g = layer.append("g").style("opacity", 0);
    if (title) {
      panel(g, band(title), 0, W, title, "By property type · click to go back", true);
    } else {
      // the two bands hold almost the same number of listings, so equal panels keep box area comparable across them
      const half = (W - GAP) / 2;
      panel(g, band(PANELS[0][0]), 0, half, ...PANELS[0], false);
      panel(g, band(PANELS[1][0]), half + GAP, W, ...PANELS[1], false);
    }
    g.append("text").attr("class", "note").attr("y", H - 4)
      .text(`Box area = listings. ${thin ? `Not shown: ${thin.name} (${fmtInt(d3.hierarchy(thin).sum(d => d.value ?? 0).value)} listings). ` : ""}Click a panel for property types.`);
    layer.selectAll(":scope > g").filter(function () { return this !== g.node(); }).transition().duration(250).style("opacity", 0).remove();
    g.transition().delay(120).duration(450).style("opacity", 1);
  }

  draw(null);
  return { toggle: () => draw(focus ? null : PANELS[0][0]) };
}
