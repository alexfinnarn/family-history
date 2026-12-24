import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Facts come from dist/archive.json, which build_archive.py writes only after its
// link and privacy checks pass. Never read research/archive/*.json directly from here.
const archive = (part: 'people' | 'places' | 'sources' | 'events') =>
  file('dist/archive.json', { parser: text => JSON.parse(text)[part] });

const people = defineCollection({
  loader: archive('people'),
  schema: z.object({
    name: z.string(),
    /** What the family called them, when it isn't their first name. */
    called: z.string().optional(),
    family: z.string(),
    parents: z.array(z.string()).default([]),
    spouses: z.array(z.string()).default([]),
    /** Kept apart in the archive, but we think they are one person. */
    likelySame: z.array(z.string()).default([]),
    born: z.string().optional(),
    died: z.string().optional(),
    living: z.boolean().optional(),
  }),
});
const places = defineCollection({
  loader: archive('places'),
  schema: z.object({ name: z.string(), lat: z.number(), lng: z.number() }),
});
/** Our saved copies, as paths inside research/. The first is the one a source opens. */
const files = z.array(z.object({ path: z.string(), caption: z.string() })).default([]);
const sources = defineCollection({
  loader: archive('sources'),
  schema: z.object({
    title: z.string(),
    kind: z.string(),
    url: z.url().optional(),
    citation: z.string().optional(),
    note: z.string().optional(),
    links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
    files,
  }),
});
const events = defineCollection({
  loader: archive('events'),
  schema: z.object({
    people: z.array(reference('people')),
    place: reference('places'),
    from: z.string().nullish(),
    to: z.string().nullish(),
    approx: z.boolean().optional(),
    event: z.string(),
    confidence: z.enum(['record', 'published', 'family account', 'family memory', 'inferred']),
    note: z.string().optional(),
    sources: z.array(reference('sources')).default([]),
  }),
});
const chapters = defineCollection({
  loader: glob({ base: './web/content/chapters', pattern: '*.mdx' }),
  schema: z.object({
    title: z.string(),
    years: z.string(),
    /** Its place in the story: the Finnarn side, then the Bankson side, then both together. */
    order: z.number(),
    description: z.string(),
    events: z.array(reference('events')),
    /** What we worked out ourselves, and why. */
    guesses: z
      .array(z.object({ claim: z.string(), why: z.string(), sources: z.array(reference('sources')).default([]) }))
      .default([]),
    sources: z.array(reference('sources')),
    /** Who each passage is about or names, by its title. The family tree links to it from their pages. */
    people: z.record(z.string(), z.array(z.string())),
    /** Whether it has scenes made with AI, so “How we know” explains their asterisk. */
    drawings: z.boolean().default(false),
    /** What a relative could send us: the title of the passage it belongs to, and what's missing.
     *  The few that matter most have a place in the help page's “Most wanted”, and what to ask for there. */
    gaps: z
      .array(z.object({ passage: z.string(), want: z.string(), most: z.object({ place: z.number(), ask: z.string() }).optional() }))
      .default([]),
  }),
});

export const collections = { people, places, sources, events, chapters };
