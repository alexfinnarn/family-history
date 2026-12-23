import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// The website lives in web/. dist/ also holds the archive build, so pages go one level down.
export default defineConfig({
  srcDir: './web',
  publicDir: './web/public',
  outDir: './dist/web',
  integrations: [mdx()],
  devToolbar: { enabled: false },
});
