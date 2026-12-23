import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Facts come from dist/archive.json, which build_archive.py writes only after its
// link and privacy checks pass. Never read archive/*.json directly from here.
const archive = (part: 'people' | 'places' | 'sources' | 'events') =>
  file('dist/archive.json', { parser: text => JSON.parse(text)[part] });

const people = defineCollection({
  loader: archive('people'),
  schema: z.object({ name: z.string(), family: z.string(), living: z.boolean().optional() }),
});
const places = defineCollection({
  loader: archive('places'),
  schema: z.object({ name: z.string(), lat: z.number(), lng: z.number() }),
});
const sources = defineCollection({
  loader: archive('sources'),
  schema: z.object({ title: z.string(), kind: z.string(), url: z.url().optional(), file: z.string().optional() }),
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
    /** The year the chapter opens in, which puts the chapters in order. */
    starts: z.number(),
    description: z.string(),
    events: z.array(reference('events')),
    /** What we worked out ourselves, and why. */
    guesses: z
      .array(z.object({ claim: z.string(), why: z.string(), sources: z.array(reference('sources')).default([]) }))
      .default([]),
    sources: z.array(reference('sources')),
  }),
});

export const collections = { people, places, sources, events, chapters };
