// How a reader sends us something. Email comes first: it needs no account, takes a photo
// from a phone, and stays private until we decide what to publish.
import { slug } from './site';

/** Where the emails go. Anyone can see it on the site. */
export const CONTACT = 'alex.finnarn@gmail.com';

const PUBLISHED = 'https://alexfinnarn.github.io/family-history';
export const REPO = 'https://github.com/alexfinnarn/family-history';
export const ISSUES = `${REPO}/issues/new/choose`;

const mail = (subject: string, body: string[]) =>
  `mailto:${CONTACT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.join('\r\n'))}`;
const QUESTIONS = ['What I have or know:', '', '', 'Who it shows or is about, and roughly when:', '', '', 'Is it OK to put on the website, where anyone can see it?', '', '', 'Name to credit:', ''];

/** An email about one passage, with a link back to it. */
export const writeAbout = (chapter: { id: string; title: string }, passage: string) =>
  mail(`How we got to Greenville: ${chapter.title} - ${passage}`, [`About: ${PUBLISHED}/chapters/${chapter.id}/#${slug(passage)}`, '', ...QUESTIONS]);
/** An email about anything else. */
export const write = mail('How we got to Greenville', QUESTIONS);
