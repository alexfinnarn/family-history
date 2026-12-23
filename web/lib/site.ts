/** A path on this site, wherever it is hosted. GitHub Pages serves it from a folder, not the top of the address. */
export const at = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;
