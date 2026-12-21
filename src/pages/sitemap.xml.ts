// Mapa strony dla wyszukiwarek.
import { site } from '../data/site';
export function GET() {
  const paths = ['/', '/obliczanie-pojemnosci-zbiornikow', '/kontakt'];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${site.url}${p === '/' ? '/' : p}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
