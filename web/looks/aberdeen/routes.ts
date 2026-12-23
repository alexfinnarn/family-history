import type { Leg, View } from '../../lib/routes';

// The passenger list puts Jeannie on the Queen Mary to New York, bound for Greenville. It
// doesn't say how she reached the ship, or Ohio, so those parts are dashed.
export const LEGS = {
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
  voyage: {
    box: [-92, 30, 8, 60],
    places: { aberdeen: 'top', 'new-york': 'bottom', greenville: 'top' },
    now: ['toShip', 'crossing', 'home'],
    label: 'Aberdeen to Greenville, February 1946. Dashed where the passenger list doesn’t say how she traveled.',
  },
} satisfies Record<string, View>;
export type ViewName = keyof typeof VIEWS;
