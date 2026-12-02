#!/usr/bin/env node
// README helpers for the audit skill. Run from the project root.
//
//   node readme.mjs status [--from docs/STANDARDS.md] [--write README.md] [--public]
//   node readme.mjs check [--readme README.md] [--docs] [--render]
//
// status: builds the "Standards status" block (a summary line, a pie chart, and a table per
//         checklist when there are several) from docs/STANDARDS.md. With --write it replaces the
//         block between the dev-standards markers in the README, or appends it. --public shows
//         totals only, for public repos.
// check:  verifies relative links, anchors (also into other Markdown files), images and code
//         fences, and looks for secrets, personal emails and phone numbers. --docs also checks
//         every .md file under docs/. --render draws every Mermaid diagram to catch syntax
//         errors and diagrams taller than a screen; it loads Mermaid from cdn.jsdelivr.net, so
//         ask before the first run.

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const START = '<!-- dev-standards:status:start -->';
const END = '<!-- dev-standards:status:end -->';
const AREAS = {
  SEC: 'Security', LEG: 'Legal and privacy', HLT: 'Health data', AI: 'AI features', PERF: 'Performance',
  CQ: 'Code quality', DOC: 'Documentation', FE: 'Frontend', MKT: 'Marketing and SEO', LCH: 'Launch', MOB: 'Mobile launch',
};
const STATUSES = [
  { key: 'PASS', label: 'Pass' },
  { key: 'FAIL', label: 'Fail' },
  { key: 'PARTIAL', label: 'Partial' },
  { key: 'MANUAL', label: 'Manual' },
  { key: 'N/A', label: 'N/A' },
  { key: 'TODO', label: 'To do' },
];
const SECRET = /(sk-ant-[A-Za-z0-9_-]{20,}|sk-proj-[A-Za-z0-9_-]{20,}|sk_(?:live|test)_[A-Za-z0-9]{16,}|rk_live_[A-Za-z0-9]{16,}|gh[po]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|xox[abposr]-[0-9A-Za-z-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,})/;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const HARMLESS_EMAIL = /noreply|no-reply|example\.(com|org)|users\.noreply\.github\.com/i;
// International numbers only (+country code), to keep false alarms low.
const PHONE = /\+\d{1,3}[\s.-]?\(?\d{1,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}\b/g;
// GitHub shows a diagram at its natural size, shrunk to fit a README column about 840px wide.
// Its fonts draw 15-50% taller than headless Chromium's, so 800px here is about a screen there.
const GITHUB_WIDTH = 840;
const SCREEN_HEIGHT = 800;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (!key.startsWith('--')) fail(`unexpected argument "${key}"`);
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) args[key.slice(2)] = true;
    else {
      args[key.slice(2)] = value;
      i++;
    }
  }
  return args;
}

const BOM = String.fromCharCode(0xfeff);
const read = (path) => {
  const text = readFileSync(path, 'utf8');
  return text.startsWith(BOM) ? text.slice(1) : text;
};

// ---------- status ----------

function readStandards(path) {
  if (!existsSync(path)) fail(`${path} not found. Run the audit first; it writes this file.`);
  const text = read(path);
  const field = (name) => (text.match(new RegExp(`^${name}:\\s*(.+)$`, 'm')) ?? [])[1]?.trim() ?? 'never';
  const rows = [];
  for (const m of text.matchAll(/^\| ([A-Z]+)-(\d+) \|.*?\| (TODO|PASS|FAIL|PARTIAL|MANUAL|N\/A) \|/gm)) {
    rows.push({ area: AREAS[m[1]] ?? m[1], status: m[3] });
  }
  if (!rows.length) fail(`${path} has no status rows yet.`);
  return { lastAudit: field('Last audit'), lastScreens: field('Last screens run'), rows };
}

