#!/usr/bin/env node
// Draws the Android TV art (our own simple design, the same mark as the webOS/Tizen icons in tv/app: a marigold ring
// and a cream centre on navy, with the name set in the app's own OFL fonts, Fraunces and DM Sans). Run after changing
// the design; the PNGs are committed:
//   node tv-android/scripts/make-art.mjs
// Writes:
//   app/src/main/res/drawable-xhdpi/banner.png        320x180  the Android TV launcher banner
//   app/src/main/res/mipmap-*/ic_launcher.png         48..192  the app icon
//   store/banner-1280x720.png, store/icon-512.png               for the Google Play listing
// Renders with headless Chromium from Playwright, installed once outside the repo (the same folder as
// npm run test:smoke: <os temp>/sangat-saathi-smoke, or SMOKE_DIR), so package.json is untouched.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FONTS = resolve(HERE, '..', 'tv', 'app', 'fonts');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const TOOLS = join(WORK, 'tools');
const BROWSERS = join(WORK, 'browsers');

async function playwright() {
  const req = createRequire(join(TOOLS, 'package.json'));
  try { req.resolve('playwright'); } catch {
    mkdirSync(TOOLS, { recursive: true });
    if (!existsSync(join(TOOLS, 'package.json'))) writeFileSync(join(TOOLS, 'package.json'), '{ "private": true }\n');
    execFileSync('npm', ['install', '--no-audit', '--no-fund', '--prefix', TOOLS, 'playwright@1.65.0'], { stdio: 'inherit', shell: process.platform === 'win32' });
  }
  execFileSync(process.execPath, [join(dirname(req.resolve('playwright/package.json')), 'cli.js'), 'install', '--only-shell', 'chromium'],
    { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: BROWSERS } });
  process.env.PLAYWRIGHT_BROWSERS_PATH = BROWSERS;
  const m = await import(pathToFileURL(req.resolve('playwright')).href);
  return m.chromium ? m : m.default;
}

const font = (name, file) => `@font-face{font-family:'${name}';src:url(data:font/ttf;base64,${readFileSync(join(FONTS, file)).toString('base64')})}`;
const CSS = `${font('Fraunces', 'Fraunces_600SemiBold.ttf')}${font('DM Sans', 'DMSans_700Bold.ttf')}
  html,body{margin:0;padding:0;background:transparent}
  .mark{position:relative;border-radius:50%;background:#F2B134;flex:none}
  .mark::before{content:'';position:absolute;inset:12.5%;border-radius:50%;background:#12303F}
  .mark::after{content:'';position:absolute;inset:32%;border-radius:50%;background:#F5EFE4}`;

// The banner: mark on the left, the name on the right. Sizes are in units of the banner height.
const banner = (w, h) => `<!DOCTYPE html><html><head><style>${CSS}
  .b{width:${w}px;height:${h}px;background:#12303F;display:flex;align-items:center;gap:${h * 0.08}px;padding:0 ${h * 0.1}px;box-sizing:border-box}
  .b .mark{width:${h * 0.46}px;height:${h * 0.46}px}
  .t{display:flex;flex-direction:column;justify-content:center}
  .n{font-family:'Fraunces';color:#F5EFE4;font-size:${h * 0.155}px;line-height:1.05;white-space:nowrap}
  .s{font-family:'DM Sans';color:#F2B134;font-size:${h * 0.1}px;letter-spacing:.04em;margin-top:${h * 0.05}px;white-space:nowrap}
</style></head><body><div class="b"><div class="mark"></div><div class="t"><div class="n">Sangat Saathi</div><div class="s">Affirmations</div></div></div></body></html>`;

// The icon: a navy rounded square with the mark (as tv/app/icon-*.png). Google Play rounds the store icon itself,
// so that one is a full square (round = false).
const icon = (s, round = true) => `<!DOCTYPE html><html><head><style>${CSS}
  .i{width:${s}px;height:${s}px;background:#12303F;border-radius:${round ? s * 0.18 : 0}px;display:flex;align-items:center;justify-content:center}
  .i .mark{width:${s * 0.72}px;height:${s * 0.72}px}
</style></head><body><div class="i"><div class="mark"></div></div></body></html>`;

const outputs = [
  ['app/src/main/res/drawable-xhdpi/banner.png', banner(320, 180), 320, 180],
  ['store/banner-1280x720.png', banner(1280, 720), 1280, 720],
  ['store/icon-512.png', icon(512, false), 512, 512],
  ...[['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]
    .map(([d, s]) => [`app/src/main/res/mipmap-${d}/ic_launcher.png`, icon(s), s, s]),
];

const { chromium } = await playwright();
const browser = await chromium.launch();
try {
  for (const [file, html, w, h] of outputs) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const out = join(HERE, file);
    mkdirSync(dirname(out), { recursive: true });
    await page.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
    await page.close();
    console.log(`${file} (${w}x${h})`);
  }
} finally { await browser.close(); }
