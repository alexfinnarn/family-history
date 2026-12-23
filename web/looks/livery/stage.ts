import maplibregl, { type LayerSpecification, type StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  BEARING, CROPS, METERS_PER_PIXEL, SURVEYS, VIEWS, YEARS,
  outline, place, type Moment, type View, type ViewName, type Year,
} from './sheets';
import { at } from '../../lib/site';
import { narrow, onReading } from '../../scripts/reading';

const root = document.documentElement;
const stage = document.querySelector<HTMLElement>('#stage')!;
const tools = stage.querySelector<HTMLElement>('.tools')!;
const closer = stage.querySelector<HTMLAnchorElement>('#closer')!;
const buttons = [...stage.querySelectorAll<HTMLButtonElement>('button[data-moment]')];
const credits = [...stage.querySelectorAll<HTMLElement>('.credit [data-for]')];
const panes = [...stage.querySelectorAll<HTMLElement>('.pane')];
const under = [...stage.querySelectorAll<HTMLElement>('.map, .credit, .tools')];
const scenes = [...document.querySelectorAll<HTMLElement>('[data-view]')];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const color = (name: string) => getComputedStyle(root).getPropertyValue(`--${name}`).trim();

const FADE = 900;
let view: ViewName = 'town';
let moment: Moment = '1910';

/** Lay a picture or page over the map, or lift it off again. */
function showMedia(name?: string) {
  for (const pane of panes) pane.toggleAttribute('data-shown', pane.dataset.pane === name);
  for (const part of under) part.inert = !!name;
}

/** Today's streets, drawn plainly. The old sheets still work if this can't load. */
async function streets(): Promise<StyleSpecification> {
  const bare: StyleSpecification = { version: 8, sources: {}, layers: [] };
  try {
    const reply = await fetch('https://tiles.openfreemap.org/styles/positron', { signal: AbortSignal.timeout(4000) });
    if (!reply.ok) return bare;
    const style = (await reply.json()) as StyleSpecification;
    style.layers = style.layers.filter(l => !/shield|airport|aeroway|transit|boundary|ice|glacier|poi/.test(l.id));
    for (const layer of style.layers) {
      const paint = ((layer as { paint?: Record<string, unknown> }).paint ??= {});
      if (layer.id === 'background') paint['background-color'] = color('leaf');
      if (layer.type === 'fill' && /water/.test(layer.id)) paint['fill-color'] = color('water');
      if (layer.type === 'fill' && /building/.test(layer.id)) paint['fill-color'] = '#dfdfd6';
      if (layer.type === 'symbol') paint['text-color'] = color('ink');
    }
    return style;
  } catch {
    return bare;
  }
}

function camera({ year, box: [x, y, w, h] }: View) {
  const width = stage.clientWidth;
  const height = stage.clientHeight - tools.offsetHeight;
  const closer = width < height * 0.75 ? 0.8 : 1; // Upright phones have height to spare, so step in.
  const metersPerPixel = Math.max((w * closer) / width, h / height) * METERS_PER_PIXEL;
  const center = place(year, x + w / 2, y + h / 2);
  const zoom = Math.log2((40075016.686 * Math.cos((center[1] * Math.PI) / 180)) / (512 * metersPerPixel));
  return { center, zoom, bearing: BEARING, padding: { top: 0, left: 0, right: 0, bottom: tools.offsetHeight } };
}

