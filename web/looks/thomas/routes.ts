import type { Leg, View } from '../../lib/routes';

// The 1914 county history names the stops. The lines between them are ours.
export const LEGS = {
  father: { from: 'elphin', to: 'new-york', via: [[-11, 54.6], [-35, 50], [-58, 42.5]], guess: true },
  dublin: { from: 'elphin', to: 'dublin' },
  liverpool: { from: 'dublin', to: 'liverpool' },
  ocean: { from: 'liverpool', to: 'new-orleans', via: [[-4.8, 53.6], [-6, 51.5], [-14, 47], [-42, 33.5], [-68, 26.8], [-78.6, 26.6], [-80.2, 24.6], [-83.5, 24.4], [-88.8, 28.6]], guess: true },
  loveland: { from: 'morrow', to: 'loveland' },
  branch: { from: 'loveland', to: 'branch-hill' },
  south: { from: 'branch-hill', to: 'mississippi', guess: true },
  back: { from: 'mississippi', to: 'cincinnati', guess: true },
  inland: { from: 'new-orleans', to: 'darke-county', guess: true },
  darke: { from: 'cincinnati', to: 'darke-county', guess: true },
} satisfies Record<string, Leg>;

export const VIEWS = {
  atlantic: {
    box: [-93, 34, 2, 57],
    places: { elphin: 'top', 'new-york': 'bottom', cincinnati: 'top' },
    now: ['father'],
    label: 'From Elphin to New York. The book gives the two ends, not the way between, so the line is dashed.',
  },
  crossing: {
    box: [-96, 20, 4, 57],
    places: { elphin: 'left', liverpool: 'bottom', 'new-orleans': 'top' },
    now: ['dublin', 'liverpool', 'ocean'],
    label: 'Elphin, Dublin, Liverpool, New Orleans. The book names the stops. The route across the ocean is our drawing.',
  },
  ohio: {
    box: [-84.62, 39.02, -83.98, 39.46],
    places: { morrow: 'right', loveland: 'right', 'branch-hill': 'left', cincinnati: 'right' },
    now: ['loveland', 'branch'],
    label: 'Three homes along the railroads northeast of Cincinnati. We don’t know which years they lived in each.',
  },
  south: {
    box: [-94.5, 29.5, -80.5, 41.5],
    places: { mississippi: 'left', cincinnati: 'right', 'darke-county': 'left' },
    now: ['south', 'back', 'darke'],
    label: 'To Mississippi and back, then north to Darke County. The book doesn’t name the town, so the dot is only the middle of the state.',
  },
  whole: {
    box: [-97, 22, 2, 57],
    places: { elphin: 'top', 'new-orleans': 'bottom', 'darke-county': 'top' },
    past: ['dublin', 'liverpool'],
    now: ['ocean', 'inland'],
    label: 'Elphin to Darke County, about 1845 to 1856. Dashed where the book gives the stops, not the way between.',
  },
} satisfies Record<string, View>;
export type ViewName = keyof typeof VIEWS;
