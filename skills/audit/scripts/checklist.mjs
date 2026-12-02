#!/usr/bin/env node
// Checklist helper for dev-standards. Needs Node 18+.
//
//   node checklist.mjs validate
//   node checklist.mjs rows --from docs/STANDARDS.md [--area legal,launch]
//   node checklist.mjs rows --flags web,accounts,ai [--area security]
//   node checklist.mjs ids --from docs/STANDARDS.md
//
// "rows" prints a Status-table row for every item that applies, ready to paste into docs/STANDARDS.md.

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const CHECKLISTS = join(here, '..', 'checklists');
const TEMPLATE = join(here, '..', '..', 'kickoff', 'templates', 'STANDARDS.template.md');

// Checklist files in the order rows are printed.
const FILES = ['security.md', 'ai-features.md', 'legal-privacy.md', 'health-data.md', 'performance.md', 'code-quality.md', 'docs.md', 'frontend.md', 'marketing-seo.md', 'launch.md', 'launch-mobile.md'];
const AREAS = {
  default: FILES.filter((f) => !f.startsWith('launch')),
  all: FILES,
  security: ['security.md'],
  performance: ['performance.md'],
  quality: ['code-quality.md'],
  docs: ['docs.md'],
  legal: ['legal-privacy.md'],
  health: ['health-data.md'],
  ai: ['ai-features.md'],
  frontend: ['frontend.md'],
  marketing: ['marketing-seo.md'],
  launch: ['launch.md', 'security.md', 'launch-mobile.md'],
  mobile: ['launch-mobile.md'],
};
const SEVERITIES = ['critical', 'high', 'medium', 'low'];
const HEADER = /^### ([A-Z]+-\d{2,3}) \| ([a-z]+) \| (.+)$/;
const YES = new Set(['yes', 'y', 'true', 'on', 'x']);
// "yes (assumed)" counts as yes: only the first word matters.
const isYes = (value) => YES.has(value.split(/[\s(]/)[0]);

function fail(message) {
  console.error(message);
  process.exit(1);
}

// Windows editors (and PowerShell 5.1) often add a UTF-8 byte-order mark; ignore it.
const BOM = String.fromCharCode(0xfeff);
const read = (path) => {
  const text = readFileSync(path, 'utf8');
  return text.startsWith(BOM) ? text.slice(1) : text;
};

// Rows of the Profile table: "| flag | value | meaning |" -> [flag, value]
function profileRows(text) {
  const section = text.split(/^## /m).find((s) => s.startsWith('Profile')) ?? '';
  return [...section.matchAll(/^\|\s*([a-z][a-z-]*)\s*\|\s*([^|]*?)\s*\|/gm)].map((m) => [m[1], m[2].toLowerCase()]);
}

function knownFlags() {
  return new Set(['all', 'mobile', ...profileRows(read(TEMPLATE)).map(([flag]) => flag)]);
}

function loadItems(files) {
  const items = [];
  for (const file of files) {
    const lines = read(join(CHECKLISTS, file)).split(/\r?\n/);
    lines.forEach((line, i) => {
      if (!line.startsWith('### ')) return;
      const body = [];
      for (let j = i + 1; j < lines.length && !lines[j].startsWith('### '); j++) body.push(lines[j]);
      const first = body.find((l) => l.trim() !== '') ?? '';
      const [, id, severity, applies] = line.match(HEADER) ?? [];
      items.push({
        file,
        line: i + 1,
        raw: line,
        id,
        severity,
        applies,
        title: (first.match(/^\*\*(.+?)\*\*/) ?? [])[1],
        hasCheck: body.some((l) => l.startsWith('- Check:')),
      });
    });
  }
  return items;
}

// "a, b" means a or b; "a + b" means a and b; "mobile" means ios or android.
function applies(expr, on) {
  const has = (flag) => flag === 'all' || on.has(flag) || (flag === 'mobile' && (on.has('ios') || on.has('android')));
  return expr.split(',').some((group) => group.split('+').every((flag) => has(flag.trim())));
}

function validate() {
  const flags = knownFlags();
  const present = readdirSync(CHECKLISTS).filter((f) => f.endsWith('.md'));
  const errors = [];
  for (const f of present) if (!FILES.includes(f)) errors.push(`${f}: add it to FILES (and AREAS) in checklist.mjs`);
  for (const f of FILES) if (!present.includes(f)) errors.push(`${f}: listed in FILES but the file is missing`);
  const items = loadItems(FILES.filter((f) => present.includes(f)));
  const seen = new Map();
  for (const it of items) {
    const at = `${it.file}:${it.line}`;
    if (!it.id) {
      errors.push(`${at}: header must look like "### SEC-01 | high | web, accounts", got "${it.raw}"`);
      continue;
    }
    if (seen.has(it.id)) errors.push(`${at}: duplicate ID ${it.id} (first used at ${seen.get(it.id)})`);
    seen.set(it.id, at);
    if (!SEVERITIES.includes(it.severity)) errors.push(`${at}: ${it.id} severity "${it.severity}" must be one of ${SEVERITIES.join(', ')}`);
    for (const flag of it.applies.split(/[,+]/).map((s) => s.trim())) {
      if (!flags.has(flag)) errors.push(`${at}: ${it.id} unknown flag "${flag}" (flags come from the Profile table in STANDARDS.template.md)`);
    }
    if (!it.title) errors.push(`${at}: ${it.id} needs a **bold pass/fail statement** right after the header`);
    else if (!/[.?!]$/.test(it.title)) errors.push(`${at}: ${it.id} bold statement must be a full sentence ending inside the bold: "${it.title}"`);
    if (!it.hasCheck) errors.push(`${at}: ${it.id} needs a "- Check:" line`);
  }
  if (errors.length) fail(`${errors.length} problem(s):\n${errors.join('\n')}`);
  const counts = FILES.map((f) => `${f.replace('.md', '')} ${items.filter((i) => i.file === f).length}`).join(', ');
  console.log(`OK: ${items.length} items (${counts})`);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i];
    const value = argv[i + 1];
    if (!key.startsWith('--')) fail(`unexpected argument "${key}"`);
    if (value === undefined || value.startsWith('--')) fail(`${key} needs a value`);
    args[key.slice(2)] = value;
  }
  return args;
}