function start(style: StyleSpecification) {
  // The stage needs its size before the map can measure it, so show it now that
  // streets() has resolved and put the still pictures back if the map can't run.
  root.classList.add('has-stage');
  const hasStreets = style.layers.length > 0;
  const map = new maplibregl.Map({
    container: 'map',
    style,
    ...camera(VIEWS[view]),
    interactive: false, // The page scrolls past; "Look closer" is for exploring.
    attributionControl: false, // Credited in .credit, where it doesn't cover the buttons.
    fadeDuration: 0,
  });
  const todayButton = buttons.find(b => b.dataset.moment === 'today')!;
  todayButton.hidden = !hasStreets;
  const fade = () => ({ duration: calm.matches ? 0 : FADE });

  function layersFor(year: Year) {
    return (['sheet', 'third', 'square'] as const).map(part => {
      const id = `${year}-${part}`;
      if (!map.getSource(id)) {
        map.addSource(id, { type: 'image', url: at(`/sheets/${id}.webp`), coordinates: outline(year, CROPS[year][part]) });
        map.addLayer(
          { id, type: 'raster', source: id, paint: { 'raster-opacity': 0, 'raster-opacity-transition': fade(), 'raster-fade-duration': 0 } },
          'stable-fill',
        );
      }
      return id;
    });
  }

  function showMoment(next: Moment) {
    moment = next;
    if (next !== 'today') for (const id of layersFor(next)) map.setPaintProperty(id, 'raster-opacity', 1);
    for (const year of YEARS) {
      if (year === next || !map.getSource(`${year}-sheet`)) continue;
      for (const id of layersFor(year)) map.setPaintProperty(id, 'raster-opacity', 0);
    }
    map.setPaintProperty('old-paper', 'fill-opacity', next === 'today' ? 0 : 1);
    map.setPaintProperty('stable-fill', 'fill-opacity', next === 'today' ? 0.75 : 0);
    map.setPaintProperty('stable-cross', 'line-opacity', next === 'today' ? 1 : 0);
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.moment === next));
    const survey = SURVEYS[next === 'today' ? '1910' : next];
    closer.hidden = next === 'today';
    for (const c of credits) c.hidden = (c.dataset.for === 'today') !== (next === 'today');
    closer.href = survey.item;
    if (next !== 'today') {
      closer.dataset.zoom = survey.iiif;
      closer.dataset.original = survey.item;
      closer.dataset.title = `Greenville, sheet 3. Sanborn Map Company, ${survey.month} ${next}`;
    }
  }

  function showView(next: ViewName, still = false) {
    view = next;
    const { year, building } = VIEWS[next];
    const ring = outline(year, building);
    const [a, b, c, d] = ring;
    (map.getSource('stable') as maplibregl.GeoJSONSource).setData({
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...ring, a]] } },
        { type: 'Feature', properties: { cross: true }, geometry: { type: 'MultiLineString', coordinates: [[a, c], [b, d]] } },
      ],
    });
    const to = camera(VIEWS[next]);
    if (still || calm.matches) map.jumpTo(to);
    else map.flyTo({ ...to, duration: 2200, curve: 1.2, essential: true });
  }

  map.on('load', () => {
    const everywhere = outline('1910', [-6000, -6000, 19000, 20000]);
    map.addSource('old-paper', {
      type: 'geojson',
      data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...everywhere, everywhere[0]]] } },
    });
    map.addSource('stable', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    const ink = color('ink');
    const layers: LayerSpecification[] = [
      { id: 'old-paper', type: 'fill', source: 'old-paper', paint: { 'fill-color': color('leaf'), 'fill-opacity-transition': fade() } },
      { id: 'stable-fill', type: 'fill', source: 'stable', filter: ['!', ['has', 'cross']], paint: { 'fill-color': color('brick'), 'fill-opacity': 0, 'fill-opacity-transition': fade() } },
      { id: 'stable-cross', type: 'line', source: 'stable', filter: ['has', 'cross'], paint: { 'line-color': ink, 'line-width': 1.5, 'line-opacity': 0 } },
      { id: 'stable', type: 'line', source: 'stable', filter: ['!', ['has', 'cross']], layout: { 'line-join': 'miter' }, paint: { 'line-color': ink, 'line-width': narrow.matches ? 3 : 4.5 } },
    ];
    layers.forEach(l => map.addLayer(l));

    showMoment(moment);
    showView(view, true);
    stage.dataset.ready = '';

    onReading(scenes, scene => {
      showMedia(scene.dataset.media);
      let next = scene.dataset.moment as Moment;
      if (next === 'today' && !hasStreets) next = '1920';
      if (next !== moment) showMoment(next);
      if (scene.dataset.view !== view) showView(scene.dataset.view as ViewName);
    });
    for (const b of buttons) b.addEventListener('click', () => showMoment(b.dataset.moment as Moment));
    map.on('resize', () => map.jumpTo(camera(VIEWS[view])));
  });
}

streets()
  .then(start)
  .catch(error => {
    console.warn('The moving map could not start; showing still maps instead.', error);
    root.classList.remove('has-stage');
  });
