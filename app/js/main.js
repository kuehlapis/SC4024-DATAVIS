/* global d3 */
import { rewind, onEnter, parseMonth, fmtMonth, fmtInt } from "./common.js";
import { globe } from "./globe.js";
import { clusters } from "./clusters.js";
import { lorenz } from "./lorenz.js";
import { density, dotMap, survivalMap } from "./nycmap.js";
import { histogram } from "./histogram.js";
import { boroughs } from "./boroughs.js";
import { survival } from "./survival.js";

const load = name => d3.json(`data/${name}`);
const [cities, lorenzData, points, snaps, survivalData, sg, geo] = await Promise.all([
  load("cities.json"), load("nyc_lorenz.json"), load("nyc_points.json"), load("nyc_snapshots.json"),
  load("nyc_survival.json"), load("sg_snapshots.json"), load("nyc_neighbourhoods.geojson").then(rewind),
]);
const $ = id => document.getElementById(id);
const scrollTo = id => () => $(id).scrollIntoView({ behavior: "smooth" });

// Chart 1 (click New York / Singapore to jump to their scenes)
const world = await globe($("c1"), cities.cities, { onPick: new Map([["new-york-city", scrollTo("s-nyc")], ["singapore", scrollTo("s-sg")]]) });
d3.selectAll("#encode button").on("click", function () {
  d3.selectAll("#encode button").attr("aria-pressed", "false");
  this.setAttribute("aria-pressed", "true");
  world.encode(this.dataset.mode);
});

clusters($("c2"), cities);
density($("c4"), geo, points["2026-09"]);

// Charts 5-7: one slider drives the map, the histogram and the borough lines (linked views)
const map = dotMap($("c5"), geo, points);
const nycHist = histogram($("c6"), { w: 620, h: 280, top: 45, legal: 30, ticks: [1, 7, 14, 30, 45], yMax: d3.max(snaps, d => d3.max(d.hist)) * 1.15 });
const lines = boroughs($("c7"), snaps);
const slider = $("slider");
d3.select("#slider-labels").selectAll("span").data(snaps).join("span")
  .text(d => fmtMonth(parseMonth(d.date)) + (d.date === "2024-01" ? "*" : ""));
function setSnapshot(i) {
  const d = snaps[i];
  slider.value = i;
  map.show(d.date);
  nycHist.update(d.hist, i ? snaps[i - 1].hist : null);
  lines.show(d.date);
  $("nyc-count").textContent = `${fmtInt(d.n)} listings · ${Math.round(d.min30)}% require 30+ nights`;
}
slider.max = snaps.length - 1;
slider.addEventListener("input", () => setSnapshot(+slider.value));
let playing = null;
$("play").addEventListener("click", () => {
  clearInterval(playing);
  let i = 0;
  setSnapshot(i);
  playing = setInterval(() => (++i < snaps.length ? setSnapshot(i) : clearInterval(playing)), 2400);
});
setSnapshot(0);

survivalMap($("c8"), geo, points["2019-07"], survivalData);
survival($("c9"), survivalData);
lorenz($("c3"), lorenzData);

// Chart 10: Singapore before and after, played on entry
const sgHist = histogram($("c10"), {
  top: 120, legal: 90, ticks: [1, 7, 14, 30, 60, 90, 120], yMax: d3.max(sg, d => d3.max(d.hist)) * 1.15,
  band: [30, 89, `30–89 nights: ${sg[0].gap}% → ${sg[1].gap}% of listings`],
});
function setSg(i) {
  sgHist.update(sg[i].hist, i ? sg[0].hist : null);
  d3.selectAll("#sg-toggle button").attr("aria-pressed", (d, j) => String(j === i));
  $("sg-count").textContent = `${fmtMonth(parseMonth(sg[i].date))}: ${fmtInt(sg[i].n)} listings`;
}
d3.selectAll("#sg-toggle button").on("click", (e) => setSg(+e.currentTarget.dataset.i));
let sgTimer = null;
onEnter($("c10"), () => { clearTimeout(sgTimer); setSg(0); sgTimer = setTimeout(() => setSg(1), 2200); });

// keyboard stepping between scenes (for recording)
const scenes = [...document.querySelectorAll("section")];
addEventListener("keydown", e => {
  if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp"].includes(e.key) || e.target === slider) return;
  e.preventDefault();
  const now = scenes.findIndex(s => s.getBoundingClientRect().top > -innerHeight / 2);
  const next = Math.max(0, Math.min(scenes.length - 1, now + (e.key.endsWith("Down") ? 1 : -1)));
  scenes[next].scrollIntoView({ behavior: "smooth" });
});
