import crops from './sheet-crops.json';

// Where the old maps sit on the modern one. Everything is measured in pixels of
// the Library of Congress scan of sheet 3, x across and y down.

export const YEARS = ['1898', '1905', '1910', '1920'] as const;
export type Year = (typeof YEARS)[number];
export type Moment = Year | 'today';
export type Box = readonly [x: number, y: number, width: number, height: number];
export type LngLat = [number, number];

export const SURVEYS: Record<Year, { month: string; item: string; iiif: string }> = Object.fromEntries(
  (
    [
      ['1898', 'Dec.', '003'],
      ['1905', 'Aug.', '004'],
      ['1910', 'Nov.', '005'],
      ['1920', 'Mar.', '006'],
    ] as const
  ).map(([year, month, item]) => [
    year,
    {
      month,
      item: `https://www.loc.gov/item/sanborn06719_${item}/`,
      iiif: `https://tile.loc.gov/image-services/iiif/service:gmd:gmd408m:g4084m:g4084gm:g4084gm_g06719${year}:06719_${year}-0003/info.json`,
    },
  ]),
) as Record<Year, { month: string; item: string; iiif: string }>;

export const CROPS = crops as unknown as Record<Year, Record<'sheet' | 'square' | 'third', Box>>;

// Street centerlines on each sheet, and the same corners today (OpenStreetMap).
const streets: Record<Year, Record<string, number>> = {
  '1898': { sycamore: 512, broadway: 3338, walnut: 6164, water: 2532, main: 4988, third: 7460 },
  '1905': { sycamore: 548, broadway: 3344, walnut: 6132, water: 2516, main: 4960, third: 7420 },
  '1910': { sycamore: 440, broadway: 3248, walnut: 6060, water: 1976, main: 4436, third: 6900 },
  '1920': { sycamore: 476, broadway: 3284, walnut: 6088, water: 1932, main: 4380, third: 6836 },
};
const corners: [string, string, LngLat][] = [
  ['sycamore', 'water', [-84.6356307, 40.1024555]],
  ['broadway', 'water', [-84.6343232, 40.1033206]],
  ['walnut', 'water', [-84.633071, 40.10416]],
  ['sycamore', 'main', [-84.6346855, 40.1015955]],
  ['walnut', 'main', [-84.632116, 40.103286]],
  ['sycamore', 'third', [-84.6337172, 40.10073]],
  ['broadway', 'third', [-84.6324119, 40.1015819]],
  ['walnut', 'third', [-84.631142, 40.102427]],
];

/** Least-squares fit of value = a·x + b·y + c. */
function fit(rows: [number, number, number][]) {
  const m = [0, 1, 2].map(i => {
    const row = [0, 0, 0, 0];
    for (const [x, y, value] of rows) {
      const r = [x, y, 1];
      r.forEach((v, j) => (row[j] += r[i] * v));
      row[3] += r[i] * value;
    }
    return row;
  });
  for (let i = 0; i < 3; i++) {
    const p = [0, 1, 2].slice(i).reduce((best, r) => (Math.abs(m[r][i]) > Math.abs(m[best][i]) ? r : best), i);
    [m[i], m[p]] = [m[p], m[i]];
    for (let r = 0; r < 3; r++) {
      if (r === i) continue;
      const f = m[r][i] / m[i][i];
      m[r] = m[r].map((v, j) => v - f * m[i][j]);
    }
  }
  return m.map((row, i) => row[3] / row[i]);
}

const fits = Object.fromEntries(
  YEARS.map(year => {
    // Measured from the middle of the sheet, in thousands of pixels and thousandths of a degree.
    const rows = corners.map(([a, b, at]) => ({ x: streets[year][a] / 1000 - 3, y: streets[year][b] / 1000 - 4, at }));
    return [
      year,
      {
        lng: fit(rows.map(r => [r.x, r.y, (r.at[0] + 84.633) * 1000])),
        lat: fit(rows.map(r => [r.x, r.y, (r.at[1] - 40.102) * 1000])),
      },
    ];
  }),
) as Record<Year, { lng: number[]; lat: number[] }>;

/** A point on a sheet, as longitude and latitude. */
export function place(year: Year, x: number, y: number): LngLat {
  const at = ([a, b, c]: number[]) => a * (x / 1000 - 3) + b * (y / 1000 - 4) + c;
  return [at(fits[year].lng) / 1000 - 84.633, at(fits[year].lat) / 1000 + 40.102];
}

/** The four corners of a box, clockwise from top left. */
export function outline(year: Year, [x, y, w, h]: Box): [LngLat, LngLat, LngLat, LngLat] {
  return [place(year, x, y), place(year, x + w, y), place(year, x + w, y + h), place(year, x, y + h)];
}

/** Greenville's streets run at a slant; turning the map this far squares it to the sheet. */
export const BEARING = -40.3;
export const METERS_PER_PIXEL = 0.1687 * 0.3048;

export interface View {
  year: Year;
  /** What to fit on screen. */
  box: Box;
  /** The building the story is about. */
  building: Box;
}
export const VIEWS = {
  town: { year: '1910', box: [1500, 2100, 3400, 3600], building: [3768, 2736, 356, 812] },
  firehouse: { year: '1898', box: [3420, 3160, 1160, 1140], building: [3866, 3308, 370, 798] },
  third: { year: '1905', box: [700, 6060, 1300, 1400], building: [1028, 6228, 512, 992] },
  square: { year: '1910', box: [3340, 2580, 1300, 1200], building: [3768, 2736, 356, 812] },
  garage: { year: '1920', box: [3320, 2480, 1300, 1400], building: [3800, 2568, 356, 924] },
  today: { year: '1910', box: [2700, 2100, 2300, 3000], building: [3768, 2736, 356, 812] },
} as const satisfies Record<string, View>;
export type ViewName = keyof typeof VIEWS;
