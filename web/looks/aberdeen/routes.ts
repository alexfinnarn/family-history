import type { Leg, View } from '../../lib/routes';

// The passenger list puts Jeannie on the Queen Mary to New York, bound for Greenville. It
// doesn't say how she reached the ship, or Ohio, so those parts are dashed. The 1943 reports
// name Theodore's targets but not the way there, so those are dashed too.
export const LEGS = {
  sanPancrazio: { from: 'benghazi', to: 'san-pancrazio', guess: true },
  messina: { from: 'benghazi', to: 'messina', guess: true },
  comiso: { from: 'benghazi', to: 'comiso', guess: true },
  rome: { from: 'benghazi', to: 'rome', guess: true },
  toShip: { from: 'aberdeen', to: [-6, 49.4], guess: true },
  crossing: { from: [-6, 49.4], to: 'new-york', via: [[-25, 48.5], [-48, 43], [-65, 40.6]] },
  home: { from: 'new-york', to: 'greenville', guess: true },
} satisfies Record<string, Leg>;

export const VIEWS = {
  scotland: {
    box: [-8.2, 54.4, 1.6, 59.4],
    places: { aberdeen: 'right' },
    label: 'Aberdeen, on Scotland’s North Sea coast.',
  },
  missions: {
    box: [8, 30.5, 25, 43.5],
    places: { benghazi: 'bottom', 'san-pancrazio': 'right', messina: 'right', comiso: 'left', rome: 'top' },
    now: ['sanPancrazio', 'messina', 'comiso', 'rome'],
    label: 'Theodore’s targets, July 1943. The fifth, Villa San Giovanni, is across the water from Messina. The lines are ours.',
  },
  voyage: {
    box: [-92, 30, 8, 60],
    places: { aberdeen: 'top', 'new-york': 'bottom', greenville: 'top' },
    now: ['toShip', 'crossing', 'home'],
    label: 'Aberdeen to Greenville, February 1946. Dashed where the passenger list doesn’t say how she traveled.',
  },
} satisfies Record<string, View>;
export type ViewName = keyof typeof VIEWS;
