// Who is related to whom, and where each of them comes into the story. The archive says who
// their parents and spouses were, and each chapter says who its passages name.
import { getCollection, type CollectionEntry } from 'astro:content';
import { at, slug } from './site';

/** Where the tree starts. Everyone else is behind them. */
export const GRANDPARENTS = ['theodore-lincoln-finnarn', 'jeannie-kelman', 'boyce-bankson', 'mary-evelyn-lephart'];

/** Nobody living has a page, or a link to one. */
const entries = (await getCollection('people')).filter(p => !p.data.living);

/** “Theodore Finnarn” is Theodore, and “Sarah J. (Moyer) Lephart” is Sarah. */
const firstName = ({ name, called }: CollectionEntry<'people'>['data']) =>
  called ??
  name
    .replace(/,.*$/, '')
    .replace(/\s*\([^)]*\)/, '')
    .replace(/\s+\S+$/, '')
    .replace(/(\s+[A-Z]\.)+$/, '');

export const years = ({ born, died }: { born?: string; died?: string }) =>
  born && died ? `${born} to ${died}` : born ? `Born ${born}` : died ? `Died ${died}` : '';

const nodes = new Map(entries.map(({ id, data }) => [id, { ...data, id, first: firstName(data), years: years(data), href: at(`/family/${id}/`) }]));
export type Person = NonNullable<ReturnType<typeof nodes.get>>;

const find = (ids: string[]) => ids.flatMap(id => nodes.get(id) ?? []);
export const everyone = [...nodes.values()];
export const grandparents = find(GRANDPARENTS);
export const parentsOf = (person: Person) => find(person.parents);
export const spousesOf = (person: Person) => find(person.spouses);
export const likelySameAs = (person: Person) => find(person.likelySame);
export const childrenOf = (person: Person) =>
  everyone.filter(p => p.parents.includes(person.id)).sort((a, b) => (a.born ?? '9999').localeCompare(b.born ?? '9999'));

/** The way back to each ancestor from the grandparent they are behind, ending with them. */
const trails = new Map(grandparents.map(p => [p.id, [p]]));
for (const [id, trail] of trails) {
  // Parents join the end of the map, so this reaches them too.
  for (const parent of parentsOf(nodes.get(id)!)) if (!trails.has(parent.id)) trails.set(parent.id, [...trail, parent]);
}
export const isAncestor = (person: Person) => trails.has(person.id);
/** Generations in the longest direct line (including the grandparent). */
export const maxDepth = Math.max(...[...trails.values()].map(trail => trail.length));

function offLineLink(person: Person): { via: 'parent' | 'spouse'; link: Person } {
  const parent = parentsOf(person).find(isAncestor);
  if (parent) return { via: 'parent', link: parent };
  const spouse = spousesOf(person).find(isAncestor);
  if (spouse) return { via: 'spouse', link: spouse };
  throw new Error(`“${person.id}” isn’t connected to the four grandparents, so the family tree can’t place them.`);
}

/** The breadcrumb. Anyone off the direct line follows the relative who connects them to it. */
export function trailTo(person: Person): Person[] {
  const direct = trails.get(person.id);
  if (direct) return direct;
  return [...trails.get(offLineLink(person).link.id)!, person];
}

/** How they fit in, without guessing anything the archive doesn't say. */
export function relation(person: Person): string {
  const trail = trailTo(person);
  if (isAncestor(person)) {
    const back = trail.length - 1;
    if (!back) return 'One of the four grandparents';
    return `${trail[0].first}’s ${'great-'.repeat(Math.max(0, back - 2))}${back > 1 ? 'grand' : ''}parent`;
  }
  const { via, link } = offLineLink(person);
  if (via === 'parent') return `Child of ${parentsOf(person).map(p => p.first).join(' and ')}`;
  return `Married to ${link.name}`;
}

const chapters = (await getCollection('chapters')).sort((a, b) => a.data.order - b.data.order);
for (const { id, body, data } of chapters) {
  const passages = [...(body ?? '').matchAll(/<Scene\b[^>]*?\s+title="([^"]*)"/g)].map(m => m[1]);
  const listed = Object.keys(data.people);
  const missing = passages.find(title => !listed.includes(title));
  if (missing) throw new Error(`“${id}” doesn’t say who is in “${missing}”. Add it to the chapter’s people, with [] if it names nobody.`);
  const extra = listed.find(title => !passages.includes(title));
  if (extra) throw new Error(`“${id}” lists people for “${extra}”, but has no passage with that title.`);
  for (const [title, who] of Object.entries(data.people)) {
    const stranger = who.find(person => !nodes.has(person));
    if (stranger) throw new Error(`“${id}” lists “${stranger}” in “${title}”, but nobody in the archive with a page has that id.`);
  }
}

/** Every passage that names someone, by chapter. */
export const storyOf = (person: Person) =>
  chapters
    .map(({ id, data }) => ({
      title: data.title,
      years: data.years,
      href: at(`/chapters/${id}/`),
      passages: Object.entries(data.people)
        .filter(([, who]) => who.includes(person.id))
        .map(([title]) => ({ title, href: at(`/chapters/${id}/#${slug(title)}`) })),
    }))
    .filter(({ passages }) => passages.length);

/** Everyone a chapter names, in the order they come into it. */
export const peopleIn = (chapter: CollectionEntry<'chapters'>) => find([...new Set(Object.values(chapter.data.people).flat())]);
