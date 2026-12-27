(() => {
  const { people, places, sources, events, chapters, stops: allStops } = window.FAMILY;
  let stops = allStops;
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const $ = id => document.getElementById(id);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 760px)");
  const color = family => getComputedStyle(document.documentElement).getPropertyValue(`--${family}`).trim();
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  let current = -1, turn = 0, map = null, ready = false, markers = [], playing = null;

  // ---------- words ----------
  const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  const day = d => { const [y, m, dd] = d.split("-"); return m ? `${MONTHS[m - 1]}${dd ? ` ${+dd},` : ""} ${y}` : y; };
  function when(e) {
    if (!e.from) return "Date unknown";
    const span = e.to ? `${day(e.from)} to ${day(e.to)}` : day(e.from);
    return e.approx ? `About ${span}` : span;
  }
  const names = e => new Intl.ListFormat("en").format(e.people.map(p => people[p].name));
  const sure = c => c === "record" || c === "published" ? "solid" : c === "family account" ? "ring" : "faint";
  // Some events, such as what a whole division did, name nobody in the family.
  const familyOf = (e, stop) => people[e.people[0]]?.family ?? stop.family;
  const rank = { faint: 0, ring: 1, solid: 2 };

  function sourceLinks(ids) {
    const p = el("p", { className: "sources" }, ids.length > 1 ? "Sources: " : "Source: ");
    ids.forEach((id, i) => {
      const s = sources[id];
      p.append(i ? "; " : "", s.url ? el("a", { href: s.url, target: "_blank", rel: "noopener", textContent: s.title }) : s.title);
    });
    return p;
  }

  // ---------- object stories ----------
  // Page scans are 1490 x 2464 units; crops keep the text column and cut to the lines quoted.
  function cropFigure({ page, from, to }) {
    const left = 150, width = 1210, height = to - from;
    const href = `${document.documentElement.dataset.records}1914-darke-county-p${page}.jpg`;
    const img = el("img", { src: href, alt: `Lines from page ${page} of the 1914 county history` });
    Object.assign(img.style, { width: `${1490 / width * 100}%`, left: `${-left / width * 100}%`, top: `${-from / height * 100}%` });
    const link = el("a", { className: "crop", href, target: "_blank", rel: "noopener" }, img);
    link.style.aspectRatio = `${width} / ${height}`;
    return el("figure", {}, link, el("figcaption", {}, `Page ${page}, as printed. `, el("a", { href, target: "_blank", rel: "noopener", textContent: "See the whole page" })));
  }

  function openStory(item) {
    stopPlaying();
    const head = el("div", { className: "story-head" });
    head.innerHTML = ICONS[item.icon];
    head.append(el("h2", { id: "story-title", textContent: item.title }));
    const kids = [head, ...item.text.map(t => el("p", { textContent: t }))];
    if (item.clipping) kids.push(el("figure", {},
      el("div", { className: "clipping" }, el("strong", { textContent: item.clipping.heading }), item.clipping.body),
      el("figcaption", { textContent: item.clipping.credit })));
    if (item.crop) kids.push(cropFigure(item.crop));
    if (item.sources.length) kids.push(sourceLinks(item.sources));
    $("story-body").replaceChildren(...kids);
    $("story").showModal();
    $("story").scrollTop = 0;
  }
  $("close").onclick = () => $("story").close();
  $("story").onclick = e => { if (e.target === $("story")) $("story").close(); };

  // ---------- panel ----------
  function fillPanel(stop) {
    const root = document.documentElement.style;
    root.setProperty("--line", `var(--${stop.family})`);
    root.setProperty("--tint", `var(--${stop.family}-tint)`);
    $("year").textContent = stop.year;
    $("title").textContent = stop.title;
    $("text").textContent = stop.text;
    $("objects").replaceChildren(...stop.items.map(item => {
      const b = el("button", { type: "button", onclick: () => openStory(item) });
      b.innerHTML = ICONS[item.icon];
      b.append(el("span", { textContent: item.title }));
      return b;
    }));
    // Only the published site has the chapters beside the map.
    const base = document.documentElement.dataset.chapters;
    $("chapter").hidden = !base;
    if (base) $("chapter").replaceChildren("Read more: ", el("a", { href: `${base}${stop.chapter}/`, textContent: chapters[stop.chapter] }));
    $("facts").replaceChildren(...stop.events.map(id => {
      const e = byId[id];
      const li = el("li", {}, el("i", { className: `dot ${sure(e.confidence)}` }),
        ...(e.people.length ? [el("strong", { textContent: names(e) })] : []), `${e.event}. ${places[e.place].name}.`,
        el("small", { textContent: when(e) + (e.note ? `. ${e.note}` : "") }));
      li.style.setProperty("--line", `var(--${familyOf(e, stop)})`);
      return li;
    }));
    document.querySelector(".panel").scrollTop = 0;
  }

  // ---------- map ----------
  const at = id => [places[id].lng, places[id].lat];

  // A gentle curve between two places, so long journeys read as journeys.
  function curve(a, b, steps = 80) {
    const A = maplibregl.MercatorCoordinate.fromLngLat(a), B = maplibregl.MercatorCoordinate.fromLngLat(b);
    const cx = (A.x + B.x) / 2 + (B.y - A.y) * .18, cy = (A.y + B.y) / 2 - Math.abs(B.x - A.x) * .18;
    return Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps, u = 1 - t;
      const q = new maplibregl.MercatorCoordinate(u * u * A.x + 2 * u * t * cx + t * t * B.x, u * u * A.y + 2 * u * t * cy + t * t * B.y);
      return q.toLngLat().toArray();
    });
  }
  // Ships go around the land, not over it. Points are longitude, latitude.
  const SEA = {
    "liverpool,new-orleans": [[-5.2, 52.3], [-9.5, 49.8], [-38, 38], [-68, 28.5], [-77.5, 26.6], [-80, 24.4], [-83.5, 24.6], [-88.6, 28.6]],
    "elphin,new-york": [[-11, 53.6], [-35, 49.5], [-60, 42], [-73, 40.3]],
  };
  function path(leg, steps = 80) {
    const via = SEA[`${leg[0]},${leg[1]}`], a = at(leg[0]), b = at(leg[1]);
    if (!via) return curve(a, b, steps);
    const p = [a, a, ...via, b, b], out = [], per = Math.ceil(steps / (p.length - 3));
    for (let i = 1; i < p.length - 2; i++) for (let j = 0; j < per; j++) {
      const t = j / per, mix = k => .5 * (2 * p[i][k] + (p[i + 1][k] - p[i - 1][k]) * t + (2 * p[i - 1][k] - 5 * p[i][k] + 4 * p[i + 1][k] - p[i + 2][k]) * t * t + (3 * p[i][k] - p[i - 1][k] - 3 * p[i + 1][k] + p[i + 2][k]) * t * t * t);
      out.push([mix(0), mix(1)]);
    }
    return [...out, b];
  }
  const line = (coords, leg, now) => ({ type: "Feature", geometry: { type: "LineString", coordinates: coords },
    properties: { color: color(leg[2]), unsure: leg[3] === "unsure", now } });
  const setRoutes = features => map.getSource("routes").setData({ type: "FeatureCollection", features });
  const legsOf = (stop, now) => (stop.legs || []).map(l => line(path(l), l, now));

  function boundsOf(points) {
    const b = new maplibregl.LngLatBounds(points[0], points[0]);
    points.forEach(p => b.extend(p));
    return b;
  }
  const padding = () => small.matches ? { top: 85, bottom: 55, left: 80, right: 85 } : { top: 110, bottom: 90, left: 170, right: 170 };

  function go(points, options) {
    if (calm.matches) options = { ...options, duration: 0 };
    map.fitBounds(boundsOf(points), { padding: padding(), maxZoom: 11, essential: true, ...options });
    return options.duration || 0;
  }

  // Everything a stop needs in view, then the closer look it ends on.
  function wide(stop) {
    const pts = stop.events.map(id => at(byId[id].place));
    (stop.legs || []).forEach(l => pts.push(...path(l, 16)));
    return pts;
  }
  function settle(stop, duration) {
    if (stop.zoom) {
      const center = at(stop.center || byId[stop.events[0]].place);
      const pts = stop.center ? [center] : stop.events.map(id => at(byId[id].place));
      go(pts, { maxZoom: stop.zoom, duration });
    } else go(stop.frame ? stop.frame.map(at) : wide(stop), { duration });
  }

  const wait = ms => new Promise(r => setTimeout(r, ms));

  function draw(stop, past, mine, duration) {
    const legs = stop.legs || [];
    if (!legs.length || calm.matches || !duration) { setRoutes([...past, ...legsOf(stop, true)]); return Promise.resolve(); }
    const paths = legs.map(l => path(l));
    const size = paths.map(p => Math.sqrt(Math.hypot(p.at(-1)[0] - p[0][0], p.at(-1)[1] - p[0][1])) + .4);
    const total = size.reduce((a, b) => a + b);
    return new Promise(done => {
      const start = performance.now();
      const tick = now => {
        if (mine !== turn) return done();
        let left = Math.min(1, (now - start) / duration) * total;
        const drawn = [];
        paths.forEach((p, i) => {
          const part = Math.min(1, left / size[i]);
          left = Math.max(0, left - size[i]);
          const n = Math.floor(part * (p.length - 1));
          if (n > 0) drawn.push(line(p.slice(0, n + 1), legs[i], true));
        });
        setRoutes([...past, ...drawn]);
        if (now - start < duration) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    });
  }

  function clearMarkers() { markers.forEach(m => m.remove()); markers = []; }

  function addPins(stop) {
    const spots = new Map();
    (stop.pins || stop.events).forEach(id => {
      if (places[byId[id].place].unplaced) return;
      const e = byId[id], key = at(e.place).join(), level = sure(e.confidence), was = spots.get(key);
      if (!was || rank[level] > rank[was.level]) spots.set(key, { place: e.place, level, family: familyOf(e, stop) });
    });
    spots.forEach(({ place, level, family }) => {
      const pin = el("div", { className: "pin" }, el("i", { className: `dot ${level}` }));
      if (places[place].pin !== "state") pin.append(el("b", { textContent: label(place) }));
      if (places[place].labelFlip && !(small.matches && place === "new-york")) pin.classList.add("flip");
      pin.style.setProperty("--line", `var(--${family})`);
      markers.push(new maplibregl.Marker({ element: pin }).setLngLat(at(place)).addTo(map));
    });
    // Our own label replaces the map's label for the same town.
    const named = ["literal", [...spots.values()].map(s => label(s.place))];
    map.getStyle().layers.filter(l => /^label_(city|town|village|other)/.test(l.id)).forEach(l =>
      map.setPaintProperty(l.id, "text-opacity", ["case", ["in", ["coalesce", ["get", "name_en"], ["get", "name"], ""], named], 0, 1]));
  }
  const label = place => places[place].name.split(" (")[0].split(",")[0];

  function addThings(stop) {
    stop.items.forEach((item, i) => {
      const b = el("button", { type: "button", className: "thing arrive", title: item.title, onclick: () => openStory(item) });
      b.setAttribute("aria-label", item.title);
      b.innerHTML = ICONS[item.icon];
      b.firstChild.style.animationDelay = `${i * 140}ms`;
      const spot = typeof item.at === "string" ? at(item.at) : [item.at[1], item.at[0]];
      const k = small.matches ? .72 : 1;
      markers.push(new maplibregl.Marker({ element: b, offset: (item.offset || [0, 0]).map(v => v * k) }).setLngLat(spot).addTo(map));
    });
  }

  async function moveMap(stop, index, forward) {
    const mine = ++turn;
    clearMarkers();
    const past = stops.slice(0, index).flatMap(s => legsOf(s, false));
    const closer = stop.legs && (stop.zoom || stop.frame);
    addPins(stop);
    if (forward && stop.legs && !calm.matches) {
      setRoutes(past);
      const fly = go(wide(stop), { duration: 2200 });
      await wait(fly * .75);
      await draw(stop, past, mine, stop.legs.length > 2 ? 3000 : 1800);
      if (mine !== turn) return;
      if (closer) { await wait(250); if (mine !== turn) return; settle(stop, 2000); await wait(1900); }
    } else {
      setRoutes([...past, ...legsOf(stop, true)]);
      settle(stop, 2200);
      await wait(calm.matches ? 0 : 2100);
    }
    if (mine === turn) addThings(stop);
  }

  // ---------- moving through time ----------
  function show(index, instant) {
    index = Math.max(0, Math.min(stops.length - 1, index));
    if (index === current) return;
    const forward = index === current + 1 && !instant;
    current = index;
    const stop = stops[index];
    fillPanel(stop);
    $("slider").value = index;
    $("slider").setAttribute("aria-valuetext", `${stop.year}: ${stop.title}`);
    $("prev").disabled = index === 0;
    $("next").disabled = index === stops.length - 1;
    [...$("ticks").children].forEach((t, i) => i === index ? t.setAttribute("aria-current", "step") : t.removeAttribute("aria-current"));
    const url = new URL(location.href);
    const branch = $("branch").value;
    if (url.protocol !== "file:") {
      if (branch === "all") url.searchParams.delete("side");
      else url.searchParams.set("side", branch);
    }
    url.hash = stop.id;
    history.replaceState(null, "", url);
    if (ready) moveMap(stop, index, forward);
  }
  function stopPlaying() { clearTimeout(playing); playing = null; $("play").textContent = "Play"; }
  function playOn() {
    playing = setTimeout(() => {
      if (current >= stops.length - 1) return stopPlaying();
      show(current + 1);
      if (current < stops.length - 1) playOn(); else stopPlaying();
    }, Math.max(9000, stops[current].text.length * 48));
  }
  $("play").onclick = () => {
    if (playing) return stopPlaying();
    $("play").textContent = "Pause";
    show(current === stops.length - 1 ? 0 : current + 1);
    playOn();
  };
  const step = by => { stopPlaying(); show(current + by); };
  $("prev").onclick = () => step(-1);
  $("next").onclick = () => step(1);
  $("slider").oninput = e => { stopPlaying(); show(+e.target.value); };
  addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]") || e.target.closest("input, select, #map, summary")) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  function timeline(branch, hash = "") {
    stopPlaying();
    const side = s => ["bankson", "lephart"].includes(s.family) ? "bankson" : "finnarn";
    stops = allStops.filter(s => branch === "all" || s.shared || side(s) === branch);
    const index = stops.findIndex(s => `#${s.id}` === hash);
    if (index < 0 && branch !== "all" && hash) return timeline("all", hash);
    $("branch").value = branch;
    $("slider").max = stops.length - 1;
    $("ticks").classList.toggle("many", stops.length > 20);
    $("ticks").replaceChildren(...stops.map((s, i) => {
      const t = el("button", { type: "button", tabIndex: -1, textContent: s.year.startsWith("After") ? "Later" : s.year.match(/\d{4}/)[0], title: s.title, onclick: () => step(i - current) });
      t.style.left = `${i / (stops.length - 1) * 100}%`;
      return t;
    }));
    current = -1;
    show(Math.max(0, index), true);
  }
  $("branch").onchange = e => timeline(e.target.value);
  addEventListener("hashchange", () => timeline($("branch").value, location.hash));
  const sideParam = new URLSearchParams(location.search).get("side");
  timeline(["bankson", "finnarn"].includes(sideParam) ? sideParam : "all", location.hash);

  // ---------- start the map ----------
  // Tint a plain modern map like an old county atlas, and drop what the family never saw.
  function atlas(style) {
    const drop = /shield|airport|aeroway|transit|service|disputed|motorway|pier|ice|glacier|highway_path|highway-name-path/;
    style.layers = style.layers.filter(l => !drop.test(l.id));
    const fill = { park: "#dcebcf", water: "#b9d9e3", landuse_residential: "#f8dfe0", landcover_wood: "#d3e4c4", building: "#f0bfc4" };
    style.layers.forEach(l => {
      l.paint ||= {};
      if (l.id === "background") l.paint["background-color"] = "#f3f6ea";
      if (fill[l.id]) l.paint["fill-color"] = fill[l.id];
      if (l.id === "building") l.paint["fill-outline-color"] = "#c98790";
      if (l.id.startsWith("waterway") && l.type === "line") l.paint["line-color"] = "#8fbfd0";
      if (l.id.startsWith("boundary")) { l.paint["line-color"] = "#9a8fae"; }
      if (/^highway_major|^railway/.test(l.id)) l.minzoom = Math.max(l.minzoom || 0, 11);
      if (l.id === "water_name_point_label") l.maxzoom = 6;
      if (l.type === "symbol" && /^label|^water_name/.test(l.id)) l.layout["text-field"] = ["coalesce", ["get", "name_en"], ["get", "name:latin"], ["get", "name"]];
      if (l.type === "symbol") { l.paint["text-color"] = /water/.test(l.id) ? "#3d7488" : "#6a6d8c"; l.paint["text-halo-color"] = "rgba(255,255,255,.85)"; }
    });
    return style;
  }
  function noMap() {
    $("mapnote").hidden = false;
    $("mapnote").textContent = "The map could not load. Check your internet connection and reload. The story and objects still work without it.";
  }

  async function start() {
    if (!window.maplibregl) return noMap();
    try {
      const reply = await fetch("https://tiles.openfreemap.org/styles/positron");
      if (!reply.ok) return noMap();
      map = new maplibregl.Map({
        container: "map", style: atlas(await reply.json()), bounds: boundsOf([at(byId[stops[current].events[0]].place)]),
        fitBoundsOptions: { maxZoom: 4 }, attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false, maxZoom: 18,
      });
    } catch (err) { console.error(err); return noMap(); }
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.on("load", () => {
      map.addSource("routes", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      const paint = { "line-color": ["get", "color"], "line-width": ["case", ["get", "now"], 4.5, 2.5], "line-opacity": ["case", ["get", "now"], 1, .45] };
      const layout = { "line-cap": "round", "line-join": "round" };
      map.addLayer({ id: "route", type: "line", source: "routes", filter: ["!", ["get", "unsure"]], paint, layout });
      map.addLayer({ id: "route-unsure", type: "line", source: "routes", filter: ["get", "unsure"], paint: { ...paint, "line-dasharray": [1, 2] }, layout });
      document.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
      ready = true;
      moveMap(stops[current], current, false);
    });
  }
  start();
})();
