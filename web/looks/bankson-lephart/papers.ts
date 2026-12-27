import type { Crop } from '../../components/Excerpt.astro';
import boxes from './crops.json';
import census1850Lephart from '../../../research/records/1850-census-lephart.jpg';
import census1850Murphy from '../../../research/records/1850-census-murphy.jpg';
import census1860Brady from '../../../research/records/1860-census-brady.jpg';
import census1850Moyer from '../../../research/records/1850-census-moyer.jpg';
import letters1851 from '../../../research/records/1851-greenville-journal-letters.jpg';
import obituary1893 from '../../../research/records/1893-brady-obituary.jpg';
import history259 from '../../../research/records/1900-darke-county-p259.jpg';
import directory289 from '../../../research/records/1910-darke-rural-directory-p289.jpg';
import directory333 from '../../../research/records/1910-darke-rural-directory-p333.jpg';
import directory25 from '../../../research/records/1916-darke-farm-directory-p25.jpg';
import census1930Lephart from '../../../research/records/1930-census-lephart.jpg';
import census1930Bankson from '../../../research/records/1930-census-bankson.jpg';
import clipping1945 from '../../../research/records/1945-clipping-boyce-bankson.jpg';
import drawing1945 from '../../../research/records/1945-drawing-boyce-bankson.jpg';
import discharge1946 from '../../../research/records/1946-discharge-boyce-bankson.jpg';
import uniform from '../../../research/records/boyce-bankson-in-uniform.jpg';
import contest1946 from '../../../research/records/1946-lephart-declamation.jpg';
import census1950Boyce from '../../../research/records/1950-census-boyce-bankson.jpg';
import census1950Lephart from '../../../research/records/1950-census-lephart.jpg';
import census1950Roy from '../../../research/records/1950-census-roy-bankson.jpg';
import century1958 from '../../../research/records/1958-alice-clawson-100.jpg';
import century1958p12 from '../../../research/records/1958-alice-clawson-100-p12.jpg';