function statusBlock({ lastAudit, lastScreens, rows }, isPublic) {
  const count = (list, key) => list.filter((r) => r.status === key).length;
  const totals = STATUSES.map((s) => ({ ...s, n: count(rows, s.key) })).filter((s) => s.n > 0);
  const summary = totals.map((s) => `${s.n} ${s.label.toLowerCase()}`).join(', ');
  const pie = ['```mermaid', 'pie showData', `  title ${rows.length} applicable items`, ...totals.map((s) => `  "${s.label}" : ${s.n}`), '```'];
  const areas = [...new Set(rows.map((r) => r.area))];
  const lines = [
    START,
    '## Standards status',
    '',
    `Checked with [dev-standards](https://github.com/mvillafranca98/dev-standards). Last audit: ${lastAudit}. Last screens run: ${lastScreens}.`,
    '',
    `**${rows.length} applicable items:** ${summary}.`,
    '',
    ...pie,
  ];
  // A per-checklist table only helps when there's more than one checklist.
  if (!isPublic && areas.length > 1) {
    const cell = (n) => (n ? String(n) : '-');
    lines.push('', `| Checklist | ${STATUSES.map((s) => s.label).join(' | ')} |`, `|---|${STATUSES.map(() => '---').join('|')}|`);
    for (const area of areas) {
      const mine = rows.filter((r) => r.area === area);
      lines.push(`| ${area} | ${STATUSES.map((s) => cell(count(mine, s.key))).join(' | ')} |`);
    }
    lines.push(`| **Total** | ${STATUSES.map((s) => `**${cell(count(rows, s.key))}**`).join(' | ')} |`);
  }
  if (!isPublic) lines.push('', 'Details and fixes: [docs/STANDARDS.md](docs/STANDARDS.md)');
  lines.push(END);
  return lines.join('\n');
}

function status(args) {
  const block = statusBlock(readStandards(args.from ?? join('docs', 'STANDARDS.md')), Boolean(args.public));
  if (!args.write) {
    console.log(block);
    return;
  }
  const target = args.write === true ? 'README.md' : args.write;
  const current = existsSync(target) ? read(target) : '';
  const start = current.indexOf(START);
  const end = current.indexOf(END);
  let next;
  if (start !== -1 && end > start) next = current.slice(0, start) + block + current.slice(end + END.length);
  else next = `${current.replace(/\s*$/, '')}${current ? '\n\n' : ''}${block}\n`;
  writeFileSync(target, next);
  console.log(`${start !== -1 ? 'Replaced' : 'Added'} the standards status block in ${target}`);
}

// ---------- check ----------

// GitHub-style heading anchors, numbered when repeated.
function anchorsOf(headings) {
  const seen = new Map();
  return headings.map((text) => {
    const base = text
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .replace(/\s/g, '-');
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return n ? `${base}-${n}` : base;
  });
}

// Draws each diagram and returns its error, or its natural size in px.
async function renderMermaid(blocks) {
  const { loadPlaywright } = await import(new URL('../../screens/scripts/playwright.mjs', import.meta.url).href);
  const pw = loadPlaywright();
  const browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent('<!doctype html><meta charset="utf-8"><body></body>');
    await page.addScriptTag({ type: 'module', content: "import m from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs'; m.initialize({ startOnLoad: false }); window.mermaidReady = m;" });
    await page.waitForFunction(() => window.mermaidReady, null, { timeout: 30_000 });
    return await page.evaluate(async (codes) => {
      const out = [];
      for (const [i, code] of codes.entries()) {
        try {
          const { svg } = await window.mermaidReady.render(`d${i}`, code);
          const holder = document.createElement('div');
          holder.innerHTML = svg;
          const box = holder.querySelector('svg').viewBox.baseVal;
          out.push({ width: box.width, height: box.height });
        } catch (error) {
          out.push({ error: String(error.message ?? error).split('\n').slice(0, 3).join(' ') });
        }
      }
      return out;
    }, blocks.map((b) => b.code));
  } finally {
    await browser.close();
  }
}

// Every .md file under a folder.
function markdownUnder(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : markdownUnder(path);
    return entry.name.toLowerCase().endsWith('.md') ? [path] : [];
  });
}

