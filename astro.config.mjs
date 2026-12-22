import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// The new site lives in web/ while the original story map (index.html, site/)
// stays where it is. dist/ also holds the archive build, so pages go one level down.
export default defineConfig({
  srcDir: './web',
  publicDir: './web/public',
  outDir: './dist/web',
  integrations: [mdx()],
  redirects: { '/': '/chapters/livery/' },
  devToolbar: { enabled: false },
});
