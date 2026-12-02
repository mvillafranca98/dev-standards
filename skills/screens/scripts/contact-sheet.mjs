#!/usr/bin/env node
// Builds the comparison sheets for a /screens run:
//   index.html                                 every shot, to browse in a browser
//   composites/<screen>--<mode>--<group>.png   all devices side by side, for review
//
//   node contact-sheet.mjs <run dir>
//
// Reads manifest.json when there is one (web runs). Without it (native runs), it reads the
// folder layout <screen>/<mode>/<device>.png and takes device labels from devices.json.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadPlaywright } from './playwright.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const SHEET_WIDTH = 1600;
// Web shots share one scale per group, so text sizes compare fairly across devices.
// Native shots come in device pixels, so they get a fixed height instead.
const TILE_SCALE = { phones: 0.8, large: 0.6 };
const NATIVE_HEIGHT = { phones: 640, large: 480 };
const KIND_ORDER = ['failed', 'skipped', 'http', 'sideways', 'contrast', 'dark-ignored', 'clipped', 'spilled', 'text-scale', 'wait', 'console'];

// What a shot shows automatically: a short label for captions and a longer one for summaries.
export function problemsOf(shot) {
  const problems = [];
  // items: per-element samples, so summaries can say which devices each element breaks on.
  const add = (kind, short, long = short, items = null) => problems.push({ kind, short, long, items });
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  if (shot.skipped) add('skipped', 'not captured', `not captured: ${shot.skipped}`);
  if (shot.error) add('failed', 'failed', `failed: ${shot.error}`);
  if (shot.status >= 400 && !shot.expectedStatus) add('http', `HTTP ${shot.status}`);
  if (shot.overflowX > 0) {
    add('sideways', `sideways +${shot.overflowX}px`, `scrolls sideways${shot.wide?.length ? ` (${shot.wide.join(', ')})` : ''}`);
  }
  if (shot.lowContrastCount > 0) {
    add('contrast', plural(shot.lowContrastCount, 'low-contrast text'), `low-contrast text: ${shot.lowContrast.slice(0, 2).join('; ')}`);
  }
  if (shot.darkIgnored) add('dark-ignored', 'stays light in dark mode', 'stays light in dark mode while other screens go dark');
  if (shot.clippedCount > 0) add('clipped', plural(shot.clippedCount, 'cut-off text'), 'cut-off text', shot.clipped);
  if (shot.spilledCount > 0) add('spilled', plural(shot.spilledCount, 'spilling text'), 'text spills out of its box', shot.spilled);
  if (shot.textSampled > 0 && shot.textGrew < shot.textSampled) {
    const all = shot.textGrew === 0;
    const stuck = shot.textSampled - shot.textGrew;
    add(
      'text-scale',
      all ? 'text ignores size setting' : `${stuck} texts ignore size setting`,
      all
        ? 'no text grew with the larger text setting (sized in px?)'
        : `${stuck} of ${shot.textSampled} texts didn't grow with the larger text setting: ${(shot.textStuck ?? []).join('; ')}`,
    );
  }
  if (shot.waitForMissing) add('wait', 'content missing', `"${shot.waitForMissing}" never appeared`);
  if (shot.consoleErrorCount > 0) add('console', plural(shot.consoleErrorCount, 'console error'), `console error: ${shot.consoleErrors?.[0] ?? ''}`);
  return problems;
}

// One line per screen and kind of problem, with the devices and modes it appears on.
export function summarize(run) {
  const labels = new Map(run.devices.map((d) => [d.id, d.label]));
  const groups = new Map();
  // Problems with per-element samples get one line per element ("header.nav hides ...").
  const expand = (problem) =>
    problem.items?.length
      ? problem.items.map((item) => ({ ...problem, element: item.split(' "')[0], long: `${problem.long}: ${item}` }))
      : [problem];
  for (const shot of run.shots) {
    for (const problem of problemsOf(shot).flatMap(expand)) {
      const key = `${shot.screen}|${problem.kind}|${problem.element ?? ''}`;
      const group = groups.get(key) ?? { ...problem, screen: shot.screen, devices: new Set(), variants: new Set(), least: Infinity, most: 0 };
      group.devices.add(shot.device);
      group.variants.add(shot.variant);
      if (problem.kind === 'sideways') {
        group.least = Math.min(group.least, shot.overflowX);
        if (shot.overflowX > group.most) Object.assign(group, { most: shot.overflowX, long: problem.long, worst: `${labels.get(shot.device) ?? shot.device}, ${shot.variant}` });
      }
      groups.set(key, group);
    }
  }
  const screenOrder = run.screens.map((s) => s.name);
  return [...groups.values()]
    .sort((a, b) => screenOrder.indexOf(a.screen) - screenOrder.indexOf(b.screen) || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))
    .map((g) => {
      const devices = g.devices.size === run.devices.length ? `all ${run.devices.length} devices` : [...g.devices].map((id) => labels.get(id) ?? id).join(', ');
      const modes = g.variants.size === run.variants.length ? 'every mode' : [...g.variants].join(', ');
      const what = g.kind === 'sideways' ? `${g.long.replace('scrolls sideways', `scrolls sideways by ${g.least === g.most ? '' : `${g.least} to `}${g.most}px`)} (worst: ${g.worst})` : g.long;
      return `${g.screen}: ${what} | ${devices} | ${modes}`;
    });
}

