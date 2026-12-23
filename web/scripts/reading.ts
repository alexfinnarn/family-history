// Tells a chapter's stage which passage the reader has reached.
export const narrow = matchMedia('(width < 60rem)');

export function onReading(passages: HTMLElement[], show: (passage: HTMLElement) => void) {
  let watcher: IntersectionObserver;
  let current: HTMLElement | undefined;
  const watch = () => {
    watcher?.disconnect();
    // The line passages cross: mid-screen, or on a phone just above the screen, once the
    // new passage's words cover the picture that is about to change.
    const line = narrow.matches ? '3% 0px -102% 0px' : '-50% 0px -49% 0px';
    watcher = new IntersectionObserver(
      entries => {
        const reached = entries.find(e => e.isIntersecting)?.target;
        if (!reached) return;
        current = reached as HTMLElement;
        show(current);
      },
      { rootMargin: line },
    );
    passages.forEach(p => watcher.observe(p));
  };
  watch();
  narrow.addEventListener('change', watch);
  // On a phone the words may be covering a link the keyboard has just reached.
  document.querySelector('#stage')!.addEventListener('focusin', event => {
    if (narrow.matches && (event.target as Element).matches(':focus-visible')) current?.scrollIntoView({ block: 'end' });
  });
}
