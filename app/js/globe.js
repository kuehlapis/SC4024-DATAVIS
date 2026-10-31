/* global d3, topojson */
// Chart 1: proportional circles on a rotating globe, nudged apart where they overlap (Dorling-style).
import { svg, GROUPS, groupColour, placeLabels, showTip, hideTip, onEnter, fmtInt } from "./common.js";

const H = 440;
const LAND = "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json";

export async function globe(el, cities, { onPick }) {
  const s = svg(el, H);
  const projection = d3.geoOrthographic().scale(195).translate([430, H / 2]).clipAngle(90).rotate([-20, -30]);
  const path = d3.geoPath(projection);
  const world = await d3.json(LAND);
  const land = topojson.feature(world, world.objects.land);

  s.append("path").datum({ type: "Sphere" }).attr("class", "sphere").attr("d", path);
  const grat = s.append("path").datum(d3.geoGraticule10()).attr("class", "graticule");
  const landPath = s.append("path").datum(land).attr("class", "land");

  // area, not radius, is proportional to listings (lie factor 1)
  const radius = d3.scaleSqrt().domain([0, d3.max(cities, d => d.n)]).range([0, 36]);
  const nodes = cities.map(c => ({ ...c, r: radius(c.n), grow: 0 })).sort((a, b) => b.n - a.n);
  nodes.forEach((d, i) => (d.delay = i * 140));
  const ramp = ["--seq-200", "--seq-300", "--seq-400", "--seq-500", "--seq-600", "--seq-700"].map(t => `var(${t})`);
  const bySize = d3.scaleQuantize().domain([0, d3.max(cities, d => d.n)]).range(ramp);
  let mode = "group";
  const fill = d => (mode === "group" ? groupColour(d.group) : bySize(d.n));
  const tipHtml = d => `<b>${d.city}</b><br>${fmtInt(d.n)} listings<br>Group: ${GROUPS.find(g => g.key === d.group).label}` +
    (onPick.has(d.slug) ? "<br><i>Click to open its scene</i>" : "");

  const leaders = s.append("g").selectAll("line").data(nodes).join("line").attr("class", "leader");
  const anchors = s.append("g").selectAll("circle").data(nodes).join("circle").attr("class", "anchor").attr("r", 2.5);
  const dots = s.append("g").selectAll("circle").data(nodes).join("circle").attr("class", "city")
    .style("fill", fill)
    .on("mouseenter", (e, d) => { spinning = false; showTip(e, tipHtml(d)); })
    .on("mousemove", (e, d) => showTip(e, tipHtml(d)))
    .on("mouseleave", () => { hideTip(); spinning = true; })
    .on("click", (e, d) => onPick.get(d.slug)?.());
  const labels = s.append("g").selectAll("text").data(nodes).join("text").attr("class", "label halo").text(d => d.city);

  function relax(vis) {
    for (let k = 0; k < 40; k++) {
      for (let i = 0; i < vis.length; i++) {
        for (let j = i + 1; j < vis.length; j++) {
          const a = vis[i], b = vis[j];
          const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1e-3;
          const gap = a.r * a.grow + b.r * b.grow + 3 - dist;
          if (gap > 0) {
            const ux = dx / dist, uy = dy / dist;
            a.x -= (ux * gap) / 2; a.y -= (uy * gap) / 2;
            b.x += (ux * gap) / 2; b.y += (uy * gap) / 2;
          }
        }
      }
    }
  }

  function frame() {
    const [lambda, phi] = projection.rotate();
    const centre = [-lambda, -phi];
    for (const d of nodes) {
      d.visible = d3.geoDistance([d.lon, d.lat], centre) < Math.PI / 2 - 0.08;
      [d.x0, d.y0] = projection([d.lon, d.lat]);
      d.x = d.x0; d.y = d.y0;
    }
    relax(nodes.filter(d => d.visible && d.grow > 0));
    grat.attr("d", path);
    landPath.attr("d", path);
    const on = d => d.visible && d.grow > 0;
    dots.attr("cx", d => d.x).attr("cy", d => d.y).attr("r", d => (on(d) ? d.r * d.grow : 0));
    anchors.attr("cx", d => d.x0).attr("cy", d => d.y0).attr("display", d => (on(d) && Math.hypot(d.x - d.x0, d.y - d.y0) > d.r * d.grow ? null : "none"));
    leaders.attr("x1", d => d.x0).attr("y1", d => d.y0).attr("x2", d => d.x).attr("y2", d => d.y).attr("display", d => (on(d) ? null : "none"));
    // clickable cities (New York, Singapore) are labelled first so they never lose their name
    const placed = new Map(placeLabels(nodes.filter(on).sort((a, b) => onPick.has(b.slug) - onPick.has(a.slug)).map(d => ({ id: d.slug, x: d.x, y: d.y, r: d.r * d.grow, text: d.city }))).map(l => [l.id, l.label]));
    labels.each(function (d) {
      const l = placed.get(d.slug);
      d3.select(this).attr("display", l ? null : "none").attr("x", l?.x).attr("y", l?.y).attr("text-anchor", l?.anchor);
    });
  }

  let spinning = true, active = false, start = 0;
  s.call(d3.drag()
    .on("start", () => (spinning = false))
    .on("drag", e => {
      const [lambda, phi] = projection.rotate();
      projection.rotate([lambda + e.dx * 0.3, Math.max(-70, Math.min(70, phi - e.dy * 0.3))]);
    })
    .on("end", () => (spinning = true)));

  d3.timer(() => {
    if (!active) return;
    const t = performance.now() - start;
    for (const d of nodes) d.grow = d3.easeCubicOut(Math.max(0, Math.min(1, (t - d.delay) / 700)));
    if (spinning) projection.rotate([projection.rotate()[0] + 0.12, projection.rotate()[1]]);
    frame();
  });
  onEnter(el, () => { active = true; start = performance.now(); }, () => (active = false));

  // legend: colour groups + nested size circles
  const lg = s.append("g").attr("transform", "translate(820,60)");
  const colourKey = lg.append("g");
  function drawKey() {
    colourKey.selectAll("*").remove();
    if (mode === "group") {
      colourKey.append("text").attr("class", "legend-title").text("Regulation group (found by k-means)");
      const row = colourKey.selectAll("g").data(GROUPS).join("g").attr("transform", (d, i) => `translate(0,${30 + i * 30})`);
      row.append("circle").attr("cx", 8).attr("cy", -6).attr("r", 8).style("fill", d => `var(${d.colour})`);
      row.append("text").attr("x", 26).text(d => d.label);
    } else {
      colourKey.append("text").attr("class", "legend-title").text("Listings (darker = more)");
      const row = colourKey.selectAll("g").data(ramp).join("g").attr("transform", (d, i) => `translate(${i * 36},14)`);
      row.append("rect").attr("width", 34).attr("height", 14).style("fill", d => d);
      colourKey.append("text").attr("y", 50).text("0");
      colourKey.append("text").attr("x", 216).attr("y", 50).attr("text-anchor", "end").text(`${Math.round(bySize.domain()[1] / 1000)}k`);
    }
  }
  drawKey();
  const sizeKey = lg.append("g").attr("transform", "translate(0,150)");
  sizeKey.append("text").attr("class", "legend-title").text("Circle area = listings");
  const sizes = [90000, 40000, 10000];
  const base = 30 + radius(sizes[0]) * 2;
  sizeKey.selectAll("circle").data(sizes).join("circle").attr("class", "size-key")
    .attr("cx", 50).attr("cy", d => base - radius(d)).attr("r", d => radius(d));
  sizeKey.selectAll(".tick-label").data(sizes).join("text").attr("class", "tick-label")
    .attr("x", 120).attr("y", d => base - 2 * radius(d) + 5).text(d => `${d / 1000}k`);
  sizeKey.selectAll(".tick-line").data(sizes).join("line").attr("class", "leader")
    .attr("x1", 50).attr("x2", 112).attr("y1", d => base - 2 * radius(d)).attr("y2", d => base - 2 * radius(d));
  lg.append("text").attr("class", "note").attr("y", 340).text("Drag to rotate · hover a city");

  return {
    encode(next) {
      mode = next;
      dots.style("fill", fill);
      drawKey();
    },
  };
}
