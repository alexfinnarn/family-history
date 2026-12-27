// Opens the menu, lists the passages of the chapter being read, and searches the site.
const menu = document.querySelector('#menu');
const input = menu.querySelector('#menu-search');
const status = menu.querySelector('.menu-status');
const found = menu.querySelector('.menu-results');
const lists = menu.querySelector('.menu-lists');
const { base, broken } = menu.dataset;

/** @param {string} tag @param {object} props @param {...(string | Node)} inside */
const make = (tag, props, ...inside) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...inside);
  return el;
};

// Where we are. The passages come from the page itself, so they are always the ones it has.
const path = p => p.replace(/\/index\.html$/, '/');
for (const a of lists.querySelectorAll('a')) {
  if (path(new URL(a.href).pathname) === path(location.pathname)) a.setAttribute('aria-current', 'page');
}
const scenes = [...document.querySelectorAll('.scene[id]')];
const passages = scenes.map(scene => make('a', { href: `#${scene.id}` }, scene.querySelector('h2').textContent));
const passageList = menu.querySelector('.menu-passages');
passageList.hidden = !passages.length;
passageList.querySelector('ul').append(...passages.map(a => make('li', {}, a)));

for (const button of document.querySelectorAll('[data-menu]')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const middle = innerHeight / 2;
    scenes.forEach((scene, i) => {
      const { top, bottom } = scene.getBoundingClientRect();
      if (top <= middle && bottom > middle) passages[i].setAttribute('aria-current', 'location');
      else passages[i].removeAttribute('aria-current');
    });
    menu.showModal();
    menu.scrollTop = 0;
    // Only the search button goes straight to the box, so the menu doesn't bring up a phone's keyboard.
    (button.dataset.menu === 'search' ? input : menu.querySelector('.menu-close')).focus();
  });
}
menu.addEventListener('close', () => {
  if (!input.value && found.hidden && !status.textContent) return;
  input.value = '';
  found.replaceChildren();
  found.hidden = true;
  lists.hidden = false;
  status.textContent = '';
});
menu.querySelector('.menu-close').addEventListener('click', () => menu.close());
menu.addEventListener('click', event => {
  // A click on the dialog itself is on the backdrop, because everything in it is inside something else.
  const box = menu.getBoundingClientRect();
  const outside = event.clientY > box.bottom || event.clientX < box.left || event.clientX > box.right;
  if (event.target === menu ? outside : event.target.closest('a')) menu.close();
});

// The button leaves as the reader scrolls down, so it's never over the pictures, and comes back on the way up.
const bar = document.querySelector('.menu-bar');
if (bar) {
  let last = scrollY;
  const keep = () => {
    bar.classList.remove('away');
    last = scrollY;
  };
  addEventListener('scroll', () => {
    if (scrollY < 40 || scrollY < last - 4) keep();
    else if (scrollY > last + 4) {
      bar.classList.add('away');
      last = scrollY;
    }
  }, { passive: true });
  addEventListener('hashchange', keep);
  addEventListener('stage:jumped', keep);
  if (location.hash) addEventListener('load', keep, { once: true });
}

// Pagefind writes its index after the site is built. `npm run web:dev` borrows the last one (astro.config.mjs).
let engine;
const load = () =>
  (engine ??= import(/* @vite-ignore */ `${base}/pagefind/pagefind.js`).then(
    async pagefind => {
      // Chapters are far longer than the other pages, and by default that counts against them.
      await pagefind.options({ baseUrl: `${base}/`, excerptLength: 20, ranking: { pageLength: 0.2 } });
      return pagefind;
    },
    error => {
      engine = undefined;
      throw error;
    },
  ));
input.addEventListener('focus', () => load().catch(() => {}), { once: true });

/** A chapter gives up to three passages. Any other page is one result. */
const places = ({ url, excerpt, meta, sub_results: parts }) => {
  if (meta.kind !== 'Chapter') return [{ url, excerpt, title: meta.title, from: meta.kind }];
  return [...parts]
    // The story comes before its list of records, which repeats most of the names in it.
    .sort((a, b) => Number(a.url.endsWith('#how')) - Number(b.url.endsWith('#how')) || b.locations.length - a.locations.length)
    .slice(0, 3)
    // The headings are what Pagefind sees, but a passage's address is its section's.
    .map(part => ({ url: part.url.replace(/-title$/, ''), excerpt: part.excerpt, title: part.title, from: meta.title }));
};

async function search() {
  const words = input.value.trim();
  lists.hidden = Boolean(words);
  if (!words) {
    found.hidden = true;
    status.textContent = '';
    return;
  }
  try {
    const answer = await (await load()).debouncedSearch(words, {}, 150);
    if (!answer) return; // The reader has typed something else since.
    const pages = await Promise.all(answer.results.slice(0, 10).map(result => result.data()));
    if (words !== input.value.trim()) return;
    const results = pages.flatMap(places);
    found.replaceChildren(
      ...results.map(({ url, title, from, excerpt }) =>
        make(
          'li',
          {},
          make('a', { href: url }, title),
          ...(from ? [' ', make('span', {}, from)] : []),
          // Pagefind has already escaped the words, and marks the ones that match.
          make('p', { innerHTML: excerpt }),
        ),
      ),
    );
    found.hidden = !results.length;
    status.textContent = results.length
      ? `${results.length} ${results.length === 1 ? 'place' : 'places'} to look`
      : `Nothing here for “${words}”. Try a surname, a town or one plain word.`;
  } catch {
    if (words !== input.value.trim()) return;
    found.hidden = true;
    lists.hidden = false;
    status.textContent = broken;
  }
}
input.addEventListener('input', search);
menu.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  found.querySelector('a')?.focus();
});
