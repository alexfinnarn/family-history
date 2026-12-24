/** A path on this site, wherever it is hosted. GitHub Pages serves it from a folder, not the top of the address. */
export const at = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;

/** Where a passage is on its chapter's page: “Daddy” Holbrook is #daddy-holbrook. Renaming a passage breaks links to it. */
export const slug = (title: string) =>
  title
    .normalize('NFD')
    .replace(/[\u0300-\u036f’']/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
