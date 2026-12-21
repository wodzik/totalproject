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
  // Adresy, które już mają podkatalog (zasoby z Vite), zostają bez zmian.
  const juz = `(?!${base.slice(1)}/)`;
  for (const f of walk('dist').filter((f) => /\.(html|xml|txt)$/.test(f))) {
    let s = readFileSync(f, 'utf8');
    const before = s;
    s = s.replace(new RegExp(`(=["'])\\/${juz}(?=[\\w.#?-]|["'])`, 'g'), `$1${base}/`) // href="/kontakt", href="/"
      .replace(new RegExp(`url=\\/${juz}(?=[\\w.-]|["'])`, 'g'), `url=${base}/`);      // meta refresh przekierowań
    if (site) s = s.split(`${site}/`).join(`${site}${base}/`).split(`${site}${base}${base}/`).join(`${site}${base}/`); // canonical, og, sitemap
    if (s !== before) { writeFileSync(f, s); n++; }
  }
  console.log(`postbuild: podkatalog ${base} w ${n} plikach`);
}
