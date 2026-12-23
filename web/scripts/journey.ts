// Runs PaneStage.astro: a map of the journey, with pictures and pages laid over it when a
// passage is about one of those instead.
import maplibregl, { type GeoJSONSource, type LayerSpecification, type StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Drawn, Point } from '../lib/routes';
import { narrow, onReading } from './reading';

const root = document.documentElement;
const stage = document.querySelector<HTMLElement>('#stage')!;
const box = stage.querySelector<HTMLElement>('#map')!;
const legend = stage.querySelector<HTMLElement>('#legend')!;
const panes = [...stage.querySelectorAll<HTMLElement>('.pane')];
const under = [box, legend, stage.querySelector<HTMLElement>('.credit')!];
const views: Record<string, Drawn> = JSON.parse(stage.querySelector('#views')!.textContent!);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const color = (name: string) => getComputedStyle(root).getPropertyValue(`--${name}`).trim();

/** Only the coast, rivers and borders. Without them the route still draws on bare paper. */
async function land(): Promise<{ source: string; spec: StyleSpecification['sources'][string]; layers: LayerSpecification[] } | null> {
  try {
    const reply = await fetch('https://tiles.openfreemap.org/styles/positron', { signal: AbortSignal.timeout(4000) });
    if (!reply.ok) return null;
    const { sources } = (await reply.json()) as StyleSpecification;
    const [source] = Object.entries(sources).find(([, s]) => s.type === 'vector') ?? [];
    if (!source) return null;
    const [ink, water] = [color('ink'), color('water')];
    return {
      source,
      spec: sources[source],
      // No background, so the page's own paper is the land.
      layers: [
        { id: 'water', type: 'fill', source, 'source-layer': 'water', paint: { 'fill-color': water, 'fill-opacity': 0.85, 'fill-antialias': false } },
        { id: 'coast', type: 'line', source, 'source-layer': 'water', paint: { 'line-color': ink, 'line-width': 0.7, 'line-opacity': 0.75 } },
        { id: 'rivers', type: 'line', source, 'source-layer': 'waterway', filter: ['==', ['get', 'class'], 'river'], paint: { 'line-color': '#7fb3c2', 'line-width': 1.2 } },
        // Countries from far off, states closer in, then counties.
        ...([[2, 0, 24], [4, 3.6, 24], [6, 7, 24]] as const).map(
          ([level, minzoom, maxzoom]): LayerSpecification => ({
            id: `borders-${level}`, type: 'line', source, 'source-layer': 'boundary', minzoom, maxzoom,
            filter: ['all', ['==', ['get', 'admin_level'], level], ['!=', ['get', 'maritime'], 1]],
            paint: { 'line-color': ink, 'line-width': 0.8, 'line-opacity': 0.45, 'line-dasharray': [5, 3] },
          }),
        ),
      ],
    };
  } catch {
    return null;
  }
}

/** As much of a line as has been traveled so far, by length. */
function upTo(points: Point[], share: number): Point[] {
  if (share >= 1) return points;
  const steps = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = steps.reduce((a, b) => a + b, 0) * share;
  const line = [points[0]];
  for (let i = 0; i < steps.length && left > 0; i++) {
    const t = Math.min(1, left / steps[i]);
    line.push([points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t]);
    left -= steps[i];
  }
  return line;
}

const basemap = land();

