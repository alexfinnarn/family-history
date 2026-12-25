// The edit of the finished film: which clip, for how long, and what is said over it.
//
// A shot is [clip, seconds, options]. Options: `from`, where to start in the clip; `view`, a slow
// move as [across, down, how close] at each end; `loud`, for the clip's own sound; `lid`, when a
// watch opens or shuts; `melt`, seconds to dissolve in from the shot before;
// `hold`, to stop on the shot's last picture while the next one dissolves in; `card`, a card the
// film draws in place of a clip; `flash`, a card over part of a shot, as [card, from, to]. `voices` are readings from off screen, in seconds from the start
// of their scene. Lines said on camera are in HEARD, in seconds from the start of their clip.

/** When each line starts and ends in the clip that speaks it. */
export const HEARD = {
  'trustee-1-left': [['left', 0.9, 4.2]],
  'trustee-2-forward': [['forward', 0.2, 2.7]],
  'trustee-3-two': [['two', 0.4, 4.5]],
  'trustee-2-feeding': [['feeding', 0.6, 4]],
  'trustee-1-speaks': [['speaks', 1.5, 3.6]],
  door: [['take', 1.7, 3]],
  'thats-enough': [['enough', 0.7, 3.1]],
  'hearing-clothed': [['clothed', 0.5, 4.8], ['cold', 5.2, 11.1]],
  'hearing-stands': [['leave', 3.2, 8.6]],
  'hearing-ever': [['ever', 0.2, 4.4]],
  widow: [['never', 6.5, 9.4]],
  justice: [['asks', 0.7, 4.4], ['pays', 5, 7.1]],
  'lawyer-appeal': [['appeal', 0.4, 3.5]],
  'lawyer-promise': [['promise', 0.7, 5]],
  'judge-ruling': [['ruling', 0.5, 2.7], ['heard', 3.2, 5.6]],
  'judge-question': [['gentlemen', 0.7, 2.5], ['pay', 3, 6], ['tales', 6.4, 11.3]],
};

/** Made up while the clips were, so it isn't in lines.json. */
export const ADDED = [{ id: 'enough', who: 'trustee', says: 'That’s enough. Take him.', imagined: true }];

/** Clips that came with black bars of their own, and how much closer to go to lose them. */
export const BARS = { watch: 1.12, 'trustee-1-left': 1.15 };

const BACK = [0.5, 0.25, 1.5];
/** As far up as the picture goes, to keep the top of his hat. */
const TALL = [0.5, 0, 1];
/** Slow moves in, from one closeness to another, on a face or whatever else is at that place. */
const into = (from, to, across = 0.5, down = 0.35) => ({ view: [[across, down, from], [across, down, to]] });