export type CropName = keyof typeof boxes;
const letter = { scan: clipping1945, source: 'clipping-boyce-bankson-1945', title: 'Chic’s letter home, 1945' };
const discharge = { scan: discharge1946, source: 'discharge-boyce-bankson-1946', title: 'Chic’s discharge paper, 1946' };
export const CROPS: Record<CropName, Crop> = {
  'lephart-1850': {
    scan: census1850Lephart,
    source: 'census-1850-lephart',
    title: 'Washington Township, Darke County, December 2, 1850',
    words: 'Augustus Lephart, 30, farmer; Minerva, 25; Henry, 7; Eliza, 5; Sarah, 3; and a boy of 1',
    label: 'Henry’s page, December 2, 1850',
  },
  'moyer-1850': {
    scan: census1850Moyer,
    source: 'census-1850-moyer',
    title: 'Washington Township, Darke County, November 28, 1850',
    words: 'Michael Moyer, 44, farmer; Margaret, 36; and seven children, among them Sarah J., 7',
    label: 'Sarah’s page, November 28, 1850',
  },
  'hendrickson-1850': {
    scan: census1850Moyer,
    source: 'census-1850-moyer',
    title: 'Washington Township, Darke County, November 28, 1850',
    words: 'Barzillai Hendrickson, 46, farmer',
    label: 'The last line of Sarah’s page',
  },
  'murphy-1850': {
    scan: census1850Murphy,
    source: 'census-1850-murphy',
    title: 'Greenville Township, Darke County, August 1850',
    words: 'Benjamin Murphey, 69; Margaret Murphey, 70; Abraham Banxston, 18',
    label: 'Abraham at 18, in Murphy’s house, 1850',
  },
  'brady-1860': {
    scan: census1860Brady,
    source: 'census-1860-brady',
    title: 'Washington Township, Darke County, 1860',
    words: 'Brazill Hendrickson, 55; Jane, 55; Mary J., 14. In the next house, Martin Brady, 40; Sarah J., 27; Margret J., 5; Brazill, 3',
    label: 'Brazill at three, in Brady’s house, 1860',
  },
  'letters-1851': {
    scan: letters1851,
    source: 'letters-greenville-1851',
    title: 'Greenville Journal, August 14, 1851',
    words: 'Part of a list of names, among them Bankson Abram',
    label: 'Letters waiting at Greenville, 1851',
    more: 'See the list',
  },
  'obituary-1893': {
    scan: obituary1893,
    source: 'obit-sarah-brady-1893',
    title: 'Greenville Democrat, October 25, 1893',
    words: 'She was married to Abraham Bankson, Nov. 9th, 1852. To them were born three children, two of whom, together with father, passed on before.',
    label: 'Sarah Ann’s obituary, 1893',
    more: 'See the whole notice',
  },
  'history-horse': {
    scan: history259,
    source: 'darke-1900-lephart',
    title: 'Page 259, A Biographical History of Darke County, 1900',
    words:
      'He received eighteen dollars per month in compensation for his services, and as one-half of this was turned over to his father he had a small capital of his own when he attained his majority, comprising fifty dollars in money and a young horse.',
    label: 'Biographical History of Darke County, 1900',
  },
  'history-brick': {
    scan: history259,
    source: 'darke-1900-lephart',
    title: 'Page 259, A Biographical History of Darke County, 1900',
    words:
      'for nineteen years he also engaged in the manufacture of brick, the products of its kilns being seen in many of the most beautiful homes in Brown township. Several of the school-houses of the neighborhood have also been erected from brick manufactured by him, as was the Greenville Bank.',
    label: 'From the same page',
  },
  'directory-lephart': {
    scan: directory289,
    source: 'darke-directory-1910-lephart',
    title: 'Page 289, Robinson’s Darke County rural directory, 1910',
    words: 'Lephart, F M (Mary O), far, sec 28, r 66, H A Clawson, o, Ans 1. (Virginia.)',
    label: 'Rural directory, 1910',
  },
  'directory-bankson': {
    scan: directory333,
    source: 'darke-directory-1910-bankson',
    title: 'Page 333, Robinson’s Darke County rural directory, 1910',
    words: 'Bankson, Brazillian (Mina), far sec 19, h 49, Greenv 4. Irvin, Virgil, Charles, Roy, Hazel, Harold.',
    label: 'Rural directory, 1910',
  },
  'directory-roy': {
    scan: directory25,
    source: 'darke-directory-1916-bankson',
    title: 'Page 25, Farm Journal Rural Directory of Darke County, 1916',
    words: 'Bankson, Roy farm hand 1h bds Rd D Greenville Grvl 16 Ind tel.',
    label: 'Farm Journal directory, 1916',
  },
  'lephart-1930': {
    scan: census1930Lephart,
    source: 'census-1930-lephart',
    title: 'Brown Township, Darke County, April 15, 1930',
    words:
      'Household 31: Fred N. Lephart, 47, Mary O., 42, and five children, the youngest Mary E., 2. Household 32: Henry Clawson, 68, and Alice A., 72',
    label: 'April 15, 1930',
  },
  'bankson-1930': {
    scan: census1930Bankson,
    source: 'census-1930-bankson',
    title: 'Brown Township, Darke County, April 17, 1930',
    words: 'Household 63: Roy Bankson, 32, Blanche E., 31, and five children, among them Boyce, 5',
    label: 'April 17, 1930',
  },
  'chic-photo': {
    scan: uniform,
    source: 'photo-boyce-bankson',
    title: 'Chic Bankson in uniform',
    words: 'a young man with short fair hair, in an Army jacket with ribbons and a round shoulder patch',
    label: 'Chic in uniform',
    share: 0.6,
  },
  'chic-job': {
    ...discharge,
    words: 'Military occupational specialty and number: fire control instrument operator, 645',
    label: 'His job, from his discharge paper',
  },
  'clipping-head': { ...letter, words: 'Bankson Gets Lost, Germans Give Directions' },
  'clipping-letter': {
    ...letter,
    words:
      '…blown up. Finally we ran into some German soldiers and we asked them if there was a bridge across the stream which they hadn’t blown up. They gave us directions, and sure enough, the directions were right.',
    label: 'From Chic’s letter, about spring 1945',
  },
  'chic-campaigns': { ...discharge, words: 'Battles and campaigns: Rhineland; Central Europe', share: 0.8 },
  'chic-overseas': {
    ...discharge,
    words: 'Left January 26, 1945 for the European theater; arrived February 6, 1945',
    label: 'Chic’s campaigns and his crossing, from his discharge paper',
  },
  'chic-drawing': {
    scan: drawing1945,
    source: 'drawing-boyce-bankson-1945',
    title: 'Drawing of Chic, Augsburg, September 14, 1945',
    words: 'an ink portrait of a young soldier in a jacket and tie, marked Augsburg, Germany, 14 Sept 45',
    label: 'Chic, drawn in Augsburg on September 14, 1945',
  },
  'contest-1946': {
    scan: contest1946,
    source: 'lephart-contest-1946',
    title: 'Ansonia Girl Wins District Contest',
    words:
      'Will compete for state declamation title. A Darke county girl, Mary Evelyn Lephart, of Ansonia, has qualified for the state finals in annual Prince of Peace declamation contests sponsored by the Ohio Council of Churches.',
    label: 'Greenville Daily Advocate, January 14, 1946',
    more: 'See it larger',
    share: 0.55,
  },
  'bankson-1950': {
    scan: census1950Boyce,
    source: 'census-1950-boyce-bankson',
    title: 'Greenville, April 1950',
    words: 'Boyce H. Bankson, head, 25, married; Mary E., wife, 22',
    label: 'Greenville, 1950',
  },
  'jobs-1950': {
    scan: census1950Boyce,
    source: 'census-1950-boyce-bankson',
    title: 'Greenville, April 1950',
    words: '45 hours, salesman, retail grocery; 48 hours, waitress, restaurant',
    share: 480 / 650,
  },
  'lephart-1950': {
    scan: census1950Lephart,
    source: 'census-1950-lephart',
    title: 'Brown Township, April 1950',
    words: 'Mary O. Lephart, head, 62, widowed; Alice A. Clawson, mother, 92, widowed',
    label: 'Her mother, Brown Township',
  },
  'roy-1950': {
    scan: census1950Roy,
    source: 'census-1950-roy-bankson',
    title: 'Brown Township, April 1950',
    words: 'Roy Bankson, head, 53, married; Blanche E., wife, 51',
    label: 'His parents, Brown Township',
  },
  'alice-head': {
    scan: century1958,
    source: 'clawson-100-1958',
    title: 'Alice Clawson at 100, page 1',
    words: 'Greenville Woman At The Century Mark; Gets Card From Eisenhower',
  },
  'alice-photo': {
    scan: century1958,
    source: 'clawson-100-1958',
    title: 'Alice Clawson at 100, page 1',
    words: 'Alice A. Clawson, a slim woman with dark hair, sitting in an armchair in a patterned dress',
    share: 0.5,
  },
  'alice-train': {
    scan: century1958p12,
    source: 'clawson-100-1958',
    title: 'Alice Clawson at 100, page 12',
    words:
      'She recalls hearing her mother tell of the night when the train bearing Lincoln’s body passed through Greenville in April 1865. The crowd stood around the railroad depot carrying “homemade torches” while they watched the funeral cortage.',
    label: 'Daily Advocate, 1958',
    more: 'See page 12',
  },
};

