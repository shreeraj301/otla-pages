// tells indexnow (bing, yandex and others) that the sitemap urls changed.
// dry run by default: prints the payload and sends nothing. run it for real only after a merge to main
// has deployed to https://otlapages.com:
//   node tools/indexnow.js            (dry run)
//   node tools/indexnow.js --send     (live ping, production only)
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HOST = 'otlapages.com';
const keyFile = fs.readdirSync(ROOT).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('no indexnow key file (32 hex chars + .txt) at the repo root');
const key = fs.readFileSync(path.join(ROOT, keyFile), 'utf8');
if (key !== keyFile.slice(0, -4)) throw new Error(`${keyFile} must hold only its key, no whitespace`);

const urlList = [...fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1]);
const body = { host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList };

if (!process.argv.includes('--send')) {
  console.log(JSON.stringify(body, null, 2));
  console.log(`dry run: ${urlList.length} urls, nothing sent. add --send after the production deploy.`);
} else {
  fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  }).then((r) => { console.log(`indexnow: ${r.status} ${r.statusText} for ${urlList.length} urls`); if (r.status >= 300) process.exitCode = 1; });
}
