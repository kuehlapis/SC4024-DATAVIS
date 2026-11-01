/* global d3 */
// Charts 4, 5, 8: NYC maps. Hexagon density (SVG, zoomable); dot maps on canvas (up to 49k points).
import { svg, token, showTip, hideTip, onEnter, fmtInt, fmtMonth, parseMonth } from "./common.js";

const fitTo = (geo, w, h, pad = 10) => d3.geoMercator().fitExtent([[pad, pad], [w - pad, h - pad]], geo);

// Chart 4
export function density(el, geo, points, boroughs) {
  const W = 1200, H = 450;
  const s = svg(el, H, W);
  const projection = fitTo(geo, 760, H);
  const path = d3.geoPath(projection);
  const zoomable = s.append("g");
  zoomable.append("g").selectAll("path").data(geo.features).join("path").attr("class", "area").attr("d", path);
  const hex = d3.hexbin().radius(6).extent([[0, 0], [760, H]]);
  const bins = hex(points.map(([lon, lat]) => projection([lon, lat])));
  const breaks = [3, 10, 25, 50, 100, 200];
  const ramp = ["--seq-150", "--seq-250", "--seq-350", "--seq-450", "--seq-550", "--seq-600", "--seq-700"].map(t => `var(${t})`);
  const colour = d3.scaleThreshold(breaks, ramp);
  zoomable.append("g").selectAll("path").data(bins).join("path").attr("class", "hex")
    .attr("d", d => `M${d.x},${d.y}${hex.hexagon()}`).style("fill", d => colour(d.length))
    .on("mousemove", (e, d) => showTip(e, `<b>${fmtInt(d.length)}</b> listings in this hexagon<br>(about 300 m across)`))
    .on("mouseleave", hideTip);
  zoomable.append("g").selectAll("path").data(geo.features).join("path").attr("class", "area-line").attr("d", path);
  // borough names and shares on the map itself, so where the listings are reads from the chart, not the caption
  const total = d3.sum(Object.values(boroughs), b => b.n);
  const nudge = { Manhattan: [-28, 10, "end"], Brooklyn: [6, 26, "middle"], Queens: [34, 6, "middle"], Bronx: [0, -14, "middle"] };
  zoomable.append("g").style("pointer-events", "none").selectAll("text").data(d3.groups(geo.features, f => f.properties.neighbourhood_group)).join("text")
    .attr("class", "label halo").style("font-weight", 600)
    .each(function ([name, features]) {
      const [x, y] = projection(d3.geoCentroid({ type: "FeatureCollection", features }));
      const [dx, dy, anchor] = nudge[name] ?? [0, 0, "middle"];
      d3.select(this).attr("x", x + dx).attr("y", y + dy).attr("text-anchor", anchor).text(`${name} ${Math.round((100 * boroughs[name].n) / total)}%`);
    });
  s.call(d3.zoom().scaleExtent([1, 8]).translateExtent([[0, 0], [760, H]]).extent([[0, 0], [760, H]])
    .on("zoom", e => zoomable.attr("transform", e.transform)));

  const lg = s.append("g").attr("transform", "translate(700,80)");
  lg.append("text").attr("class", "legend-title").text("Listings per hexagon (Sept 2026)");
  const labels = ["1", "3", "10", "25", "50", "100", "200+"];
  const row = lg.selectAll(".row").data(ramp).join("g").attr("class", "row").attr("transform", (d, i) => `translate(${i * 60},16)`);
  row.append("rect").attr("width", 58).attr("height", 16).style("fill", d => d);
  row.append("text").attr("y", 40).text((d, i) => labels[i]);
  lg.append("text").attr("class", "note").attr("y", 100).text(`${fmtInt(points.length)} listings · scroll to zoom, drag to pan`);
}

// canvas sized for the device so dots stay crisp; drawing uses CSS pixels
function canvas(el, w, h) {
  const dpr = window.devicePixelRatio || 1;
  const c = d3.select(el).append("canvas").attr("class", "map-canvas").attr("width", w * dpr).attr("height", h * dpr).node();
  const ctx = c.getContext("2d");
  ctx.scale(dpr, dpr);
  return ctx;
}

