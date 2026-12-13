/**
 * Renames the app everywhere it appears (header, browser tab, footer, README, server messages).
 *   npm run rename -- "New Name"
 * The current name is stored in brand.json.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const brandFile = path.join(root, 'brand.json');
const next = process.argv.slice(2).join(' ').trim();
if (!next) { console.error('Usage: npm run rename -- "New Name"'); process.exit(1); }

const current = JSON.parse(fs.readFileSync(brandFile, 'utf8')).name;
if (next === current) { console.log(`The name is already "${current}".`); process.exit(0); }

const SKIP_DIRS = new Set(['node_modules', 'dist', '.git']);
const SKIP_FILES = new Set(['package-lock.json', 'model.json']);
const EXT = new Set(['.js', '.jsx', '.json', '.html', '.md', '.css', '.yml', '.yaml', '.txt', '.bat']);
let files = 0, hits = 0;

(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(p); continue; }
    if (SKIP_FILES.has(e.name) || !EXT.has(path.extname(e.name))) continue;
    const text = fs.readFileSync(p, 'utf8');
    if (!text.includes(current)) continue;
    hits += text.split(current).length - 1;
    fs.writeFileSync(p, text.split(current).join(next));
    files++;
  }
})(root);

fs.writeFileSync(brandFile, JSON.stringify({ name: next }, null, 2) + '\n');
console.log(`Renamed "${current}" to "${next}" (${hits} places in ${files} files).`);
