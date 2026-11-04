/* global d3 */
// Chart 11: who is left in Singapore? Treemaps (Ch 12) of the 2026 listings: one panel per stay band, blocks =
// kind of place, labelled directly. Click to drill down to property types for both bands at once (Ch 8.2: abstract / elaborate).
// Blocks keep fixed positions (hotels left/top-left, serviced apartments bottom-left, homes right) so the bands compare easily.
import { svg, showTip, hideTip, fmtInt } from "./common.js";

const HOTEL = "Hotel, hostel or guesthouse", SERV = "Serviced apartment", HOME = "Home (flat, condo or house)";
const KINDS = new Map([
  [HOTEL, ["Hotels & hostels", "var(--series-1)", "#fff"]],
  [SERV, ["Serviced apartments", "var(--series-4)", "#0b0b0b"]],
  [HOME, ["Homes", "var(--series-2)", "#0b0b0b"]],
]);
const PANELS = [
  ["Under a week", "Mostly hotels and serviced apartments"],
  ["3 months +", "Mostly homes"],
];
// display name: "3 months +" in the data reads as "3 months+"
const show = t => t.replace(" +", "+");
const W = 1200, H = 470, TOP = 76, BOTTOM = 30, GAP = 40, PAD = 3;

// place the three kind blocks of `root` inside w × h.
// "stack": hotels top-left, serviced apartments bottom-left, homes on the right.
// "cols":  hotels | serviced apartments | homes, left to right.
function layoutKinds(root, w, h, mode) {
  const get = k => root.children.find(c => c.data.name === k);
  const hotel = get(HOTEL), serv = get(SERV), home = get(HOME);
  const v = n => n?.value ?? 0;
  const put = (n, x0, y0, x1, y1) => { if (n) Object.assign(n, { x0, y0, x1, y1 }); };
  if (mode === "cols") {
    const a = Math.round(w * v(hotel) / root.value), b = Math.round(w * (v(hotel) + v(serv)) / root.value);
    put(hotel, 0, 0, a - PAD / 2, h);
    put(serv, a + PAD / 2, 0, b - PAD / 2, h);
    put(home, b + PAD / 2, 0, w, h);
  } else {
    const xs = Math.round(w * (v(hotel) + v(serv)) / root.value);
    const ys = Math.round(h * v(hotel) / ((v(hotel) + v(serv)) || 1));
    put(hotel, 0, 0, xs - PAD / 2, ys - PAD / 2);
    put(serv, 0, ys + PAD / 2, xs - PAD / 2, h);
    put(home, xs + PAD / 2, 0, w, h);
  }
}

