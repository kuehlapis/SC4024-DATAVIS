/* global d3 */
// Chart 13: who did COVID hit hardest? Horizon graph (Ch 9, for many time series in little height): one thin row per city,
// monthly reviews as % of that city's 2019 average. Below 2019 = orange, folded into bands (darker = deeper drop).
import { svg, showTip, hideTip, onEnter, parseMonth, fmtMonth } from "./common.js";

const BANDS = 3, NEG = 100 / BANDS, POS = 50; // a band = a third of the 2019 level below it, 50 points above it

export function horizon(el, { months, index }) {
  const W = 1200, H = 430;
  const s = svg(el, H, W);
  const END = months.indexOf("2023-12") + 1 || months.length; // crop to 2019–2023: the COVID years get the width
  const t = months.slice(0, END).map(parseMonth);
  const series = c => index[c].slice(0, END);
  const low = c => d3.min(index[c].slice(12, 24)); // the 2020 low
  const cities = Object.keys(index).sort((a, b) => low(a) - low(b));
  const x = d3.scaleTime(d3.extent(t), [150, 790]);
  const y = d3.scaleBand(cities, [40, H - 30]).paddingInner(0.12);
  const h = y.bandwidth();

  s.append("g").attr("class", "axis").attr("transform", `translate(0,${H - 28})`)
    .call(d3.axisBottom(x).ticks(d3.timeYear.every(1)).tickFormat(d3.timeFormat("%Y")).tickSizeOuter(0));
  const covid = x(parseMonth("2020-03"));
  s.append("line").attr("class", "law").attr("x1", covid).attr("x2", covid).attr("y1", 30).attr("y2", H - 28);
  s.append("text").attr("class", "annotation").attr("x", covid + 6).attr("y", 26).text("COVID · Mar 2020");
  // the answer to the title: how far each city fell at its 2020 low, as bars
  const left = d3.scaleLinear([0, 25], [840, 1100]); // starts at 0, so bar lengths stay proportional
  s.append("text").attr("class", "axis-title").attr("x", 840).attr("y", 26).text("Left at the 2020 low");

  // each band: how much of the deviation falls inside it, drawn as an area from the row's baseline (mirrored for drops)
  const area = (c, k, sign) => d3.area().curve(d3.curveMonotoneX).x((v, i) => x(t[i])).y0(h)
    .y1(v => {
      const dev = sign < 0 ? Math.max(0, 100 - v) : Math.max(0, v - 100), size = sign < 0 ? NEG : POS;
      return h - (Math.max(0, Math.min(size, dev - k * size)) / size) * h;
    })(series(c));
  const row = s.append("g").selectAll("g").data(cities).join("g").attr("transform", c => `translate(0,${y(c)})`);
  row.append("rect").attr("x", x.range()[0]).attr("width", x.range()[1] - x.range()[0]).attr("height", h).style("fill", "var(--surface-2)");
  const layers = [];
  for (const [sign, fill] of [[-1, "var(--series-2)"], [1, "var(--series-1)"]])
    for (let k = 0; k < BANDS; k++)
      layers.push(row.append("path").attr("d", c => area(c, k, sign)).style("fill", fill).style("fill-opacity", 0.38));
  row.append("text").attr("class", "label").attr("x", 138).attr("y", h / 2 + 6).attr("text-anchor", "end").text(c => c);
  row.append("rect").attr("x", left(0)).attr("y", 2).attr("height", h - 4).attr("rx", 3)
    .attr("width", c => Math.max(3, left(low(c)) - left(0))).style("fill", "var(--text-muted)"); // neutral: not the below/above colours
  row.append("text").attr("class", "label").style("font-weight", 600).attr("x", c => Math.max(left(0) + 3, left(low(c))) + 8).attr("y", h / 2 + 6)
    .text(c => `${Math.round(low(c))}%`);
  row.append("rect").attr("class", "hit").attr("x", x.range()[0]).attr("width", x.range()[1] - x.range()[0]).attr("height", h)
    .on("mousemove", function (e, c) {
      const i = d3.minIndex(t, d => Math.abs(d - x.invert(d3.pointer(e, this)[0])));
      showTip(e, `<b>${c}</b>, ${fmtMonth(t[i])}<br>Reviews: ${Math.round(series(c)[i])}% of the 2019 monthly average`);
    })
    .on("mouseleave", hideTip);


  onEnter(el, () => {
    for (const l of layers) l.interrupt().attr("clip-path", null).style("opacity", 0).transition().delay((c, i) => 200 + i * 60).duration(500).style("opacity", 1);
  });
}
