import { getCollection } from 'astro:content';

// Journeys drawn on a map. A chapter's routes.ts names places from the archive and says
// which legs each view shows. Coordinates come from research/archive/places.json.

export type Point = [lng: number, lat: number];
export interface Leg {
  /** A place in the archive, or a bare point where a leg changes on the way. */
  from: string | Point;
  to: string | Point;
  /** Turning points that keep a sea route off the land. Ours, not the source's. */
  via?: Point[];
  /** Drawn dashed: we know both ends but not the way between them. */
  guess?: boolean;
}
type Side = 'left' | 'right' | 'top' | 'bottom';
export interface View {
  /** West, south, east, north. */
  box: [number, number, number, number];
  /** Places to name, and which side of the dot the name goes on. */
  places: Record<string, Side>;
  /** Legs already traveled, drawn thin. */
  past?: string[];
  /** Legs this passage is about, drawn as the reader arrives. */
  now?: string[];
  /** What the map shows, for the caption and for anyone who can't see it. */
  label: string;
}
export interface Drawn {
  box: View['box'];
  label: string;
  dots: { name: string; at: Point; side: Side }[];
  lines: { points: Point[]; now: boolean; guess: boolean }[];
}

/** A smooth line through every point. */
function curve(points: Point[]): Point[] {
  if (points.length === 2) {
    // A slight bow, so a straight run still looks like a journey and not a ruler.
    const [[ax, ay], [bx, by]] = points;
    points = [points[0], [(ax + bx) / 2 - (by - ay) * 0.06, (ay + by) / 2 + (bx - ax) * 0.06], points[1]];
  }
  const line: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
    for (let s = 0; s < 24; s++) {
      const t = s / 24;
      const at = (k: 0 | 1) =>
        0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3);
      line.push([+at(0).toFixed(4), +at(1).toFixed(4)]);
    }
  }
  line.push(points[points.length - 1]);
  return line;
}

export async function drawRoutes(views: Record<string, View>, legs: Record<string, Leg>): Promise<Record<string, Drawn>> {
  const places = new Map((await getCollection('places')).map(({ id, data }) => [id, data]));
  const place = (id: string) => {
    const found = places.get(id);
    if (!found) throw new Error(`No place is called “${id}”.`);
    return { name: found.name.split(/[,(]/)[0].trim(), at: [found.lng, found.lat] as Point };
  };
  const line = (name: string, now: boolean) => {
    const leg = legs[name];
    if (!leg) throw new Error(`No leg is called “${name}”.`);
    const end = (at: string | Point) => (typeof at === 'string' ? place(at).at : at);
    return { points: curve([end(leg.from), ...(leg.via ?? []), end(leg.to)]), now, guess: !!leg.guess };
  };
  return Object.fromEntries(
    Object.entries(views).map(([id, { box, label, places: named, past = [], now = [] }]) => [
      id,
      {
        box,
        label,
        dots: Object.entries(named).map(([p, side]) => ({ ...place(p), side })),
        lines: [...past.map(l => line(l, false)), ...now.map(l => line(l, true))],
      },
    ]),
  );
}
