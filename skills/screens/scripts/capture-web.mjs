#!/usr/bin/env node
// Screenshots a web app's key screens on the /screens device list. Run it from the project root:
//
//   node capture-web.mjs [--config .screens/config.json] [--set quick|default|full]
//                        [--devices id,id] [--variants light,dark] [--screens name,name] [--out dir]
//
// Writes <out>/<screen>/<mode>/<device>.png and manifest.json, then the comparison sheets.
// baseUrl must be local unless the config sets "allowRemote": true for a confirmed staging URL.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSheets, loadRun, problemsOf, summarize } from './contact-sheet.mjs';
import { loadPlaywright, setupCommands } from './playwright.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const CATALOG = JSON.parse(readFileSync(join(here, '..', 'devices.json'), 'utf8'));
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|.+\.localhost|.+\.test)$/i;
const SCREEN_NAME = /^[a-z0-9][a-z0-9-]*$/;

function fail(message) {
  console.error(message);
  process.exit(1);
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

const list = (value) => value.split(',').map((s) => s.trim()).filter(Boolean);

function git(args) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null; // not a git repository
  }
}

// Runs in the page. Finds sideways overflow and its cause, text that is cut off (by its own box or
// by a container that hides overflow), text that spills out of its box, text whose contrast with its
// background is under 3:1 (WCAG's floor even for large text), and how light the page background is.
function measure() {
  const root = document.documentElement;
  const viewportWidth = root.clientWidth;
  const extra = root.scrollWidth - viewportWidth;
  const overflowX = extra > 2 ? extra : 0; // 1-2px comes from rounding on fractional pixel ratios
  const describe = (el) =>
    el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (el.classList.length ? `.${[...el.classList].slice(0, 2).join('.')}` : '');
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent.trim()).join(' ').trim();
  // Inside a container that hides or scrolls its own overflow, so it can't widen the page.
  const contained = (el) => {
    for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
      if (getComputedStyle(node).overflowX !== 'visible') return true;
    }
    return false;
  };
  // Any CSS color to sRGB bytes, by painting one pixel (handles rgb, hex, oklch...).
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const toRgba = (css) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0, 0, 0, 0)';
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
  };
  const luminance = ({ r, g, b }) => {
    const linear = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  };
  // The first solid background behind an element; null over an image or gradient.
  const backgroundOf = (el) => {
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== 'none') return null;
      const color = toRgba(style.backgroundColor);
      if (color.a >= 0.5) return color;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const found = { wide: [], clipped: [], spilled: [], lowContrast: [] };
  const counts = { clipped: 0, spilled: 0, lowContrast: 0 };
  const note = (kind, text) => {
    counts[kind] += 1;
    if (found[kind].length < 5) found[kind].push(text);
  };
  for (const el of document.body.querySelectorAll('*')) {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const rect = el.getBoundingClientRect();
    if (overflowX && found.wide.length < 3 && rect.width && rect.right > viewportWidth + 1 && !contained(el)) {
      found.wide.push(`${describe(el)} ${Math.round(rect.right - viewportWidth)}px past the edge`);
    }
    const hides = /hidden|clip/.test(style.overflowX + style.overflowY);
    const overflowing = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
    // A container hiding children that hold text, like a row of links that doesn't wrap.
    if (hides && overflowing) {
      const hidden = [...el.querySelectorAll('*')].find((child) => {
        const r = child.getBoundingClientRect();
        return r.width > 0 && child.textContent.trim() && (r.right > rect.right + 1 || r.left < rect.left - 1 || r.bottom > rect.bottom + 1);
      });
      if (hidden) note('clipped', `${describe(el)} hides "${hidden.textContent.trim().slice(0, 30)}"`);
    }
    const text = ownText(el);
    if (!text || rect.width < 4 || rect.height < 4 || Number(style.opacity) === 0) continue;
    const cut = hides || style.textOverflow === 'ellipsis' || (style.webkitLineClamp && style.webkitLineClamp !== 'none');
    const parent = el.parentElement.getBoundingClientRect();
    const parentClips = getComputedStyle(el.parentElement).overflowX !== 'visible';
    const positioned = style.position === 'absolute' || style.position === 'fixed';
    if (cut && overflowing) {
      note('clipped', `${describe(el)} "${text.slice(0, 40)}"`);
    } else if (!positioned && !parentClips && style.display !== 'inline' && (overflowing || rect.right > parent.right + 1 || rect.left < parent.left - 1)) {
      note('spilled', `${describe(el)} "${text.slice(0, 40)}"`);
    }
    const color = toRgba(style.color);
    const background = color.a >= 0.5 ? backgroundOf(el) : null;
    if (!background) continue;
    const [light, dark] = [luminance(color), luminance(background)].sort((a, b) => b - a);
    const ratio = (light + 0.05) / (dark + 0.05);
    if (ratio < 3) note('lowContrast', `${describe(el)} "${text.slice(0, 30)}" ${ratio.toFixed(1)}:1`);
  }
  return {
    overflowX,
    wide: found.wide,
    clipped: found.clipped,
    clippedCount: counts.clipped,
    spilled: found.spilled,
    spilledCount: counts.spilled,
    lowContrast: found.lowContrast,
    lowContrastCount: counts.lowContrast,
    pageLuminance: Number(luminance(backgroundOf(document.body) ?? { r: 255, g: 255, b: 255 }).toFixed(2)),
    pageHeight: root.scrollHeight,
  };
}

