// Fecha y hora: 2026-12-19 15:42:00-04:00
// Genera public/sitemap.xml con las rutas públicas principales y artículos de blog.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const siteUrl = (process.env.VITE_SITE_URL || 'https://olivaluxurymassage.com').replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);

const urls = [
  { loc: '/', changefreq: 'weekly', priority: '1.0' },
  { loc: '/masajes', changefreq: 'weekly', priority: '0.9' },
  { loc: '/blog', changefreq: 'weekly', priority: '0.8' },
  { loc: '/blog/beneficios-del-masaje-contra-el-estres-cotidiano', changefreq: 'monthly', priority: '0.7' },
  { loc: '/blog/como-las-piedras-calientes-restauran-tu-energia', changefreq: 'monthly', priority: '0.7' },
  { loc: '/blog/aromaterapia-y-aceite-de-oliva-en-tu-ritual', changefreq: 'monthly', priority: '0.7' },
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${siteUrl}${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(root, 'public', 'sitemap.xml'), xml, 'utf8');
console.log(`Sitemap generado en public/sitemap.xml (${urls.length} URLs).`);
