// The same cold-start test for both libraries on the same machine.
//
// The comparison table quotes Puppeteer against Playwright from an older run on an older Chromium.
// This runs both now, in the same process pattern, and prints the Chromium each one drives, so the
// pair is comparable and traceable.
//
// Usage: node compare_libs.mjs [runs]
// Writes results/compare_libs.json next to this script. RSS is read through PowerShell, Windows only.

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { chromium } from 'playwright';

const RUNS = Number(process.argv[2] || 5);
const STUDY = path.join(path.dirname(fileURLToPath(import.meta.url)), 'results');
fs.mkdirSync(STUDY, { recursive: true });

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};

function rssMb(pid) {
  if (!pid) return null;
  try {
    const out = execSync(
      `powershell -NoProfile -Command "(Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -eq ${pid} -or $_.ParentProcessId -eq ${pid} } | Measure-Object WorkingSetSize -Sum).Sum"`,
      { encoding: 'utf8', timeout: 30000 });
    const bytes = Number(out.trim());
    return Number.isFinite(bytes) && bytes > 0 ? Math.round(bytes / 1024 / 1024) : null;
  } catch { return null; }
}

const results = { runs: RUNS, node: process.version, platform: `${process.platform} ${process.arch}`, libs: {} };

// Puppeteer, default headless
{
  const starts = [], rss = [];
  let version = null;
  for (let i = 0; i < RUNS; i++) {
    const t0 = performance.now();
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.goto('about:blank');
    starts.push(Math.round(performance.now() - t0));
    version ??= await browser.version();
    const mb = rssMb(browser.process()?.pid);
    if (mb) rss.push(mb);
    await browser.close();
  }
  results.libs.puppeteer = {
    version: (await import('puppeteer/package.json', { with: { type: 'json' } })).default.version,
    chromium: version,
    cold_start_ms: { median: median(starts), all: starts },
    rss_mb: rss.length ? { median: median(rss), all: rss } : null,
  };
}

// Playwright, default headless
{
  const starts = [], rss = [];
  let version = null;
  for (let i = 0; i < RUNS; i++) {
    const t0 = performance.now();
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto('about:blank');
    starts.push(Math.round(performance.now() - t0));
    version ??= browser.version();
    await browser.close();
  }
  results.libs.playwright = {
    version: (await import('playwright/package.json', { with: { type: 'json' } })).default.version,
    chromium: version,
    cold_start_ms: { median: median(starts), all: starts },
    rss_mb: null,
  };
}

for (const [name, r] of Object.entries(results.libs)) {
  console.log(`${name.padEnd(11)} ${r.version.padEnd(8)} chromium ${String(r.chromium).padEnd(12)} ` +
              `cold-start ${String(r.cold_start_ms.median).padStart(5)} ms  ` +
              `RSS ${r.rss_mb ? r.rss_mb.median + ' MB' : 'n/a'}`);
}
const ratio = (results.libs.puppeteer.cold_start_ms.median / results.libs.playwright.cold_start_ms.median);
results.cold_start_ratio = Number(ratio.toFixed(2));
console.log(`\nPuppeteer is ${ratio.toFixed(2)}x Playwright's cold-start on this machine, ${RUNS} runs each`);

fs.writeFileSync(path.join(STUDY, 'compare_libs.json'), JSON.stringify(results, null, 1));
console.log('saved compare_libs.json');