function selected(args) {
  let on;
  if (args.from) {
    const rows = profileRows(read(args.from));
    const unset = rows.filter(([, v]) => v === '' || v.includes('{{')).map(([flag]) => flag);
    if (!rows.length) fail(`${args.from} has no Profile table with flags`);
    if (unset.length) console.error(`warning: flags not set to yes/no in ${args.from}: ${unset.join(', ')} (treated as no)`);
    on = new Set(rows.filter(([, v]) => isYes(v)).map(([flag]) => flag));
  } else if (args.flags) on = new Set(args.flags.split(',').map((s) => s.trim()).filter(Boolean));
  else fail('pass --from docs/STANDARDS.md or --flags web,accounts,...');
  if (!on.size) console.error('warning: no flags are on, so only "all" items apply');
  let files = FILES;
  if (args.area) {
    const wanted = new Set(
      args.area.split(',').flatMap((a) => AREAS[a.trim()] ?? fail(`unknown area "${a}"; use one of: ${Object.keys(AREAS).join(', ')}`)),
    );
    files = FILES.filter((f) => wanted.has(f));
  }
  return loadItems(files).filter((it) => it.id && applies(it.applies, on));
}

const [command, ...rest] = process.argv.slice(2);
if (command === 'validate') validate();
else if (command === 'rows') for (const it of selected(parseArgs(rest))) console.log(`| ${it.id} | ${it.severity} | ${it.title.replace(/\|/g, '\\|')} | TODO | | |`);
else if (command === 'ids') for (const it of selected(parseArgs(rest))) console.log(it.id);
else fail('usage: node checklist.mjs validate | rows (--from <STANDARDS.md> | --flags a,b) [--area x,y] | ids (same options)');
