// The menu every page opens, and the search inside it. It is made as plain HTML, with its
// style and script in the two files beside this one, so the story map can use it too.
import { getCollection } from 'astro:content';
import { at } from '../lib/site';

/** Everything that isn't a chapter. */
const PAGES = [
  ['/', 'Front page'],
  ['/story-map/index.html', 'The story map'],
  ['/family/', 'The family tree'],
  ['/names/', 'What our names mean'],
  ['/videos/', 'The videos'],
  ['/how-we-found-it/', 'How we found it'],
  ['/help/', 'Help fill the gaps'],
];

const safe = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const link = (path: string, title: string, years = '') =>
  `<li><a href="${at(path)}">${safe(title)}</a>${years && ` <span>${safe(years)}</span>`}</li>`;

/** What the search says when it can't load. Only we see the first, in `npm run web:dev`. */
const BROKEN = import.meta.env.DEV
  ? 'There’s no search index yet. Run “npm run web:build” once, then reload.'
  : 'Search isn’t working just now. The lists below still are.';

/** The button. It stays hidden until menu.js is there to answer it. */
export const menuButton = '<button type="button" class="menu-open" data-menu aria-haspopup="dialog" hidden>Menu</button>';

export async function menuDialog() {
  const chapters = (await getCollection('chapters')).sort((a, b) => a.data.order - b.data.order);
  return `
<dialog id="menu" class="menu" aria-label="Menu" data-base="${at('')}" data-broken="${safe(BROKEN)}">
  <div class="menu-top">
    <label for="menu-search">Search names, places and words</label>
    <form role="search">
      <input type="search" id="menu-search" autocomplete="off" spellcheck="false" enterkeyhint="search">
    </form>
    <button type="button" class="menu-close">Close</button>
  </div>
  <p class="menu-status" role="status"></p>
  <ul class="menu-results" hidden></ul>
  <div class="menu-lists">
    <div>
      <nav aria-labelledby="menu-chapters">
        <p id="menu-chapters">Chapters</p>
        <ul>${chapters.map(({ id, data }) => link(`/chapters/${id}/`, data.title, data.years)).join('')}</ul>
      </nav>
      <nav class="menu-pages" aria-labelledby="menu-pages">
        <p id="menu-pages">Other ways in</p>
        <ul>${PAGES.map(([path, title]) => link(path, title)).join('')}</ul>
      </nav>
    </div>
    <nav class="menu-passages" aria-labelledby="menu-passages" hidden>
      <p id="menu-passages">In this chapter</p>
      <ul></ul>
    </nav>
  </div>
</dialog>`;
}
