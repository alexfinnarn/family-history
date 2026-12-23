import type { ImageMetadata } from 'astro';
import boxes from './crops.json';
import census1850Lephart from '../../../research/records/1850-census-lephart.jpg';
import census1850Moyer from '../../../research/records/1850-census-moyer.jpg';
import history259 from '../../../research/records/1900-darke-county-p259.jpg';
import directory289 from '../../../research/records/1910-darke-rural-directory-p289.jpg';
import directory333 from '../../../research/records/1910-darke-rural-directory-p333.jpg';
import directory25 from '../../../research/records/1916-darke-farm-directory-p25.jpg';
import census1930Lephart from '../../../research/records/1930-census-lephart.jpg';
import census1930Bankson from '../../../research/records/1930-census-bankson.jpg';
import census1950Boyce from '../../../research/records/1950-census-boyce-bankson.jpg';
import census1950Lephart from '../../../research/records/1950-census-lephart.jpg';
import census1950Roy from '../../../research/records/1950-census-roy-bankson.jpg';

export type CropName = keyof typeof boxes;
interface Crop {
  /** The scan this was cut from, opened when the excerpt is selected. */
  scan: ImageMetadata;
  /** The source id in research/archive/sources.json, for linking to the original. */
  source: string;
  title: string;
  /** What the excerpt says, for anyone who can’t see it. */
  words: string;
  label?: string;
  /** How wide to show it beside its neighbors, from 0 to 1. */
  share?: number;
}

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
};

/** What the stage can show. Most are excerpts; the rest are drawn or set in type. */
export const PAPERS = {
  township: 'drawing',
  bound: 'court',
  trial: 'court',
  seven: ['lephart-1850', 'moyer-1850', 'hendrickson-1850'],
  history: ['history-horse', 'history-brick'],
  farms: ['directory-lephart'], // Above a drawing of the land.
  roy: ['directory-bankson', 'directory-roy'],
  visits: ['lephart-1930', 'bankson-1930'],
  rachels: 'tree',
  greenville: ['bankson-1950', 'jobs-1950', 'lephart-1950', 'roy-1950'],
} as const satisfies Record<string, 'drawing' | 'court' | 'tree' | readonly CropName[]>;
export type PaperName = keyof typeof PAPERS;

/** Height of an excerpt when it is one unit wide. */
export const tall = (name: CropName, phone = false) => {
  const { box, phone: shown } = boxes[name] as { box: number[]; phone?: number };
  return (box[3] / ((phone && shown) || box[2])) * (CROPS[name].share ?? 1);
};
