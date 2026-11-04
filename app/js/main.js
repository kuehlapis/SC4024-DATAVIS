/* global d3 */
import { rewind, onEnter, parseMonth, fmtMonth, fmtInt } from "./common.js";
import { globe } from "./globe.js";
import { clusters } from "./clusters.js";
import { lorenz } from "./lorenz.js";
import { density, dotMap, survivalMap } from "./nycmap.js";
import { histogram } from "./histogram.js";
import { bands } from "./bands.js";
import { treemap } from "./treemap.js";
import { activity } from "./activity.js";
import { scatter } from "./scatter.js";
import { horizon } from "./horizon.js";
import { seasons } from "./seasons.js";
import { violins } from "./violins.js";
import { heatmap, aligned } from "./rulebook.js";
import { parallel } from "./parallel.js";
import { vocab } from "./vocab.js";
import { dashboard } from "./dashboard.js";
import { boroughs } from "./boroughs.js";
import { survival } from "./survival.js";

document.documentElement.classList.add("js");
const $ = id => document.getElementById(id);

// Presenter bar: highlight the act, count scenes, fill the progress line, keep the URL on the current scene
// (so a refresh during recording reopens the same scene). Set up before data loads so text never stays hidden.
const scenes = [...document.querySelectorAll("section")];
let current = 0;
scenes.forEach((s, i) => onEnter(s, () => {
  current = i;
  s.classList.add("in-view");
  document.body.dataset.act = s.dataset.act; // swaps the background photo
  d3.selectAll(".acts a").attr("aria-current", function () { return this.dataset.act === s.dataset.act ? "step" : null; });
  $("scene-count").textContent = `${i + 1} / ${scenes.length}`;
  $("progress").style.width = `${(i / (scenes.length - 1)) * 100}%`;
  history.replaceState(null, "", `#${s.id}`);
}));

// theme: canvases read colours when drawn, so switching reloads the page in the new theme
const dark = getComputedStyle(document.documentElement).colorScheme === "dark";
$("theme").textContent = dark ? "Light" : "Dark";
$("theme").addEventListener("click", () => {
  try { localStorage.setItem("theme", dark ? "light" : "dark"); } catch {}
  location.reload();
});

const load = name => d3.json(`data/${name}`);
const [cities, lorenzData, points, snaps, survivalData, sg, geo, sgTree, active, reviewData, ratingData, rules, words] = await Promise.all([
  load("cities.json"), load("nyc_lorenz.json"), load("nyc_points.json"), load("nyc_snapshots.json"),
  load("nyc_survival.json"), load("sg_snapshots.json"), load("nyc_neighbourhoods.geojson").then(rewind),
  load("sg_treemap.json"), load("activity.json"), load("reviews.json"), load("ratings.json"), load("rulebook.json"), load("vocab.json"),
]);
const scrollTo = id => () => $(id).scrollIntoView({ behavior: "smooth" });

// Chart 1 (click New York / Singapore to jump to their scenes)
const world = await globe($("c1"), cities.cities, { onPick: new Map([["new-york-city", scrollTo("s-nyc")], ["singapore", scrollTo("s-sg")]]) });
d3.selectAll("#encode button").on("click", function () {
  d3.selectAll("#encode button").attr("aria-pressed", "false");
  this.setAttribute("aria-pressed", "true");
  world.encode(this.dataset.mode);
});

clusters($("c2"), cities);
density($("c4"), geo, points["2026-09"], snaps.at(-1).boroughs);

// Charts 5-7: one slider drives the map, the histogram and the borough lines (linked views)
const map = dotMap($("c5"), geo, points);
const survivalFade = survivalMap($("c5"), geo, points["2019-07"], survivalData);
// toggle survival view
const toggleBtn = $("toggle-survival");
let survivalOn = false;
toggleBtn?.addEventListener("click", () => {
  survivalOn = !survivalOn;
  $("c5").classList.toggle("survival", survivalOn);
  $("s-law").classList.toggle("survival-on", survivalOn);
  if (survivalOn) survivalFade.play();
  toggleBtn.textContent = survivalOn ? "Show timeline" : "Show survival";
});
const slider = $("slider");
d3.select("#slider-labels").selectAll("span").data(snaps).join("span")
  .text(d => fmtMonth(parseMonth(d.date)) + (d.date === "2024-01" ? "*" : ""));
function setSnapshot(i) {
  const d = snaps[i];
  slider.value = i;
  if (!survivalOn) map.show(d.date);
  $("nyc-count").textContent = `${fmtInt(d.n)} listings · ${Math.round(d.min30)}% require 30+ nights`;
}
slider.max = snaps.length - 1;
slider.addEventListener("input", () => setSnapshot(+slider.value));
let playing = null;
$("play").addEventListener("click", () => {
  clearInterval(playing);
  let i = 0;
  survivalOn = false;
  $("c5").classList.remove("survival");
  $("s-law").classList.remove("survival-on");
  toggleBtn.textContent = "Show survival";
  setSnapshot(i);
  playing = setInterval(() => (++i < snaps.length ? setSnapshot(i) : clearInterval(playing)), 2400);
});
setSnapshot(0);

survival($("c9"), survivalData);
lorenz($("c3"), lorenzData);

// Chart 10: Singapore before and after, played on entry
const sgBands = bands($("c10"), sg);
function setSg(i) {
  sgBands.show(i);
  d3.selectAll("#sg-toggle button").attr("aria-pressed", (d, j) => String(j === i));
}
d3.selectAll("#sg-toggle button").on("click", (e) => setSg(+e.currentTarget.dataset.i));
let sgTimer = null;
onEnter($("c10"), () => { clearTimeout(sgTimer); setSg(0); sgTimer = setTimeout(() => setSg(1), 2200); });

// Charts 11-20
const whoLeft = treemap($("c11"), sgTree);
aligned($("c17"), rules);
vocab($("c19"), words);
activity($("c12"), active, cities.cities);
scatter($("c-scatter"), { cities: cities.cities });
horizon($("c13"), reviewData);
dashboard({ rulebook: rules, survival: survivalData, lorenz: lorenzData });

// Keyboard for recording: ↑/↓ step scenes, 1–5 jump to an act, Space runs the current scene's main action
const pressOther = sel => document.querySelector(`${sel} button[aria-pressed="false"]`).click();
const actions = {
  "s-world": () => pressOther("#encode"),
  "s-law": () => $("play").click(),
  "s-sg": () => pressOther("#sg-toggle"),
  "s-sg-who": () => whoLeft.toggle(),
};
addEventListener("keydown", e => {
  if (e.target === slider || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === " ") {
    if (e.target.closest?.("button, a") && scenes[current].contains(e.target)) return; // let the focused control act
    e.preventDefault();
    actions[scenes[current].id]?.();
  } else if (["1", "2", "3", "4", "5"].includes(e.key)) {
    document.querySelector(`.acts a[data-act="${e.key}"]`).click();
  } else if (["ArrowDown", "ArrowUp", "PageDown", "PageUp"].includes(e.key)) {
    e.preventDefault();
    const next = Math.max(0, Math.min(scenes.length - 1, current + (e.key.endsWith("Down") ? 1 : -1)));
    scenes[next].scrollIntoView({ behavior: "smooth" });
  }
});
