import { readFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// Search reads an index made from the finished pages, which `npm run web:dev` doesn't have. It
// borrows the one from the last `npm run web:build`, so words changed since then aren't in it.
const TYPES = { js: 'text/javascript', css: 'text/css', json: 'application/json' };
const searchInDev = {
  name: 'search-in-dev',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use(async (req, res, next) => {
        const file = req.url?.match(/\/pagefind\/((?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)+)(?:\?|$)/)?.[1];
        if (!file) return next();
        try {
          const body = await readFile(new URL(`./dist/web/pagefind/${file}`, import.meta.url));
          res.setHeader('Content-Type', TYPES[file.split('.').pop()] ?? 'application/octet-stream');
          res.end(body);
        } catch {
          next();
        }
      });
    },
  },
};

// The website lives in web/. dist/ also holds the archive build, so pages go one level down.
export default defineConfig({
  // GitHub Pages serves the site from a folder, so its workflow sets this to /family-history.
  base: process.env.SITE_BASE || '/',
  srcDir: './web',
  publicDir: './web/public',
  outDir: './dist/web',
  integrations: [mdx(), searchInDev],
  devToolbar: { enabled: false },
});