// PNG width and height from the IHDR chunk.
function pngSize(file) {
  const header = readFileSync(file).subarray(16, 24);
  return { width: header.readUInt32BE(0), height: header.readUInt32BE(4) };
}

function inferRun(dir) {
  const catalog = JSON.parse(readFileSync(join(here, '..', 'devices.json'), 'utf8'));
  const known = new Map(catalog.devices.map((d) => [d.id, d]));
  const order = (file) => {
    const index = catalog.devices.findIndex((d) => `${d.id}.png` === file);
    return index === -1 ? catalog.devices.length : index;
  };
  const folders = (path) => readdirSync(path, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  const shots = [];
  const variants = new Set();
  const devices = new Map();
  const screens = folders(dir).filter((name) => name !== 'composites');
  for (const screen of screens) {
    for (const variant of folders(join(dir, screen))) {
      variants.add(variant);
      const files = readdirSync(join(dir, screen, variant)).filter((f) => f.endsWith('.png'));
      for (const file of files.sort((a, b) => order(a) - order(b) || a.localeCompare(b))) {
        const id = file.slice(0, -4);
        devices.set(id, { id, label: known.get(id)?.label ?? id });
        shots.push({ screen, variant, device: id, file: `${screen}/${variant}/${file}` });
      }
    }
  }
  return {
    kind: 'native',
    screens: screens.map((name) => ({ name })),
    variants: [...variants].map((id) => ({ id, label: catalog.variants[id]?.label ?? id })),
    devices: [...devices.values()],
    shots,
  };
}

export function loadRun(dir) {
  const manifest = join(dir, 'manifest.json');
  const run = existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')) : inferRun(dir);
  const devices = new Map(run.devices.map((d) => [d.id, d]));
  // In dark mode, a light page is only a problem when other screens of the app do go dark.
  const darkShots = run.shots.filter((s) => s.variant === 'dark' && typeof s.pageLuminance === 'number');
  const someGoDark = darkShots.some((s) => s.pageLuminance < 0.3);
  for (const shot of run.shots) {
    const device = devices.get(shot.device) ?? { id: shot.device, label: shot.device };
    const image = shot.file && !shot.error && !shot.skipped ? join(dir, shot.file) : null;
    const pixels = image && existsSync(image) ? pngSize(image) : null;
    const size = device.width ? device : (pixels ?? { width: 9, height: 16 });
    shot.label = device.label;
    shot.size = device.width ? `${device.width}x${device.height}` : pixels ? `${pixels.width}x${pixels.height}px` : '';
    shot.aspect = size.width / size.height;
    shot.group = shot.aspect < 0.6 ? 'phones' : 'large';
    shot.tile = device.width
      ? { width: Math.round(device.width * TILE_SCALE[shot.group]), height: Math.round(device.height * TILE_SCALE[shot.group]) }
      : { width: Math.round(NATIVE_HEIGHT[shot.group] * shot.aspect), height: NATIVE_HEIGHT[shot.group] };
    if (someGoDark && shot.variant === 'dark' && shot.pageLuminance > 0.6) shot.darkIgnored = true;
  }
  return run;
}

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// One device tile: caption, then the first screen of the shot (taller shots are cut there).
function tile(shot, prefix) {
  const { width, height } = shot.tile;
  const problems = problemsOf(shot);
  const missing = shot.error || shot.skipped;
  const body = missing
    ? `<div class="frame failed" style="width:${width}px;height:${height}px">${escape(missing)}</div>`
    : `<div class="frame" style="width:${width}px;height:${height}px"><img src="${prefix}${shot.file}" alt=""></div>`;
  const flags = problems.length ? `<div class="flags">${problems.map((p) => escape(p.short)).join(' &middot; ')}</div>` : '';
  return `<figure style="width:${Math.max(width, 150)}px"><figcaption><b>${escape(shot.label)}</b> ${escape(shot.size)}${flags}</figcaption>${body}</figure>`;
}

const STYLE = `
  body { margin: 0; padding: 16px; background: #fff; color: #111; font: 14px/1.35 system-ui, sans-serif; }
  h1 { font-size: 20px; margin: 0 0 12px; } h2 { font-size: 17px; margin: 28px 0 8px; } h3 { font-size: 14px; margin: 16px 0 6px; color: #444; }
  .row { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; }
  figure { margin: 0; } figcaption { font-size: 13px; height: 52px; overflow: hidden; margin-bottom: 4px; }
  .flags { color: #b00020; font-weight: 600; font-size: 12px; }
  .frame { overflow: hidden; border: 1px solid #888; border-radius: 6px; background: #eee; }
  .frame img { display: block; width: 100%; height: auto; }
  .failed { display: flex; align-items: center; justify-content: center; padding: 8px; box-sizing: border-box; color: #b00020; text-align: center; }
  a { color: inherit; } .summary li { margin: 3px 0; }`;

function compositeHtml(title, shots) {
  const tiles = shots.map((shot) => tile(shot, '../')).join('');
  return `<!doctype html><meta charset="utf-8"><style>${STYLE} body { width: max-content; max-width: ${SHEET_WIDTH}px; }</style><h1>${escape(title)}</h1><div class="row">${tiles}</div>`;
}

function indexHtml(run) {
  const lines = summarize(run);
  const summary = lines.length
    ? `<ul class="summary">${lines.map((line) => `<li>${escape(line)}</li>`).join('')}</ul>`
    : '<p>No automatic flags. Still look at every screen: the flags only catch a few kinds of problems.</p>';
  const sections = run.screens.map((screen) => {
    const rows = run.variants.map((variant) => {
      const shots = run.shots.filter((s) => s.screen === screen.name && s.variant === variant.id);
      const tiles = shots.map((s) => (s.error || s.skipped ? tile(s, '') : `<a href="${escape(s.file)}">${tile(s, '')}</a>`)).join('');
      return shots.length ? `<h3>${escape(variant.label ?? variant.id)}</h3><div class="row">${tiles}</div>` : '';
    });
    return `<h2 id="${escape(screen.name)}">${escape(screen.name)}${screen.path ? ` <small>${escape(screen.path)}</small>` : ''}</h2>${rows.join('')}`;
  });
  const meta = [run.date ?? run.created?.slice(0, 10), run.baseUrl, run.commit && `commit ${run.commit}`, run.locale].filter(Boolean).map(escape).join(' &middot; ');
  return `<!doctype html><meta charset="utf-8"><title>Screens ${escape(run.date ?? '')}</title><style>${STYLE}</style>
<h1>Screens</h1><p>${meta}</p><p>Click a shot to open it at full length.</p><h2>Automatic flags (${lines.length})</h2>${summary}${sections.join('')}`;
}

export async function buildSheets(dir, pw = loadPlaywright()) {
  const run = loadRun(dir);
  writeFileSync(join(dir, 'index.html'), indexHtml(run));
  const out = join(dir, 'composites');
  mkdirSync(out, { recursive: true });
  const browser = await pw.chromium.launch();
  const page = await browser.newPage({ viewport: { width: SHEET_WIDTH + 32, height: 800 }, deviceScaleFactor: 1 });
  const made = [];
  try {
    for (const screen of run.screens) {
      for (const variant of run.variants) {
        for (const group of ['phones', 'large']) {
          const shots = run.shots.filter((s) => s.screen === screen.name && s.variant === variant.id && s.group === group);
          if (!shots.some((s) => !s.error && !s.skipped)) continue;
          const name = `${screen.name}--${variant.id}--${group}`;
          const html = join(out, `${name}.html`);
          writeFileSync(html, compositeHtml(`${screen.name} | ${variant.label ?? variant.id} | ${group}`, shots));
          await page.goto(pathToFileURL(html).href);
          await page.locator('body').screenshot({ path: join(out, `${name}.png`) });
          rmSync(html);
          made.push(join(out, `${name}.png`));
        }
      }
    }
  } finally {
    await browser.close();
  }
  return made;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = process.argv[2];
  if (!dir || !existsSync(dir)) {
    console.error('usage: node contact-sheet.mjs <run dir>');
    process.exit(1);
  }
  const made = await buildSheets(dir);
  console.log(`${made.length} sheets in ${join(dir, 'composites')}; browse everything in ${join(dir, 'index.html')}`);
  for (const line of summarize(loadRun(dir))) console.log(`  ${line}`);
}