function drawBase(ctx, path, geo, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.beginPath();
  path(geo);
  ctx.fillStyle = token("--surface-2");
  ctx.fill();
  ctx.strokeStyle = token("--gridline");
  ctx.lineWidth = 0.6;
  ctx.stroke();
}

function drawDots(ctx, xy, flags, colours, alpha, size = 1.6) {
  for (const [flag, colour] of colours) {
    ctx.fillStyle = colour;
    ctx.globalAlpha = alpha;
    for (let i = 0; i < flags.length; i++) if (flags[i] === flag) ctx.fillRect(xy[2 * i] - size / 2, xy[2 * i + 1] - size / 2, size, size);
  }
  ctx.globalAlpha = 1;
}

function project(projection, pts, col) {
  const xy = new Float32Array(pts.length * 2), flags = new Uint8Array(pts.length);
  pts.forEach((p, i) => {
    [xy[2 * i], xy[2 * i + 1]] = projection([p[0], p[1]]);
    flags[i] = p[col];
  });
  return { xy, flags };
}

// Chart 5: crossfades between snapshots when the shared slider moves
export function dotMap(el, geo, snapshots) {
  const W = 620, H = 680;
  const ctx = canvas(el, W, H);
  const projection = fitTo(geo, W, H);
  const path = d3.geoPath(projection, ctx);
  const layers = Object.fromEntries(Object.entries(snapshots).map(([date, pts]) => [date, project(projection, pts, 2)]));
  const colours = () => [[0, token("--series-1")], [1, token("--series-2")]];
  let current = null, timer = null;
  return {
    show(date) {
      const from = current, to = layers[date];
      current = to;
      timer?.stop();
      timer = d3.timer(t => {
        const k = Math.min(1, t / 700);
        drawBase(ctx, path, geo, W, H);
        if (from && from !== to) drawDots(ctx, from.xy, from.flags, colours(), 0.5 * (1 - k));
        drawDots(ctx, to.xy, to.flags, colours(), 0.5 * (from && from !== to ? k : 1));
        if (k === 1) timer.stop();
      });
    },
  };
}

// Chart 8: every 2019 listing; the ones gone by 2026 fade, the survivors light up
export function survivalMap(el, geo, pts2019, summary) {
  const W = 1200, H = 480;
  const ctx = canvas(el, W, H);
  const projection = fitTo(geo, 760, H);
  const path = d3.geoPath(projection, ctx);
  const { xy, flags } = project(projection, pts2019, 3);
  let timer = null;
  function play() {
    timer?.stop();
    const blue = d3.color(token("--series-1")), muted = d3.color(token("--text-muted")), orange = d3.color(token("--series-2"));
    const last = summary.points.at(-1);
    timer = d3.timer(t => {
      const k = d3.easeCubicInOut(Math.max(0, Math.min(1, (t - 800) / 2200)));
      drawBase(ctx, path, geo, W, H);
      // the 85% that are gone stay clearly visible and the survivors stay small, so the loss reads first (Kosslyn: salience)
      drawDots(ctx, xy, flags, [[0, d3.interpolateRgb(blue, muted)(k)]], 0.5);
      drawDots(ctx, xy, flags, [[1, d3.interpolateRgb(blue, orange)(k)]], 0.5 + 0.35 * k, 1.4);
      ctx.globalAlpha = k;
      ctx.fillStyle = token("--text-primary");
      ctx.font = "600 72px Inter, system-ui, sans-serif";
      ctx.fillText(`${Math.round(last.alive)}%`, 820, 200);
      ctx.fillStyle = token("--text-secondary");
      ctx.font = "26px Inter, system-ui, sans-serif";
      [`${fmtInt(summary.survivors)} of ${fmtInt(summary.cohort)} listings`, `from July 2019 are still listed`, `in ${fmtMonth(parseMonth(last.date))}`]
        .forEach((line, i) => ctx.fillText(line, 820, 248 + i * 36));
      ctx.globalAlpha = 1;
      if (k === 1) timer.stop();
    });
  }
  d3.select(ctx.canvas).attr("role", "img")
    .attr("aria-label", `${fmtInt(summary.survivors)} of ${fmtInt(summary.cohort)} July 2019 listings are still listed (${summary.points.at(-1).alive}%)`);
  onEnter(el, play);
  return { play };
}