export function treemap(el, data) {
  const s = svg(el, H, W);
  s.append("defs").append("pattern").attr("id", "homes-hatch").attr("width", 12).attr("height", 12).attr("patternUnits", "userSpaceOnUse").attr("patternTransform", "rotate(45)")
    .append("line").attr("y2", 12).style("stroke", "#fff").style("stroke-opacity", 0.35).style("stroke-width", 3);
  const layer = s.append("g");
  const band = name => data.children.find(c => c.name === name);
  const thin = data.children.find(c => !PANELS.some(([p]) => p === c.name));
  let drilled = false;

  // draw blocks; each cell has absolute x0..y1, `kindOf` gives its kind name, `label` its text
  function cells(p, list, total, bandName, kindOf, label) {
    const kind = d => KINDS.get(kindOf(d));
    const cell = p.selectAll(null).data(list).join("g")
      .attr("transform", d => `translate(${d.x0},${d.y0})`).style("cursor", "pointer")
      .on("click", () => { hideTip(); draw(!drilled); })
      .on("mousemove", (e, d) => showTip(e, `<b>${label(d)}</b><br>${fmtInt(d.value)} listings · ${Math.round((d.value / total) * 100)}% of ${show(bandName)}` +
        `<br><i>${drilled ? "Click to go back" : "Click to see property types"}</i>`))
      .on("mouseleave", hideTip);
    const w = d => Math.max(0, d.x1 - d.x0), h = d => Math.max(0, d.y1 - d.y0), roomy = d => w(d) > 90 && h(d) > 62;
    cell.append("rect").attr("rx", 4).attr("width", w).attr("height", h).style("fill", d => kind(d)[1]);
    // hatch on homes: yellow and orange blocks look alike under deuteranopia (texture as a second cue, Ch 6-3)
    cell.filter(d => kindOf(d) === HOME).append("rect").attr("rx", 4).attr("width", w).attr("height", h).style("fill", "url(#homes-hatch)").style("pointer-events", "none");
    const pct = d => `${Math.round((d.value / total) * 100)}%`;
    const fit = d => { const max = Math.floor((w(d) - 16) / 10); return label(d).length > max ? label(d).slice(0, max - 1) + "…" : label(d); };
    // name + share where both fit; share alone in smaller blocks
    cell.filter(roomy).append("text").attr("class", "cell-label").attr("x", 10).attr("y", 26).style("fill", d => kind(d)[2]).text(fit);
    cell.filter(roomy).append("text").attr("class", "cell-value").attr("x", 10).attr("y", 56).style("fill", d => kind(d)[2]).text(pct);
    cell.filter(d => !roomy(d) && w(d) > 40 && h(d) > 26).append("text").attr("class", "cell-label").attr("x", 8).attr("y", 22)
      .style("fill", d => kind(d)[2]).text(pct);
  }

  // overview: one panel per band, blocks = kinds of place
  function overview(g, node, x0, x1, title, sub) {
    const root = d3.hierarchy(node).sum(d => d.value ?? 0);
    const p = g.append("g").attr("transform", `translate(${x0},0)`);
    p.append("text").attr("class", "label").style("font-weight", 600).attr("y", 26).text(`${show(title)} · ${fmtInt(root.value)} listings`);
    p.append("text").attr("class", "note").attr("y", 54).text(sub);
    layoutKinds(root, x1 - x0, H - TOP - BOTTOM, "stack");
    cells(p.append("g").attr("transform", `translate(0,${TOP})`), root.children, root.value, title,
      d => d.data.name, d => KINDS.get(d.data.name)[0]);
  }

  // drill-down: one full-width band at y0, kind blocks in fixed places, property types squarified inside each
  function detail(g, node, y0, bh, title, mode) {
    const root = d3.hierarchy(node).sum(d => d.value ?? 0);
    const p = g.append("g").attr("transform", `translate(0,${y0})`);
    p.append("text").attr("class", "label").style("font-weight", 600).attr("y", 24)
      .text(`${show(title)} · ${fmtInt(root.value)} listings`);
    layoutKinds(root, W, bh, mode);
    const leaves = [];
    for (const k of root.children) {
      if (k.x1 == null) continue;
      const sub = d3.hierarchy(k.data).sum(d => d.value ?? 0).sort((a, b) => b.value - a.value);
      d3.treemap().tile(d3.treemapSquarify).size([k.x1 - k.x0, k.y1 - k.y0]).paddingInner(2).round(true)(sub);
      for (const l of sub.leaves()) leaves.push({ x0: k.x0 + l.x0, x1: k.x0 + l.x1, y0: k.y0 + l.y0, y1: k.y0 + l.y1, value: l.value, name: l.data.name, kind: k.data.name });
    }
    cells(p.append("g").attr("transform", "translate(0,36)"), leaves, root.value, title, d => d.kind, d => d.name);
  }

  function draw(drill) {
    drilled = drill;
    const g = layer.append("g").style("opacity", 0);
    if (drill) {
      const bh = (H - BOTTOM - 2 * 36 - 24) / 2;
      detail(g, band(PANELS[0][0]), 0, bh, PANELS[0][0], "cols");
      detail(g, band(PANELS[1][0]), 36 + bh + 24, bh, PANELS[1][0], "stack");
    } else {
      // the two bands hold almost the same number of listings, so equal panels keep box area comparable across them
      const half = (W - GAP) / 2;
      overview(g, band(PANELS[0][0]), 0, half, ...PANELS[0]);
      overview(g, band(PANELS[1][0]), half + GAP, W, ...PANELS[1]);
    }
    g.append("text").attr("class", "note").attr("y", H - 4)
      .text(`Box area = listings. ${thin ? `Not shown: ${fmtInt(d3.hierarchy(thin).sum(d => d.value ?? 0).value)} listings with a 1 week – 3 month minimum. ` : ""}` +
        (drill ? "Click any block to go back." : "Click a panel for property types."));
    layer.selectAll(":scope > g").filter(function () { return this !== g.node(); }).transition().duration(250).style("opacity", 0).remove();
    g.transition().delay(120).duration(450).style("opacity", 1);
  }

  draw(false);
  return { toggle: () => draw(!drilled) };
}
