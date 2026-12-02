#!/usr/bin/env node
// Decides whether a project needs a /screens run. /kickoff, /audit and /screens call it.
//
//   node needs-run.mjs [--project dir]
//
// Prints one line that starts with NEEDED, NOT NEEDED or N/A, followed by the reason.
// The last run comes from the "Last screens run:" line in docs/STANDARDS.md or from
// .screens/runs/*/manifest.json, whichever is newer.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const UI_FILE = [
  /\.(tsx|jsx|vue|svelte|astro|html?|css|scss|sass|less|styl|dart|swift|xib|storyboard)$/i, // markup, styles, UI code
  /\.(svg|png|jpe?g|webp|avif|gif|ico|ttf|otf|woff2?)$/i, // images and fonts
  /(^|\/)(i18n|locales?|lang|translations?|messages)\/.+\.(json|ya?ml|po|arb|strings|xliff?)$/i, // translations
  /(^|\/)res\/(layout|values|drawable|mipmap)[^/]*\//i, // Android resources
  /(^|\/)(DESIGN\.md|app\.json|app\.config\.[cm]?[jt]s|tailwind\.config\.[cm]?[jt]s|(theme|tokens?|styles?)\.[cm]?[jt]s)$/i,
];
const NOT_UI = /(^|\/)(node_modules|dist|build|out|coverage|\.next|\.expo|\.screens|__tests__|e2e|tests?)\/|\.(test|spec|stories)\.[cm]?[jt]sx?$/i;
const WEB_DEPS = ['react-dom', 'next', 'vue', 'nuxt', 'svelte', '@sveltejs/kit', 'astro', '@angular/core', 'solid-js', 'preact', 'react-router', '@remix-run/react'];
const NATIVE_DEPS = ['expo', 'react-native'];

const isUiFile = (path) => !NOT_UI.test(path) && UI_FILE.some((re) => re.test(path));
const lines = (text) => (text ?? '').split('\n').map((l) => l.trim()).filter(Boolean);

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
}

function git(dir, args) {
  try {
    return execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null; // not a git repository, or an unknown commit
  }
}

const BOM = String.fromCharCode(0xfeff);
const read = (path) => {
  const text = readFileSync(path, 'utf8');
  return text.startsWith(BOM) ? text.slice(1) : text;
};

// Flags from the Profile table: "| web | yes | ... |" -> { web: 'yes' }
function profileFlags(text) {
  const section = text.split(/^## /m).find((s) => s.startsWith('Profile')) ?? '';
  return Object.fromEntries([...section.matchAll(/^\|\s*([a-z][a-z-]*)\s*\|\s*([^|]*?)\s*\|/gm)].map((m) => [m[1], m[2].toLowerCase()]));
}
const isYes = (value) => /^(yes|y|true|on|x)\b/.test(value ?? '');

// Looks for web or native UI in package.json files (root and two levels down) and native project folders.
function detectUi(dir) {
  const kinds = new Set();
  const visit = (path, depth) => {
    const pkg = join(path, 'package.json');
    if (existsSync(pkg)) {
      const json = JSON.parse(read(pkg));
      const deps = { ...json.dependencies, ...json.devDependencies };
      if (WEB_DEPS.some((d) => d in deps)) kinds.add('web');
      if (NATIVE_DEPS.some((d) => d in deps)) kinds.add('mobile');
    }
    if (existsSync(join(path, 'pubspec.yaml')) && /flutter:/.test(read(join(path, 'pubspec.yaml')))) kinds.add('mobile');
    if (existsSync(join(path, 'android', 'app')) || existsSync(join(path, 'ios'))) kinds.add('mobile');
    if (['index.html', 'public/index.html', 'src/index.html'].some((f) => existsSync(join(path, f)))) kinds.add('web');
    if (depth === 0) return;
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') visit(join(path, entry.name), depth - 1);
    }
  };
  visit(dir, 2);
  return [...kinds];
}