// Runs in the page: scales the root font size like a phone's text-size setting, and reports which
// visible text elements didn't grow (text sized in px ignores the setting).
function scaleText(scale) {
  const sample = [...document.body.querySelectorAll('p, li, a, button, label, span, td, th, h1, h2, h3, h4, input, select, textarea')]
    .filter((el) => el.getClientRects().length > 0 && (el.textContent.trim() || el.value))
    .slice(0, 60);
  const before = sample.map((el) => parseFloat(getComputedStyle(el).fontSize));
  const root = document.documentElement;
  const base = parseFloat(getComputedStyle(root).fontSize) || 16;
  root.style.setProperty('font-size', `${base * scale}px`, 'important');
  const stuck = sample.filter((el, i) => parseFloat(getComputedStyle(el).fontSize) <= before[i] * 1.2);
  const name = (el) => el.tagName.toLowerCase() + (el.classList.length ? `.${el.classList[0]}` : '');
  return {
    textSampled: sample.length,
    textGrew: sample.length - stuck.length,
    textStuck: stuck.slice(0, 3).map((el) => `${name(el)} "${(el.textContent.trim() || el.value).slice(0, 30)}"`),
  };
}

const args = parseArgs(process.argv.slice(2));
const configPath = args.config ?? join('.screens', 'config.json');
if (!existsSync(configPath)) fail(`${configPath} not found. The /screens skill drafts it on the first run.`);
const config = JSON.parse(readFileSync(configPath, 'utf8'));
const defaults = CATALOG.defaults;
if (!config.baseUrl) fail(`${configPath} needs a "baseUrl"`);
const base = new URL(config.baseUrl);
if (!LOCAL_HOST.test(base.hostname) && config.allowRemote !== true) {
  fail(`${base.origin} isn't a local address. /screens never runs against production: use a local server, or set "allowRemote": true for a staging URL you have confirmed isn't production.`);
}

// Devices: --devices, else --set, else the config's devices or set, else the default set.
const byId = new Map(CATALOG.devices.map((d) => [d.id, d]));
const setName = args.set ?? config.set ?? defaults.set;
const deviceIds = args.devices ? list(args.devices) : args.set || !config.devices ? CATALOG.sets[setName] : config.devices;
if (!deviceIds) fail(`unknown set "${setName}"; use ${Object.keys(CATALOG.sets).join(', ')}`);
const devices = deviceIds.map((id) => byId.get(id) ?? fail(`unknown device "${id}" (see devices.json)`)).filter((d) => d.web);
const variants = (args.variants ? list(args.variants) : (config.variants ?? defaults.variants)).map((id) => ({
  id,
  ...(CATALOG.variants[id] ?? fail(`unknown mode "${id}"; use ${Object.keys(CATALOG.variants).join(', ')}`)),
}));
const wanted = args.screens ? new Set(list(args.screens)) : null;
const screens = (config.screens ?? []).filter((s) => !wanted || wanted.has(s.name));
if (!screens.length) fail(`No screens to capture${wanted ? ` named ${[...wanted].join(', ')}` : ''}: add them to "screens" in ${configPath}.`);
for (const s of screens) if (!SCREEN_NAME.test(s.name ?? '')) fail(`screen name "${s.name}" must be lowercase letters, digits and dashes`);

const locale = config.locale ?? defaults.locale;
const timezone = config.timezone ?? defaults.timezone;
const maxScreens = config.maxScreens ?? defaults.maxScreens;
const storageState = config.storageState ?? join('.screens', 'auth.json');
const hasLogin = existsSync(storageState);
const pad = (n) => String(n).padStart(2, '0');
const now = new Date();
const localDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const out = args.out ?? join('.screens', 'runs', `${localDate}-${pad(now.getHours())}-${pad(now.getMinutes())}`);

const pw = loadPlaywright();
const unknown = devices.filter((d) => !pw.devices[d.web]);
if (unknown.length) fail(`This Playwright doesn't know ${unknown.map((d) => d.web).join(', ')}. Install the version /screens expects:\n  ${setupCommands().join('\n  ')}`);

const browsers = {};
const browserFor = async (type) => (browsers[type] ??= await pw[type].launch());

