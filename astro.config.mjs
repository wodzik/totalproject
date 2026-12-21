// @ts-check
import { defineConfig } from 'astro/config';

// Adresy jak w Drupalu: /obliczanie-pojemnosci-zbiornikow. build.format 'file' daje plik .html,
// a GitHub Pages serwuje go bez .html i bez ukośnika na końcu.
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://totalproject.eu',
  trailingSlash: 'never',
  build: { format: 'file' },
  redirects: {
    '/strona-glowna': '/',
  },
});
