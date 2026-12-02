// Finds Playwright for /screens: the shared tools folder first, then the project's own copy.

import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const PLAYWRIGHT_VERSION = '1.65.1';
export const TOOLS_DIR = process.env.DS_TOOLS_DIR || join(homedir(), '.dev-standards', 'tools');

export function setupCommands() {
  return [
    `npm install --prefix "${TOOLS_DIR}" playwright@${PLAYWRIGHT_VERSION} --no-audit --no-fund`,
    `node "${join(TOOLS_DIR, 'node_modules', 'playwright', 'cli.js')}" install chromium webkit`,
  ];
}

export function loadPlaywright() {
  for (const base of [TOOLS_DIR, process.cwd()]) {
    try {
      return createRequire(join(base, 'package.json'))('playwright');
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error;
    }
  }
  console.error(`Playwright isn't installed for /screens. One-time setup, shared by every project:\n  ${setupCommands().join('\n  ')}`);
  process.exit(2);
}
