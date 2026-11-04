/* global d3 */
// Chart 9: how fast the July 2019 NYC listings disappeared. 100% stacked bars (Ch 5-2), one per snapshot: still listed at
// 30+ nights, still listed with shorter stays, gone. A dashed line joins the tops of the listed parts (Gestalt connectedness).
import { svg, showTip, hideTip, onEnter, parseMonth, fmtInt } from "./common.js";

const fmtLong = d3.timeFormat("%B %Y");
const LAWS = [["Law passed", "Jan 2022"], ["Enforced", "Sep 2023"]]; // the law step that falls between each pair of snapshots
const BAR = 150;

export function survival(el, data) {
  const W = 1200, H = 450;
  const s = svg(el, H, W);
  const y = d3.scaleLinear([0, 100], [H - 30, 120]);
  const bars = data.points.map((p, i) => {
    const segs = [
      { key: "long", from: 0, to: p.min30, fill: "var(--series-2)", name: "still listed, 30+ nights" },
      { key: "short", from: p.min30, to: p.alive, fill: "var(--series-1)", name: "still listed, shorter stays" },
      { key: "gone", from: p.alive, to: 100, fill: "var(--surface-2)", name: "gone" },
    ];
    return { ...p, i, t: parseMonth(p.date), cx: 190 + i * 410, segs };
  });

  s.append("g").attr("class", "grid").attr("transform", "translate(80,0)")
    .call(d3.axisLeft(y).ticks(4).tickSize(-1060).tickFormat(""));
  s.append("g").attr("class", "axis y").attr("transform", "translate(80,0)")
    .call(d3.axisLeft(y).ticks(4).tickFormat(d => `${d}%`).tickSize(0).tickPadding(10));

  const g = s.append("g").selectAll("g").data(bars).join("g").attr("transform", d => `translate(${d.cx},0)`);
  g.append("text").attr("class", "label").style("font-weight", 600).attr("y", 44).attr("text-anchor", "middle").text(d => fmtLong(d.t));
  const stat = g.append("text").attr("class", "stat").attr("y", 92).attr("text-anchor", "middle").text(d => `${Math.round(d.alive)}%`);
  stat.append("tspan").attr("class", "note").attr("dx", 8).text(d => (d.i ? "still listed" : "listed"));
  const seg = g.selectAll("rect").data(d => d.segs.map(sg => ({ ...sg, bar: d }))).join("rect").attr("class", sg => (sg.key === "gone" ? "gone-seg" : null))
    .attr("x", -BAR / 2).attr("width", BAR).style("fill", sg => sg.fill)
    .on("mousemove", (e, sg) => showTip(e, `<b>${fmtLong(sg.bar.t)}</b><br>${(sg.to - sg.from).toFixed(1)}% of the ${fmtInt(data.cohort)} July 2019 listings: ${sg.name}` +
      `<br>(about ${fmtInt(Math.round(((sg.to - sg.from) / 100) * data.cohort))} listings)`))
    .on("mouseleave", hideTip);
  // value labels inside segments tall enough to hold them
  const val = g.selectAll(".seg-label").data(d => d.segs.filter(sg => sg.key !== "gone" && y(sg.from) - y(sg.to) > 24).map(sg => ({ ...sg, bar: d })))
    .join("text").attr("class", "seg-label").attr("text-anchor", "middle").attr("y", sg => (y(sg.from) + y(sg.to)) / 2 + 7).style("fill", sg => (sg.key === "long" ? "#0b0b0b" : null)).text(sg => `${Math.round(sg.to - sg.from)}%`);

  // dashed line joining the tops of the listed parts: the drop is the speed
  const joins = s.append("g").selectAll("path").data(bars.slice(1)).join("path").attr("class", "join")
    .attr("d", (d, i) => `M${bars[i].cx + BAR / 2},${y(bars[i].alive)}L${d.cx - BAR / 2},${y(d.alive)}`);

  // between bars: how much went, how long it took, and which law step fell in between
  const gaps = bars.slice(1).map((d, i) => {
    const prev = bars[i];
    const mid = (prev.alive + d.alive) / 2; // keep the note clear of the dashed line: below it when the line is high, above when low
    return { ty: mid > 50 ? y(30) : y(mid + 34), cx: (prev.cx + d.cx) / 2, gone: Math.round(prev.alive - d.alive), years: ((d.t - prev.t) / (365.25 * 864e5)).toFixed(1), first: i === 0, law: LAWS[i] };
  });
  const gap = s.append("g").selectAll("g").data(gaps).join("g").attr("transform", d => `translate(${d.cx},${d.ty})`).attr("text-anchor", "middle");
const last = bars.at(-1);
const note = s.append("g");
note.append("text").attr("class", "label").style("font-weight", 600).attr("text-anchor", "middle").attr("x", last.cx).attr("y", y(50)).text("92% of survivors");
note.append("text").attr("class", "note").attr("text-anchor", "middle").attr("x", last.cx).attr("y", y(50) + 18).text("now need 30+ nights");
  gap.append("text").attr("class", "label").style("font-weight", 600).text(d => (d.first ? `${d.gone}% gone` : `${d.gone}% more gone`));
  gap.append("text").attr("class", "note").attr("y", 26).text(d => `in ${d.years} years`);
  gap.append("text").attr("class", "annotation").attr("y", 60).text(d => `${d.law[0]} · ${d.law[1]}`);

  onEnter(el, () => {
    // staged (Heer & Robertson): bars rise one snapshot at a time, then the joining line and gap notes appear
    seg.interrupt().attr("y", sg => y(sg.from)).attr("height", 0);
    val.interrupt().style("opacity", 0);
    joins.interrupt().style("opacity", 0);
    gap.interrupt().style("opacity", 0);
    for (const b of bars) {
      const at = 200 + b.i * 1100;
      seg.filter(sg => sg.bar === b).transition().delay(sg => at + (sg.key === "long" ? 0 : sg.key === "short" ? 250 : 500)).duration(500)
        .attr("y", sg => y(sg.to)).attr("height", sg => y(sg.from) - y(sg.to));
      val.filter(sg => sg.bar === b).transition().delay(at + 800).duration(300).style("opacity", 1);
      if (b.i) {
        joins.filter(d => d === b).transition().delay(at + 600).duration(400).style("opacity", 1);
        gap.filter((d, k) => k === b.i - 1).transition().delay(at + 600).duration(400).style("opacity", 1);
      }
    }
  });
}
