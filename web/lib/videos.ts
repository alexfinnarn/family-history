// The videos made by web/trailer/. Both are on Vimeo, and this is the one place that says where.
import type { ImageMetadata } from 'astro';
import filmPoster from '../trailer/film-poster.webp';
import trailerPoster from '../trailer/poster.webp';

export interface Video {
  /** Its number on Vimeo. */
  id: string;
  poster: ImageMetadata;
  /** The words on the button. */
  label: string;
  /** What a screen reader calls the player. */
  title: string;
  length: string;
}

export const FILM: Video = {
  id: '1257967335',
  poster: filmPoster,
  label: 'Watch the film',
  title: 'The film of Abraham Bankson’s case',
  length: 'Just under six minutes, with sound.',
};
export const TRAILER: Video = {
  id: '1257689880',
  poster: trailerPoster,
  label: 'Watch the trailer',
  title: 'The trailer for How we got to Greenville',
  length: 'A little over a minute, with sound.',
};