// The most recent run: the STANDARDS.md line or the newest manifest.
function lastRun(dir, standards) {
  // On the same date, a manifest (rank 2) beats a STANDARDS.md line with a commit (1) or without (0).
  const runs = [];
  const line = standards?.match(/^Last screens run:\s*(\d{4}-\d{2}-\d{2})(?:\s+at\s+([0-9a-f]{7,40}))?/im);
  if (line) runs.push({ date: line[1], commit: line[2] ?? null, skipped: [], rank: line[2] ? 1 : 0 });
  const runsDir = join(dir, '.screens', 'runs');
  if (existsSync(runsDir)) {
    for (const name of readdirSync(runsDir)) {
      const manifest = join(runsDir, name, 'manifest.json');
      if (!existsSync(manifest)) continue;
      const { created, date, commit, skippedScreens } = JSON.parse(read(manifest));
      if (date || created) runs.push({ date: date ?? created.slice(0, 10), commit: commit ?? null, skipped: skippedScreens ?? [], rank: 2 });
    }
  }
  return runs.sort((a, b) => a.date.localeCompare(b.date) || a.rank - b.rank).pop() ?? null;
}

const dir = arg('project') ?? process.cwd();
const standardsPath = join(dir, 'docs', 'STANDARDS.md');
const standards = existsSync(standardsPath) ? read(standardsPath) : null;
const flags = standards ? profileFlags(standards) : {};
const profileKinds = ['web', 'ios', 'android'].filter((f) => isYes(flags[f]));
const profileSaysNoUi = standards && ['web', 'ios', 'android'].every((f) => flags[f] && !isYes(flags[f]) && !flags[f].includes('{{'));
const kinds = profileKinds.length ? profileKinds : profileSaysNoUi ? [] : detectUi(dir);

if (!kinds.length) {
  console.log(profileSaysNoUi ? 'N/A: the profile says the project has no web or mobile screens (web, ios and android are all no)' : 'N/A: no web or mobile screens found');
  process.exit(0);
}
const label = `NEEDED (${kinds.join(', ')})`;
const tracked = git(dir, ['ls-files']);
const uiFiles = tracked === null ? null : lines(tracked).filter(isUiFile);
if (uiFiles && !uiFiles.length) {
  console.log(`NOT NEEDED (${kinds.join(', ')}): no screens are built yet; run /screens once the first ones exist`);
  process.exit(0);
}

const last = lastRun(dir, standards);
if (!last) {
  console.log(`${label}: never run`);
  process.exit(0);
}
if (tracked === null) {
  console.log(`${label}: last run ${last.date}, but this folder isn't a git repository, so changes since then can't be checked`);
  process.exit(0);
}

const changed = new Set();
const sinceCommit = last.commit && git(dir, ['cat-file', '-e', `${last.commit}^{commit}`]) !== null;
const history = sinceCommit ? git(dir, ['diff', '--name-only', last.commit, 'HEAD']) : git(dir, ['log', `--since=${last.date}`, '--name-only', '--pretty=format:']);
for (const file of lines(history)) changed.add(file);
// Porcelain lines are "XY path"; don't trim them, the first column can be a space.
for (const line of (git(dir, ['status', '--porcelain']) ?? '').split('\n').filter((l) => l.length > 3)) {
  changed.add(line.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''));
}
const ui = [...changed].filter(isUiFile);
const since = `${last.date}${sinceCommit ? ` (${last.commit})` : ''}`;
if (ui.length) {
  console.log(`${label}: ${ui.length} UI file${ui.length > 1 ? 's' : ''} changed since the last run on ${since}, e.g. ${ui.slice(0, 4).join(', ')}`);
} else {
  const missed = last.skipped.length
    ? `; ${last.skipped.join(', ')} ${last.skipped.length === 1 ? "wasn't" : "weren't"} captured (no test-account login)`
    : '';
  console.log(`NOT NEEDED (${kinds.join(', ')}): no UI changes since the last run on ${since}${missed}`);
}
