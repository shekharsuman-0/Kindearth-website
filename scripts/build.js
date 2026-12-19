// Copies the shared header and footer (partials/*.html) into every page, so
// they only need editing in one place. The pages stay plain HTML, so GitHub
// Pages publishes them exactly as before.
//   npm run pages            -> update the pages
//   npm run pages -- --check -> only report pages that are out of date

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const PARTIALS = ['header', 'footer'];

function pages() {
  return fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();
}

function partial(name, page) {
  const html = fs.readFileSync(path.join(ROOT, 'partials', `${name}.html`), 'utf8').trim();
  // mark links to the current page so the menu shows where you are
  return html.split(`href="${page}"`).join(`href="${page}" aria-current="page"`);
}

// Tag each local script and stylesheet with a short hash of its contents (?v=...), so a visitor's
// browser fetches a changed file straight away instead of keeping an old copy.
function stamp(html) {
  return html.replace(/((?:src|href)=")((?:\.\/)?assets\/[^"?#]+\.(?:js|css))(?:\?v=[0-9a-f]+)?(")/g, (m, a, file, c) => {
    const p = path.join(ROOT, file);
    if (!fs.existsSync(p)) return m;
    const h = crypto.createHash('md5').update(fs.readFileSync(p).toString('utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
    return a + file + '?v=' + h + c;
  });
}

function render(source, page) {
  // keep whichever line endings the page already uses (Git may convert them on Windows)
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  let out = source;
  for (const name of PARTIALS) {
    const re = new RegExp(`(<!-- include:${name} -->)[\\s\\S]*?(<!-- /include:${name} -->)`);
    if (!re.test(out)) throw new Error(`${page} is missing the <!-- include:${name} --> markers`);
    const body = partial(name, page).replace(/\r?\n/g, eol);
    out = out.replace(re, (_, open, close) => `${open}${eol}${body}${eol}${close}`);
  }
  return stamp(out);
}

function build({ check = false } = {}) {
  const stale = [];
  for (const page of pages()) {
    const file = path.join(ROOT, page);
    const source = fs.readFileSync(file, 'utf8');
    const result = render(source, page);
    if (result !== source) {
      stale.push(page);
      if (!check) fs.writeFileSync(file, result);
    }
  }
  return stale;
}

module.exports = { build, pages, ROOT };

if (require.main === module) {
  const check = process.argv.includes('--check');
  const stale = build({ check });
  if (check && stale.length) {
    console.error(`Out of date, run "npm run pages": ${stale.join(', ')}`);
    process.exit(1);
  }
  console.log(check ? 'All pages up to date.' : `Updated: ${stale.join(', ') || 'nothing'}`);
}