/** What the stage can show. Most are excerpts; the rest are drawn or set in type. */
export const PAPERS = {
  township: 'drawing',
  bound: 'court',
  trial: 'court', // Under the list of letters.
  film: 'film',
  seven: ['lephart-1850', 'moyer-1850', 'hendrickson-1850'],
  brazill: ['murphy-1850', 'brady-1860', 'obituary-1893'],
  history: ['history-horse', 'history-brick'],
  farms: ['directory-lephart'], // Above a drawing of the land.
  roy: ['directory-bankson', 'directory-roy'],
  visits: ['lephart-1930', 'bankson-1930'],
  soldier: ['chic-photo', 'chic-job'],
  letter: ['clipping-head', 'clipping-letter'],
  campaigns: ['chic-campaigns', 'chic-overseas'],
  drawing: ['chic-drawing'],
  contest: ['contest-1946'], // Above the recording.
  dunham: 'told',
  greenville: ['bankson-1950', 'jobs-1950', 'lephart-1950', 'roy-1950'],
  century: ['alice-head', 'alice-photo', 'alice-train'],
  rachels: 'tree',
} as const satisfies Record<string, 'drawing' | 'court' | 'film' | 'tree' | 'told' | readonly CropName[]>;
export type PaperName = keyof typeof PAPERS;

/** Height of an excerpt when it is one unit wide. */
export const tall = (name: CropName, phone = false) => {
  const { box, phone: shown } = boxes[name] as { box: number[]; phone?: number };
  return (box[3] / ((phone && shown) || box[2])) * (CROPS[name].share ?? 1);
};