function start() {
  root.classList.add('has-stage');
  const first = document.querySelector<HTMLElement>('[data-view]')?.dataset.view ?? Object.keys(views)[0];
  let view = views[first];
  let markers: maplibregl.Marker[] = [];
  let frame = 0;
  let waiting: IntersectionObserver | undefined;

  const fit = () => {
    const [w, s, e, n] = view.box;
    const side = narrow.matches ? 36 : 56;
    return {
      bounds: [[w, s], [e, n]] as [[number, number], [number, number]],
      // The caption lies over the foot of the map, except on a phone, where it's below.
      padding: { top: 48, left: side, right: side, bottom: Math.max(0, box.getBoundingClientRect().bottom - legend.getBoundingClientRect().top) + 28 },
    };
  };
  const map = new maplibregl.Map({
    container: box,
    style: { version: 8, sources: {}, layers: [] },
    bounds: [[view.box[0], view.box[1]], [view.box[2], view.box[3]]],
    interactive: false,
    attributionControl: false, // Credited in .credit.
    fadeDuration: 0,
    renderWorldCopies: false,
  });

  const draw = (share: number) => {
    stage.dataset.drawn = String(share >= 1);
    // Legs follow one another, so each waits for the one before it.
    const now = view.lines.filter(l => l.now);
    const lines = view.lines.map(l => ({ ...l, points: l.now ? upTo(l.points, Math.max(0, Math.min(1, share * now.length - now.indexOf(l)))) : l.points }));
    (map.getSource('route') as GeoJSONSource).setData({
      type: 'FeatureCollection',
      features: lines
        .filter(l => l.points.length > 1)
        .map(({ points, now, guess }) => ({ type: 'Feature', properties: { now, guess }, geometry: { type: 'LineString', coordinates: points } })),
    });
  };
  function travel() {
    cancelAnimationFrame(frame);
    const legs = view.lines.filter(l => l.now).length;
    if (calm.matches || !legs) return draw(1);
    const began = performance.now();
    const step = (at: number) => {
      const t = Math.min(1, (at - began) / (1300 + 500 * legs));
      draw(1 - (1 - t) ** 2);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function showView(name: string, foot?: Element | null) {
    view = views[name];
    stage.dataset.view = name;
    legend.textContent = view.label;
    box.setAttribute('aria-label', view.label);
    markers.forEach(m => m.remove());
    markers = view.dots.map(({ name, at, side }) => {
      const el = document.createElement('div');
      el.className = 'dot';
      el.dataset.side = side;
      el.setAttribute('aria-label', name); // Or MapLibre calls every one “Map marker”.
      el.append(document.createElement('i'), Object.assign(document.createElement('b'), { textContent: name }));
      return new maplibregl.Marker({ element: el }).setLngLat(at).addTo(map);
    });
    const { bounds, padding } = fit();
    map.fitBounds(bounds, { padding, duration: calm.matches || !foot ? 0 : 1800, essential: true });
    waiting?.disconnect();
    cancelAnimationFrame(frame);
    if (narrow.matches && foot && !calm.matches) {
      // The words are covering the map, so set off when the reader gets to the foot of them.
      draw(0);
      waiting = new IntersectionObserver(
        seen => {
          if (!seen.some(s => s.isIntersecting)) return;
          waiting?.disconnect();
          travel();
        },
        { rootMargin: '1000000px 0px 0px' }, // Counts as reached if a quick flick went past it.
      );
      waiting.observe(foot);
    } else travel();
  }

  map.on('load', () => {
    map.addSource('route', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    const [ink, route, sheet] = ['ink', 'route', 'leaf'].map(color);
    const layout = { 'line-cap': 'round', 'line-join': 'round' } as const;
    map.addLayer({ id: 'past', type: 'line', source: 'route', filter: ['!', ['get', 'now']], layout, paint: { 'line-color': ink, 'line-width': 1.6, 'line-opacity': 0.55 } });
    map.addLayer({ id: 'edge', type: 'line', source: 'route', filter: ['all', ['get', 'now'], ['!', ['get', 'guess']]], layout, paint: { 'line-color': sheet, 'line-width': 7.5 } });
    map.addLayer({ id: 'now', type: 'line', source: 'route', filter: ['all', ['get', 'now'], ['!', ['get', 'guess']]], layout, paint: { 'line-color': route, 'line-width': 4 } });
    map.addLayer({ id: 'guess', type: 'line', source: 'route', filter: ['all', ['get', 'now'], ['get', 'guess']], paint: { 'line-color': route, 'line-width': 3.5, 'line-dasharray': [2.2, 1.6] } });
    basemap.then(base => {
      if (!base || map.getSource(base.source)) return;
      map.addSource(base.source, base.spec);
      for (const layer of base.layers) map.addLayer(layer, 'past');
    });
    showView(first);
    stage.dataset.ready = '';

    onReading([...document.querySelectorAll<HTMLElement>('[data-view], [data-media]')], passage => {
      const { media, view: next } = passage.dataset;
      for (const pane of panes) {
        const shown = pane.dataset.pane === media;
        pane.toggleAttribute('data-shown', shown);
        if (!shown) pane.querySelectorAll('audio').forEach(a => a.pause());
      }
      for (const part of under) part.inert = !!media;
      if (next && next !== stage.dataset.view) showView(next, passage.querySelector('.turn') ?? passage);
    });
    map.on('resize', () => {
      const { bounds, padding } = fit();
      map.fitBounds(bounds, { padding, duration: 0 });
    });
  });
}

try {
  start();
} catch (error) {
  console.warn('The moving map could not start; showing still pictures instead.', error);
  root.classList.remove('has-stage');
}