async function capture(context, device, variant, screen, viewport) {
  const shot = { screen: screen.name, variant: variant.id, device: device.id, file: `${screen.name}/${variant.id}/${device.id}.png` };
  let errors = [];
  const page = await context.newPage();
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    const response = await page.goto(new URL(screen.path ?? '/', base).href, { waitUntil: 'load', timeout: 30_000 });
    shot.status = response?.status() ?? null;
    if (screen.expectStatus && shot.status === screen.expectStatus) {
      shot.expectedStatus = true;
      errors = errors.filter((e) => !/Failed to load resource/.test(e));
    }
    await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => (shot.notIdle = true));
    if (screen.waitFor) {
      await page.locator(screen.waitFor).first().waitFor({ timeout: 10_000 }).catch(() => (shot.waitForMissing = screen.waitFor));
    }
    await page.evaluate(() => document.fonts.ready);
    if (variant.textScale) Object.assign(shot, await page.evaluate(scaleText, variant.textScale));
    await page.waitForTimeout(400);
    Object.assign(shot, await page.evaluate(measure));
    const screensTall = screen.maxScreens ?? maxScreens;
    const height = Math.min(Math.max(shot.pageHeight, viewport.height), viewport.height * screensTall);
    mkdirSync(join(out, screen.name, variant.id), { recursive: true });
    await page.screenshot({ path: join(out, shot.file), fullPage: true, scale: 'css', clip: { x: 0, y: 0, width: viewport.width, height } });
  } catch (error) {
    shot.error = error.message.split('\n')[0];
  } finally {
    shot.consoleErrorCount = errors.length;
    shot.consoleErrors = errors.slice(0, 3).map((e) => e.slice(0, 200));
    await page.close();
  }
  return shot;
}

const started = Date.now();
const shots = [];
const loginNote = `needs a test-account login saved in ${storageState.split('\\').join('/')}`;
console.log(`Capturing ${screens.length} screens x ${devices.length} devices x ${variants.length} modes at ${base.origin} (${locale}):`);
for (const device of devices) {
  const { defaultBrowserType, ...profile } = pw.devices[device.web];
  const browser = await browserFor(defaultBrowserType);
  const before = shots.length;
  for (const variant of variants) {
    for (const needsLogin of [false, true]) {
      const group = screens.filter((s) => Boolean(s.auth) === needsLogin);
      if (!group.length) continue;
      if (needsLogin && !hasLogin) {
        for (const s of group) shots.push({ screen: s.name, variant: variant.id, device: device.id, file: '', skipped: loginNote });
        continue;
      }
      const context = await browser.newContext({
        ...profile,
        locale,
        timezoneId: timezone,
        colorScheme: variant.colorScheme,
        reducedMotion: 'reduce',
        ...(needsLogin ? { storageState } : {}),
      });
      for (const screen of group) shots.push(await capture(context, device, variant, screen, profile.viewport));
      await context.close();
    }
  }
  const mine = shots.slice(before);
  const flagged = mine.filter((s) => !s.skipped && problemsOf(s).length).length;
  console.log(`  ${device.label} (${device.web}, ${defaultBrowserType}): ${mine.filter((s) => !s.skipped && !s.error).length} shots, ${flagged} with flags`);
}
await Promise.all(Object.values(browsers).map((b) => b.close()));

const skippedScreens = [...new Set(shots.filter((s) => s.skipped).map((s) => s.screen))];
mkdirSync(out, { recursive: true });
writeFileSync(
  join(out, 'manifest.json'),
  JSON.stringify(
    {
      created: now.toISOString(),
      date: localDate,
      kind: 'web',
      baseUrl: base.href,
      commit: git(['rev-parse', '--short', 'HEAD']),
      uncommittedFiles: (git(['status', '--porcelain']) ?? '').split('\n').filter(Boolean).length,
      locale,
      timezone,
      maxScreens,
      skippedScreens,
      devices: devices.map((d) => {
        const { viewport, defaultBrowserType } = pw.devices[d.web];
        return { id: d.id, label: d.label, profile: d.web, width: viewport.width, height: viewport.height, browser: defaultBrowserType };
      }),
      variants: variants.map(({ id, label }) => ({ id, label })),
      screens: screens.map(({ name, path, auth }) => ({ name, path: path ?? '/', auth: Boolean(auth) })),
      shots,
    },
    null,
    2,
  ),
);
const sheets = await buildSheets(out, pw);

const seconds = Math.round((Date.now() - started) / 1000);
const captured = shots.filter((s) => !s.skipped && !s.error).length;
const failed = shots.filter((s) => s.error).length;
const skipped = shots.length - captured - failed;
const flags = summarize(loadRun(out));
console.log(
  `Done in ${Math.floor(seconds / 60)}m ${seconds % 60}s: ${captured} shots captured, ${failed} failed, ${skipped} skipped` +
    (skippedScreens.length ? ` (${skippedScreens.join(', ')}: ${loginNote})` : '') +
    '.',
);
console.log(`Run folder: ${out}`);
console.log(`Review sheets: ${sheets.length} in ${join(out, 'composites')}; browse everything in ${join(out, 'index.html')}`);
console.log(`Automatic flags (${flags.length}), as leads to confirm on the screenshots:`);
for (const line of flags) console.log(`  ${line}`);
