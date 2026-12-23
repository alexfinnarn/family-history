import type { ImageMetadata } from 'astro';

const scans = import.meta.glob<{ default: ImageMetadata }>('../../research/records/*.jpg');

/** What a link needs to open a saved page in the viewer, with a way on to its source. */
export const openPage = (image: ImageMetadata, title: string, original?: string): Record<string, string> => {
  const attrs: Record<string, string> = { href: image.src, 'data-zoom': image.src, 'data-title': title };
  if (original) attrs['data-original'] = original;
  return attrs;
};

/** Our own copy of a source, if one is saved. Takes a path like records/1850-census-moyer.jpg. */
export const scan = async (path?: string) => (path ? (await scans[`../../research/${path}`]?.())?.default : undefined);