export const CUT = [
  {
    id: 'square', events: ['abraham-bankson-bound-out'], fades: [2.2, 0],
    shots: [['square', 12, { loud: 2.2 }]],
    cards: [[1.8, 5.4, 'Christmas Day, 1833.']],
  },
  {
    id: 'window', events: ['abraham-bankson-bound-out'], shots: [
      // From the window outside to the same window from within.
      ['window', 4, { loud: 2, melt: 1.3, ...into(1, 1.1, 0.46, 0.55) }], ['trustee-1-left', 4.5, into(1, 1.06, 0.5, 0.5)], ['trustee-2-forward', 3.4, into(1, 1.06)], ['trustee-3-two', 4.8, into(1, 1.12)],
      ['window', 2.5, { loud: 2, from: 4, ...into(1.1, 1.17, 0.46, 0.55) }], ['trustee-2-feeding', 4.4, into(1.06, 1.12)], ['trustee-1-speaks', 4, into(1.06, 1.18)],
      ['door-match', 5, { loud: 3, ...into(1, 1.12) }], ['door', 4.5, into(1.25, 1.6, 0.5, 0.3)], ['door-watch', 4, { lid: 2.4, ...into(1.3, 1.6, 0.5, 0.35) }],
      ['deliberate', 5, into(1, 1.12, 0.65, 0.45)], ['window-alone', 5.5, into(1.1, 1.35, 0.46, 0.6)], ['thats-enough', 3.8, into(1.1, 1.2)],
    ],
  },
  {
    id: 'table', events: ['abraham-bankson-bound-out'], shots: [['table', 13, { melt: 0.8 }], ['watch-close', 4, { lid: 2.1, ...into(1.3, 1.5, 0.5, 0.35) }]],
    voices: [['bound', 0.6]],
  },
  // The lid snaps shut, the music stops, and there is the title.
  { id: 'title', fades: [0, 0.7], shots: [[undefined, 3.2, { card: 'title' }]] },
  {
    id: 'chop', events: ['abraham-bankson-bound-out'], fades: [0.4, 0.4],
    shots: [
      // The same spot and the same swing, so he grows up inside the dissolves.
      ['chop-05', 3.6], ['chop-09', 3.6, { melt: 0.7 }], ['chop-13', 4, { melt: 0.7 }],
      ['meat', 1.2, { from: 1.5 }], ['drink', 1.2, { from: 1 }], ['washing', 1.2, { from: 1 }], ['lodging', 1.2], ['apparel', 2.1, { from: 0.6 }], ['summer', 1.5, { from: 0.8 }], ['winter', 1.9, { melt: 0.6 }],
      ['chop-17', 3.6], ['chop-21', 3.6, { melt: 0.7 }], ['chop-done', 5.8, { melt: 0.9, ...into(1, 1.1, 0.36, 0.4) }],
    ],
    voices: [['habits', 1.6], ['allow', 7.3], ['meat', 11.3], ['drink', 12.5], ['washing', 13.7], ['lodging', 14.9], ['apparel', 16.1], ['summer', 18.2], ['winter', 19.7]],
    cards: [[28.9, 33.7, ['Eighteen years, four months and five days', 'he worked on the farm.']]],
  },
  {
    // As he sits up the clip shows the outline of his face, and we never see that, so he is lying
    // down and then he is up. The clip's last picture holds for the rest, under the light.
    id: 'pegs', events: ['abraham-bankson-lawsuit'], fades: [0.9, 0.5],
    shots: [['bed', 2.5, { hold: true }], ['bed', 14.5, { from: 5.5, melt: 1 }]],
    // In on the pegs, with the light on them and nothing hanging there.
    push: [8.5, 17, [0.86, 0.3, 1.5]],
    voices: [['bible', 1.5], ['suits', 5.5]],
    cards: [[9.4, 11.7, 'April 1852. His time is up.'], [11.8, 14, 'By June, Murphy is dead.'], [14.1, 16.6, 'Abraham says the clothes never came.']],
  },
  {
    id: 'hearing', events: ['abraham-bankson-trial'], fades: [0.8, 0.6],
    shots: [
      ['hearing', 12.3, into(1, 1.1, 0.55, 0.5)], ['hearing-clothed', 11.5, into(1.1, 1.25, 0.65, 0.4)], ['hearing-stands', 9.2, into(1.1, 1.45, 0.36, 0.35)], ['hearing-ever', 4.7, into(1.3, 1.45, 0.66, 0.4)],
      ['widow', 9.9, into(1, 1.4)], ['justice', 7.7, { flash: ['claim', 2.3, 4.7], ...into(1, 1.12) }],
    ],
    voices: [['sworn', 1]],
    cards: [[6.2, 8.8, 'Margaret is Murphy’s widow.'], [8.9, 11.8, 'The record doesn’t give their words. We imagine them.']],
  },
  {
    id: 'argue', events: ['abraham-bankson-trial'], fades: [0.5, 0.4],
    shots: [
      ['lawyer-appeal', 4, into(1, 1.06)], ['table', 10, { melt: 0.8, view: [[0.5, 0.5, 1], [0.12, 0.6, 1.7]] }], ['lawyer-promise', 5.5, into(1.05, 1.15)],
      // His answer, with a picture for each thing he says: the boy, the wood, the ground, the harvests, the Bible.
      ['window-alone', 5.9, { from: 1, melt: 0.9, ...into(1, 1.3, 0.46, 0.55) }],
      ['chop-05', 2, { from: 0.5, melt: 0.6 }], ['chop-09', 1.8, { from: 0.5, melt: 0.4 }], ['chop-17', 2.4, { from: 0.8, melt: 0.4 }], ['chop-13', 2.1, { from: 0.7, melt: 0.4 }],
      ['hearth', 5.6, { melt: 0.8, ...into(1, 1.15, 0.5, 0.6) }], ['chop-done', 5.4, { melt: 0.8, ...into(1, 1.15, 0.36, 0.4) }], ['man', 6.2, { melt: 0.8, ...into(1, 1.2, 0.5, 0.25) }], ['judge-ruling', 6.2, into(1, 1.08)],
    ],
    voices: [['signed', 4.2], ['party', 9.1], ['sign', 19.8], ['wood', 25.6], ['nights', 34], ['side', 39.6], ['man', 45]],
  },
  {
    id: 'judge', events: ['abraham-bankson-lawsuit'], fades: [0.6, 0],
    shots: [['jury', 2.6, into(1, 1.06)], ['judge-question', 12, into(1, 1.25)], ['man', 4, into(1.15, 1.35, 0.5, 0.25)]],
    cards: [[0.4, 2.4, 'August 30, 1853.']],
  },
  {
    // Cut to the music, so nothing here moves. The theme starts as the watch opens: it swells at
    // 20.63 and lands at 23, 25.33 and 28.35. Each coin in a juror's hand lands on the count.
    id: 'jury', events: ['abraham-bankson-trial', 'abraham-bankson-lawsuit'],
    shots: [
      ['watch', 2.6, { from: 1.4 }], ['juror-8', 1.7, into(1, 1.1, 0.5, 0.25)], ['widow-watching', 1.7, into(1.1, 1.2)],
      ['juror-1', 2.9, { from: 1, ...into(1, 1.08, 0.5, 0.6) }], ['watch', 1, { from: 3 }], ['juror-2', 1.5, { from: 2.1 }], ['man', 1, { view: [BACK] }],
      ['juror-3', 1.3, { from: 2.9 }], ['juror-4', 1, { from: 2.9 }], ['juror-5', 0.8, { from: 2.9 }],
      ['jury-pockets', 1.5, { from: 1.9 }], ['widow-watching', 0.9, { from: 2.6, view: [[0.5, 0.35, 1.5]] }], ['last', 0.9, { from: 2.2 }], ['watch', 0.7, { from: 3 }], ['jury-pockets', 1.13, { from: 3.4 }],
      // The swell: nothing but eyes, the watch, and his back.
      ['juror-6', 0.3, { view: [[0.51, 0.27, 2.3]] }], ['widow-watching', 0.27, { from: 3.2, view: [[0.5, 0.36, 2.3]] }], ['juror-7', 0.25, { view: [[0.51, 0.27, 2.3]] }], ['watch', 0.25, { from: 3.5, view: [[0.54, 0.55, 1.7]] }], ['man', 0.25, { from: 3, view: [[0.47, 0.1, 2.2]] }], ['juror-4', 0.17, { view: [[0.51, 0.27, 2.3]] }], ['last', 0.88],
      [undefined, 2.33, { card: 'justice' }], [undefined, 3.02, { card: 'jury' }], [undefined, 2.65, { card: 'less' }],
    ],
    voices: [['oaths', 6.2], ['assess', 10.6], ['fifty', 16.4]],
  },
  // From here to the end of the film is what is left of the theme. Its last chime dies at 71.
  // The poncho, the hat and the cigar are the same view of him, so each dissolves into the next.
  {
    id: 'leaving', fades: [0.6, 0], iris: [2.2, [0.533, 0.5]],
    shots: [
      ['poncho-2', 6, { from: 1.3 }], ['poncho-3', 5.5, { from: 1.7, melt: 0.8, view: [TALL] }], ['abraham-stogie', 3.8, { from: 1.2, melt: 0.7, loud: 2, view: [TALL] }],
      ['walk-out', 5.7, { from: 0.9, melt: 1 }],
    ],
  },
  { id: 'closing', shots: [[undefined, 8, { card: 'closing' }]] },
  // On the bell at 60, as in the trailer.
  { id: 'dedication', shots: [[undefined, 11, { card: 'dedication' }]] },
];
