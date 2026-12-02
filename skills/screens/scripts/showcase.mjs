#!/usr/bin/env node
// Clean screenshots for a README, from a /screens run: one image per screen with a phone, the open
// foldable and a tablet side by side, without the review flags.
//
//   node showcase.mjs <run dir> [--screens a,b] [--devices id,id] [--variant light] [--out docs/images/screens]
//
// Prints the Markdown to paste into the README.

import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadRun } from './contact-sheet.mjs';
import { loadPlaywright } from './playwright.mjs';

// First available device in each group; override with --devices.
const PREFERRED = [
  ['android-mid', 'iphone-large', 'android-budget', 'iphone-small', 'iphone', 'android-compact', 'android-pixel'],
  ['fold-open', 'fold-open-landscape'],
  ['tablet-ipad-landscape', 'tablet-android-landscape', 'tablet-ipad', 'tablet-android', 'tablet-ipad-mini'],
];
const HEIGHT = 520;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function parseArgs(argv) {
  const args = { dir: argv[0] };
  for (let i = 1; i < argv.length; i += 2) {
    if (!argv[i].startsWith('--') || argv[i + 1] === undefined) fail(`bad argument "${argv[i]}"`);
    args[argv[i].slice(2)] = argv[i + 1];
  }
  return args;
}

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const list = (value) => value.split(',').map((s) => s.trim()).filter(Boolean);

const args = parseArgs(process.argv.slice(2));
if (!args.dir || !existsSync(args.dir)) fail('usage: node showcase.mjs <run dir> [--screens a,b] [--devices id,id] [--variant light] [--out docs/images/screens]');
const run = loadRun(args.dir);
const variant = args.variant ?? 'light';
const out = args.out ?? join('docs', 'images', 'screens');
const captured = (shot) => !shot.error && !shot.skipped && shot.variant === variant;
const available = new Set(run.shots.filter(captured).map((s) => s.device));
const devices = args.devices ? list(args.devices) : PREFERRED.map((group) => group.find((id) => available.has(id))).filter(Boolean);
if (!devices.length) fail(`No captured ${variant} shots in ${args.dir}.`);
const screens = args.screens ? list(args.screens) : run.screens.map((s) => s.name);

const pw = loadPlaywright();
const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 2400, height: 800 }, deviceScaleFactor: 1 });
mkdirSync(out, { recursive: true });
const snippets = [];
try {
  for (const screen of screens) {
    const shots = devices.map((id) => run.shots.find((s) => s.screen === screen && s.device === id && captured(s))).filter(Boolean);
    if (!shots.length) {
      console.error(`skipped ${screen}: no ${variant} shots`);
      continue;
    }
    const tiles = shots
      .map((s) => {
        const width = Math.round(HEIGHT * s.aspect);
        const src = pathToFileURL(join(args.dir, s.file)).href;
        return `<figure><div class="frame" style="width:${width}px;height:${HEIGHT}px"><img src="${src}" alt=""></div><figcaption>${escape(s.label)}</figcaption></figure>`;
      })
      .join('');
    const html = join(out, `${screen}.html`);
    writeFileSync(
      html,
      `<!doctype html><meta charset="utf-8"><style>
        body { margin: 0; padding: 24px; background: #f4f4f5; font: 14px system-ui, sans-serif; color: #3f3f46; width: max-content; }
        .row { display: flex; gap: 28px; align-items: flex-end; }
        figure { margin: 0; text-align: center; } figcaption { margin-top: 10px; }
        .frame { overflow: hidden; border-radius: 18px; border: 1px solid #d4d4d8; background: #fff; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08); }
        .frame img { display: block; width: 100%; height: auto; }
      </style><div class="row">${tiles}</div>`,
    );
    await page.goto(pathToFileURL(html).href);
    const png = join(out, `${screen}.png`);
    await page.locator('body').screenshot({ path: png });
    rmSync(html);
    const where = shots.map((s) => s.label).join(', ');
    snippets.push(`![${screen} screen on ${where}](${relative(process.cwd(), png).split('\\').join('/')})`);
  }
} finally {
  await browser.close();
}
console.log(`${snippets.length} image(s) in ${out}. Markdown for the README:\n`);
for (const line of snippets) console.log(line);
