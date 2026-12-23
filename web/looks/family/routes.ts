import type { Leg, View } from '../../lib/routes';

export const LEGS = {
  work: { from: 'greenville', to: 'dayton', guess: true },
} satisfies Record<string, Leg>;

export const VIEWS = {
  work: {
    box: [-84.95, 39.68, -83.95, 40.2],
    places: { greenville: 'top', 'neave-township': 'bottom', dayton: 'right' },
    now: ['work'],
    label: 'Greenville, the township where the family remembers the farm, and Dayton, where Jeannie nursed.',
  },
  county: {
    box: [-84.86, 39.98, -84.4, 40.28],
    places: { greenville: 'right', 'neave-township': 'bottom', 'brown-township': 'left', woodington: 'left', ansonia: 'right', versailles: 'top' },
    label: 'Darke County, with the places in this chapter and the ones before it.',
  },
} satisfies Record<string, View>;
export type ViewName = keyof typeof VIEWS;
