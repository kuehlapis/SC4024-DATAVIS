/* global d3 */
// Chart 19: do the listings read like homes or like rentals? Keyword-based text visualisation (Ch 15), drawn as back-to-back
// bars (Ch 5-1) rather than a word cloud, so word sizes can be compared: share of NYC listings whose description uses each word.
import { svg, showTip, hideTip, onEnter, fmtInt } from "./common.js";

const LONG = ["furnished", "dishwasher", "blueground", "rent"];
const SHORT = ["hotel", "iconic", "broadway", "empire", "suite", "madison"];
const NOTE = { blueground: "a company renting furnished apartments by the month", empire: "as in Empire State Building", madison: "as in Madison Square Garden" };

export function vocab(el, { n_long, n_short, words }) {
  const W = 1200, H = 430;
  const s = svg(el, H, W);
  const byWord = new Map(words.map(w => [w.word, w]));
  const rows = [...LONG, ...SHORT].map((w, i) => ({ ...byWord.get(w), i, block: i < LONG.length ? 0 : 1 }));
  const C = 600, GAP = 70;
  const x = d3.scaleLinear([0, 20], [0, 400]);
  const y = i => 96 + i * 30 + (i >= LONG.length ? 30 : 0);

  s.append("text").attr("class", "label").style("font-weight", 600).attr("x", C - GAP).attr("y", 30).attr("text-anchor", "end").text("Short stays (under 30 nights)");
  s.append("text").attr("class", "note").attr("x", C - GAP).attr("y", 54).attr("text-anchor", "end").text(`${fmtInt(n_short)} listings`);
  s.append("text").attr("class", "label").style("font-weight", 600).attr("x", C + GAP).attr("y", 30).text("30+ nights");
  s.append("text").attr("class", "note").attr("x", C + GAP).attr("y", 54).text(`${fmtInt(n_long)} listings`);
  s.append("text").attr("class", "annotation").attr("x", C).attr("y", 78).attr("text-anchor", "middle").text("▼ read like rentals");
  s.append("text").attr("class", "annotation").attr("x", C).attr("y", y(LONG.length) - 14).attr("text-anchor", "middle").text("▼ read like hotels");

  const row = s.append("g").selectAll("g").data(rows).join("g").attr("transform", d => `translate(0,${y(d.i)})`)
    .on("mousemove", (e, d) => showTip(e, `<b>“${d.word}”</b>${NOTE[d.word] ? ` (${NOTE[d.word]})` : ""}<br>in ${d.long}% of 30+ night listings<br>in ${d.short}% of short stays`))
    .on("mouseleave", hideTip);
  row.append("text").attr("class", "label").style("font-weight", 600).attr("x", C).attr("y", 6).attr("text-anchor", "middle").text(d => d.word);
  const left = row.append("rect").attr("y", -11).attr("height", 22).attr("rx", 3).style("fill", "var(--series-1)");
  const right = row.append("rect").attr("x", C + GAP).attr("y", -11).attr("height", 22).attr("rx", 3).style("fill", "var(--series-2)");
  const lv = row.append("text").attr("class", "note").attr("y", 6).attr("text-anchor", "end").attr("x", d => C - GAP - x(d.short) - 8).text(d => `${d.short}%`);
  const rv = row.append("text").attr("class", "note").attr("y", 6).attr("x", d => C + GAP + x(d.long) + 8).text(d => `${d.long}%`);

  onEnter(el, () => {
    left.interrupt().attr("x", C - GAP).attr("width", 0).transition().delay(d => 200 + d.i * 80).duration(600).attr("x", d => C - GAP - x(d.short)).attr("width", d => x(d.short));
    right.interrupt().attr("width", 0).transition().delay(d => 200 + d.i * 80).duration(600).attr("width", d => x(d.long));
    lv.interrupt().style("opacity", 0).transition().delay(d => 800 + d.i * 80).style("opacity", 1);
    rv.interrupt().style("opacity", 0).transition().delay(d => 800 + d.i * 80).style("opacity", 1);
  });
}
