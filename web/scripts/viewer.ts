import type OpenSeadragon from 'openseadragon';

// Links marked data-zoom open here. Without JavaScript they go to the image.
const dialog = document.querySelector<HTMLDialogElement>('#viewer')!;
const title = document.querySelector('#viewer-title')!;
const original = document.querySelector<HTMLAnchorElement>('#viewer-original')!;
let viewer: OpenSeadragon.Viewer | undefined;

document.addEventListener('click', async event => {
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-zoom]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  title.textContent = link.dataset.title ?? '';
  original.hidden = !link.dataset.original;
  if (link.dataset.original) original.href = link.dataset.original;
  else original.removeAttribute('href');
  dialog.showModal();
  const { default: OSD } = await import('openseadragon');
  if (!dialog.open) return;
  const source = link.dataset.zoom!;
  viewer?.destroy();
  viewer = OSD({
    id: 'viewer-image',
    tileSources: (source.endsWith('info.json') ? source : { type: 'image', url: source }) as string,
    crossOriginPolicy: 'Anonymous',
    showNavigationControl: false,
    visibilityRatio: 0.6,
    maxZoomPixelRatio: 3,
    immediateRender: matchMedia('(prefers-reduced-motion: reduce)').matches,
  });
  viewer.addHandler('open-failed', () => {
    title.textContent = 'This image could not load. Check your connection, then close this and try again.';
  });
});

dialog.addEventListener('click', event => {
  const action = (event.target as Element).closest('button')?.dataset.do;
  if (action === 'close') dialog.close();
  if (action === 'in') viewer?.viewport.zoomBy(1.6);
  if (action === 'out') viewer?.viewport.zoomBy(1 / 1.6);
});
dialog.addEventListener('close', () => {
  viewer?.destroy();
  viewer = undefined;
});