// Reads one Markdown file: headings, links, diagrams, and problems found line by line.
function scanFile(file) {
  const scan = { file, problems: [], warnings: [], headings: [], links: [], mermaid: [] };
  let fence = null;
  let h1 = 0;
  read(file).split('\n').forEach((line, i) => {
    const at = `${file}:${i + 1}`;
    const fenceMark = line.match(/^\s*(```|~~~)(\S*)/);
    if (fenceMark) {
      if (!fence) fence = { mark: fenceMark[1], lang: fenceMark[2], start: i, body: [] };
      else if (line.trim().startsWith(fence.mark)) {
        if (fence.lang === 'mermaid') scan.mermaid.push({ at: `${file}:${fence.start + 1}`, code: fence.body.join('\n') });
        fence = null;
      }
      return;
    }
    if (SECRET.test(line)) scan.problems.push(`${at}: looks like a secret${fence ? ' (inside a code block)' : ''}`);
    if (fence) {
      fence.body.push(line);
      return;
    }
    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      scan.headings.push(heading[2]);
      if (heading[1] === '#') h1++;
    }
    for (const m of line.matchAll(/(!?)\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) scan.links.push({ at, image: m[1] === '!', alt: m[2], target: m[3] });
    for (const m of line.matchAll(/<img\s[^>]*src="([^"]+)"[^>]*>/g)) scan.links.push({ at, image: true, alt: /alt="[^"]+"/.test(m[0]) ? 'x' : '', target: m[1] });
    for (const email of line.match(EMAIL) ?? []) if (!HARMLESS_EMAIL.test(email)) scan.warnings.push(`${at}: email address ${email} (personal?)`);
    for (const phone of line.match(PHONE) ?? []) scan.warnings.push(`${at}: phone number ${phone.trim()} (personal?)`);
  });
  if (fence) scan.problems.push(`${file}:${fence.start + 1}: code block never closed`);
  if (h1 !== 1) scan.warnings.push(`${file}: ${h1} top-level (#) headings; use exactly one`);
  scan.anchors = new Set(anchorsOf(scan.headings));
  return scan;
}

// Relative links and images must exist; anchors must match a heading, also in other .md files.
function checkLinks(scan, anchorsFor) {
  const base = dirname(resolve(scan.file));
  for (const { at, image, alt, target } of scan.links) {
    if (image && !alt.trim()) scan.warnings.push(`${at}: image without alt text (${target})`);
    if (/^(https?:|mailto:|tel:|data:)/i.test(target)) continue;
    const [pathPart, fragment] = target.split('#');
    const path = decodeURIComponent(pathPart.split('?')[0]);
    const targetFile = path ? resolve(base, path) : resolve(scan.file);
    if (path && !existsSync(targetFile)) {
      scan.problems.push(`${at}: missing file ${path}`);
      continue;
    }
    if (fragment !== undefined && /\.md$/i.test(targetFile) && !anchorsFor(targetFile).has(decodeURIComponent(fragment).toLowerCase())) {
      scan.problems.push(`${at}: no heading for anchor #${fragment}${path ? ` in ${path}` : ''}`);
    }
  }
}

async function check(args) {
  const readme = args.readme ?? 'README.md';
  if (!existsSync(readme)) fail(`${readme} not found.`);
  const scans = [readme, ...(args.docs ? markdownUnder('docs') : [])].map(scanFile);
  const anchors = new Map(scans.map((s) => [resolve(s.file), s.anchors]));
  const anchorsFor = (path) => {
    if (!anchors.has(path)) anchors.set(path, scanFile(relative(process.cwd(), path) || path).anchors);
    return anchors.get(path);
  };
  for (const scan of scans) checkLinks(scan, anchorsFor);
  const diagrams = scans.flatMap((scan) => scan.mermaid.map((m) => ({ ...m, scan })));
  if (args.render && diagrams.length) {
    const results = await renderMermaid(diagrams);
    results.forEach(({ error, width, height }, i) => {
      const { at, scan } = diagrams[i];
      const shown = Math.round(height * Math.min(1, GITHUB_WIDTH / width));
      if (error) scan.problems.push(`${at}: Mermaid diagram doesn't render: ${error}`);
      else if (shown > SCREEN_HEIGHT) scan.warnings.push(`${at}: diagram is ${shown}px tall here, more than a screen on GitHub; shorten labels, use edge labels instead of decision diamonds, or split it`);
    });
  }
  let total = 0;
  for (const scan of scans) {
    console.log(`${scan.file}: ${scan.links.length} links and images, ${scan.anchors.size} headings, ${scan.mermaid.length} diagrams`);
    for (const p of scan.problems) console.log(`  problem: ${p}`);
    for (const w of scan.warnings) console.log(`  warning: ${w}`);
    total += scan.problems.length;
  }
  const rendered = args.render ? 'Diagrams rendered.' : 'Diagrams not rendered (add --render).';
  console.log(`${rendered} ${total ? `${total} problem(s) to fix.` : 'No problems found.'}`);
  if (total) process.exit(1);
}

const [command, ...rest] = process.argv.slice(2);
const args = parseArgs(rest);
if (command === 'status') status(args);
else if (command === 'check') await check(args);
else fail('usage: node readme.mjs status [--from docs/STANDARDS.md] [--write README.md] [--public] | check [--readme README.md] [--docs] [--render]');
