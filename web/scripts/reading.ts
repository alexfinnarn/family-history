// Tells a chapter's stage which passage the reader has reached.
export const narrow = matchMedia('(width < 60rem)');

let moved = false;
for (const input of ['wheel', 'touchmove', 'keydown']) addEventListener(input, () => (moved = true), { once: true, passive: true });
/** Show the stage. The page grows when it arrives, so a link to a passage is followed again,
    unless the reader has already moved. A reload or the back button returns by itself. */
export function showStage() {
  document.documentElement.classList.add('has-stage');
  const [arrival] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (location.hash && !moved && arrival?.type === 'navigate') document.getElementById(location.hash.slice(1))?.scrollIntoView();
  // Keep the address on the passage being read, so copying it gives a link to that passage.
  let settled = 0;
  addEventListener('scroll', () => {
    clearTimeout(settled);
    settled = window.setTimeout(() => {
      const middle = innerHeight / 2;
      const here = [...document.querySelectorAll('.scene')].find(s => {
        const { top, bottom } = s.getBoundingClientRect();
        return top <= middle && bottom > middle;
      });
      const hash = here ? `#${here.id}` : '';
      if (hash !== location.hash) history.replaceState(history.state, '', location.pathname + location.search + hash);
    }, 300);
  }, { passive: true });
}

export function onReading(passages: HTMLElement[], show: (passage: HTMLElement) => void) {
  const stage = document.querySelector<HTMLElement>('#stage')!;
  let watcher: IntersectionObserver;
  let current: HTMLElement | undefined;
  // On a phone the stage sits behind .story until a passage's window reaches it.
  const syncInert = () => {
    stage.inert = narrow.matches && !current?.matches('.scene');
  };
  const watch = () => {
    watcher?.disconnect();
    syncInert();
    // The line passages cross: mid-screen, or on a phone just above the screen, once the
    // new passage's words cover the picture that is about to change.
    const line = narrow.matches ? '3% 0px -102% 0px' : '-50% 0px -49% 0px';
    watcher = new IntersectionObserver(
      entries => {
        const reached = entries.find(e => e.isIntersecting)?.target;
        if (!reached) return;
        current = reached as HTMLElement;
        syncInert();
        show(current);
      },
      { rootMargin: line },
    );
    passages.forEach(p => watcher.observe(p));
  };
  watch();
  narrow.addEventListener('change', watch);
  // On a phone the words may be covering a link the keyboard has just reached.
  stage.addEventListener('focusin', event => {
    if (narrow.matches && (event.target as Element).matches(':focus-visible') && current?.matches('.scene')) {
      current.scrollIntoView({ block: 'end' });
    }
  });
}
