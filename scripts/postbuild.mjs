// Tylko na czas testów pod adresem z podkatalogiem (np. wodzik.github.io/totalproject):
// zmienna PUBLIC_BASE dopisuje podkatalog do wszystkich adresów zaczynających się od „/”.
// Na docelowej domenie zmienna jest pusta i nic się nie zmienia.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const base = (process.env.PUBLIC_BASE || '').replace(/\/$/, '');
if (base) {
  const site = (process.env.PUBLIC_SITE_URL || '').replace(/\/$/, '');
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  let n = 0;
  for (const f of walk('dist').filter((f) => /\.(html|css|xml|txt|js)$/.test(f))) {
    let s = readFileSync(f, 'utf8');
    const before = s;
    if (f.endsWith('.js')) {
      s = s.replace(/(["'`])\/_astro\//g, `$1${base}/_astro/`);   // dynamiczne importy skryptów
    } else {
      s = s.replace(/(=["'])\/(?=[\w.#-]|["'])/g, `$1${base}/`)   // href="/kontakt", src="/_astro/…", href="/"
        .replace(/(, ?)\/_astro\//g, `$1${base}/_astro/`)          // kolejne pozycje srcset
        .replace(/url=\/(?=[\w.-]|["'])/g, `url=${base}/`)         // meta refresh przekierowań
        .replace(/url\((["']?)\/(?=[\w.-])/g, `url($1${base}/`);   // czcionki i tła w CSS
      if (site) s = s.split(`${site}/`).join(`${site}${base}/`);   // pełne adresy: canonical, og, sitemap
    }
    if (s !== before) { writeFileSync(f, s); n++; }
  }
  console.log(`postbuild: podkatalog ${base} w ${n} plikach`);
}
