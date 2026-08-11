// Headless report-screenshot capture for Project Rally.
// Usage: node scripts/shoot.mjs [outDir]
// Requires the dev server running at URL (default http://localhost:5173).
//
// Phase 1 captures the animated WebGL hero. Phase 2 reloads with reduced-motion
// emulation — the canvas switches to on-demand rendering, freeing the CPU so the
// dashboard sections capture quickly under software WebGL.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const URL = process.env.URL || 'http://localhost:5173';
const outDir = process.argv[2] || '..'; // default: the project root (CF Indv)
mkdirSync(outDir, { recursive: true });

const SECTIONS = [
  ['#control-room', 'rally-02-control-room'],
  ['#results', 'rally-03-dashboard-metrics'],
  ['#cashflow', 'rally-04-cashflow-timeline'],
  ['#sensitivity', 'rally-05-sensitivity-tornado'],
  ['#breakeven', 'rally-06-breakeven'],
  ['#scenarios', 'rally-07-scenario-comparison'],
];

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });

// --- Phase 1: animated hero ---
await page.goto(URL, { waitUntil: 'load' });
await page.waitForTimeout(4500);
await page.screenshot({ path: `${outDir}/rally-01-hero.png`, timeout: 90000 });
console.log('saved rally-01-hero.png');

// --- Phase 2: reduced motion → canvas on-demand → fast section captures ---
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.reload({ waitUntil: 'load' });
await page.waitForTimeout(2500);

for (const [sel, name] of SECTIONS) {
  const el = await page.$(sel);
  if (!el) { console.log(`skip ${name} (no ${sel})`); continue; }
  await el.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await el.screenshot({ path: `${outDir}/${name}.png`, timeout: 60000 });
  console.log(`saved ${name}.png`);
}

// --- AI Analyst — trigger, wait for completion, capture ---
const ai = await page.$('#ai');
if (ai) {
  await ai.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /Get AI Analysis/i }).click();
  await page
    .waitForFunction(
      () => {
        const b = document.querySelector('.ai-body');
        const cursor = document.querySelector('.ai-cursor');
        return b && b.innerText.length > 300 && !cursor;
      },
      { timeout: 30000 },
    )
    .catch(() => console.log('AI wait timed out — capturing whatever rendered'));
  await page.waitForTimeout(400);
  await ai.scrollIntoViewIfNeeded();
  await ai.screenshot({ path: `${outDir}/rally-08-ai-analyst.png`, timeout: 60000 });
  console.log('saved rally-08-ai-analyst.png');
}

await browser.close();
console.log('done');
