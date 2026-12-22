// Tells a chapter's stage which passage the reader has reached.
export const narrow = matchMedia('(max-width: 60rem)');

export function onReading(passages: HTMLElement[], show: (passage: HTMLElement) => void) {
  let watcher: IntersectionObserver;
  const watch = () => {
    watcher?.disconnect();
    // The line passages cross: mid-screen, or below the stage where it sits on top.
    const line = narrow.matches ? '-72% 0px -27% 0px' : '-50% 0px -49% 0px';
    watcher = new IntersectionObserver(
      entries => {
        const reached = entries.find(e => e.isIntersecting)?.target;
        if (reached) show(reached as HTMLElement);
      },
      { rootMargin: line },
    );
    passages.forEach(p => watcher.observe(p));
  };
  watch();
  narrow.addEventListener('change', watch);
}
