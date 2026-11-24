// rewrites sitemap.xml with real lastmod dates: each url gets the date of the last git commit
// that touched the file behind it. same urls, same order. run after build-routes and build-text.
//   node tools/build-sitemap.js
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const HOST = 'https://otlapages.com';
const FILE = path.join(ROOT, 'sitemap.xml');

const today = () => new Date().toISOString().slice(0, 10);

function source(loc) {
  const p = loc.slice(HOST.length) || '/';
  if (p === '/') return 'index.html';
  if (p === '/about') return 'about.html';
  if (p === '/resume') return 'resume.html';
  return `pages${p}.html`;
}

function lastmod(rel) {
  if (!fs.existsSync(path.join(ROOT, rel))) throw new Error(`no source file for sitemap url: ${rel}`);
  let d = '';
  try {
    d = execFileSync('git', ['log', '-1', '--format=%cs', '--', rel], { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch (e) { d = ''; }
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && d > '2000-01-01' ? d : today();
}

const locs = [...fs.readFileSync(FILE, 'utf8').matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1]);
if (!locs.length) throw new Error('sitemap.xml has no urls');
const rows = locs.map((loc) => ({ loc, mod: lastmod(source(loc)) }));
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + rows.map((r) => `  <url><loc>${r.loc}</loc><lastmod>${r.mod}</lastmod></url>`).join('\n')
  + '\n</urlset>\n';
fs.writeFileSync(FILE, xml);
const mods = rows.map((r) => r.mod).sort();
console.log(`sitemap.xml: ${rows.length} urls, lastmod ${mods[0]} to ${mods[mods.length - 1]}`);
