// Writes static HTML entry points for the Wrapped pages so social crawlers (which don't run JS)
// see the right title and preview image. Run after `vite build`.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, '../dist');
const SITE_URL = 'https://xrm.jukkan.com';

const plugins = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/plugins.json'), 'utf-8')).value;
const newThisYear = plugins.filter((p) => (p.mctools_firstreleasedate || '').startsWith('2026')).length;

const pages = [
  {
    route: '2026',
    title: 'XrmToolBox 2026 Wrapped',
    description: `${newThisYear} new XrmToolBox plugins in 2026. Walk through the community's year in plugins.`,
    image: `${SITE_URL}/wrapped/card-hero.png`,
  },
  {
    route: '2026/stats',
    title: 'XrmToolBox 2026 Wrapped: full stats',
    description: "The numbers behind the community's year in XrmToolBox plugins.",
    image: `${SITE_URL}/wrapped/card-hero.png`,
  },
];

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const setMeta = (html, attr, name, value) =>
  html.replace(new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`), `$1${escape(value)}$2`);

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf-8');

for (const page of pages) {
  const url = `${SITE_URL}/${page.route}`;
  let html = template.replace(/<title>[^<]*<\/title>/, `<title>${escape(page.title)}</title>`);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  html = setMeta(html, 'name', 'description', page.description);
  for (const [attr, name, value] of [
    ['property', 'og:url', url],
    ['property', 'og:title', page.title],
    ['property', 'og:description', page.description],
    ['property', 'og:image', page.image],
    ['name', 'twitter:title', page.title],
    ['name', 'twitter:description', page.description],
    ['name', 'twitter:image', page.image],
  ]) {
    html = setMeta(html, attr, name, value);
  }
  html = html.replace(/(<meta property="og:image:alt" content=")[^"]*(")/, `$1${escape(page.title)}$2`);
  const out = path.join(dist, page.route, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log(`Wrote ${path.relative(dist, out)}`);
}
