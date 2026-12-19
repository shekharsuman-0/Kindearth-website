// Checks the static pages: shared header/footer up to date, every internal
// link points at a real page and section, and no page links to an app download.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { build, pages, ROOT } = require('../scripts/build');

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

test('shared header and footer are up to date on every page', () => {
  assert.deepStrictEqual(build({ check: true }), []);
});

test('every internal link points to a real page and section', () => {
  const broken = [];
  for (const page of pages()) {
    const html = read(page);
    for (const [, href] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:|data:)/.test(href)) continue;
      const [rawFile, hash] = href.split('#'); const file = rawFile.split('?')[0];
      const target = file || page;
      if (!fs.existsSync(path.join(ROOT, target))) { broken.push(`${page} -> ${href}`); continue; }
      if (hash && target.endsWith('.html') && !ids(read(target)).has(hash)) broken.push(`${page} -> ${href}`);
    }
  }
  assert.deepStrictEqual(broken, []);
});

test('every page has a title, a description and one main landmark', () => {
  for (const page of pages()) {
    const html = read(page);
    assert.match(html, /<title>[^<]+<\/title>/, page);
    assert.match(html, /<meta name="description" content="[^"]+">/, page);
    assert.strictEqual((html.match(/<main /g) || []).length, 1, page);
  }
});

test('no public app download links or store badges', () => {
  for (const page of pages()) {
    assert.doesNotMatch(read(page), /play\.google\.com|apps\.apple\.com|\.apk\b|expo\.dev\/artifacts/i, page);
  }
});
