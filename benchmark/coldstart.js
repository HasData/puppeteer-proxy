// Row 84: cold-start and RSS per headless mode, with the versions the numbers belong to.
//
// The cluster carries two different cold-start figures for the same thing, taken in different runs
// with neither naming a Chromium build. This measures all three modes again and prints the versions
// alongside, so the number is traceable rather than just quoted.
//
// Usage: node coldstart.js [runs]
// Writes study/coldstart.json next to this script's verify folder.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const RUNS = Number(process.argv[2] || 5);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const STUDY = path.join(HERE, '..', 'study');
fs.mkdirSync(STUDY, { recursive: true });

const MODES = [
  { label: "'shell' (legacy)", headless: 'shell' },
  { label: "true (new headless)", headless: true },
  { label: "false (headful)", headless: false },
];

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};

// RSS of the browser process tree, read from the OS rather than from Node
async function browserRssMb(browser) {
  const pid = browser.process()?.pid;
  if (!pid) return null;
  const { execSync } = await import('node:child_process');
  try {
    if (process.platform === 'win32') {
      const out = execSync(
        `powershell -NoProfile -Command "(Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -eq ${pid} -or $_.ParentProcessId -eq ${pid} } | Measure-Object WorkingSetSize -Sum).Sum"`,
        { encoding: 'utf8', timeout: 30000 });
      const bytes = Number(out.trim());
      return Number.isFinite(bytes) && bytes > 0 ? Math.round(bytes / 1024 / 1024) : null;
    }
    const out = execSync(`ps -o rss= -p ${pid} --ppid ${pid}`, { encoding: 'utf8' });
    const kb = out.trim().split('\n').reduce((a, l) => a + Number(l.trim() || 0), 0);
    return Math.round(kb / 1024);
  } catch {
    return null;
  }
}

const results = {
  puppeteer: (await import('puppeteer/package.json', { with: { type: 'json' } })).default.version,
  node: process.version,
  platform: `${process.platform} ${process.arch}`,
  runs: RUNS,
  modes: {},
};

for (const mode of MODES) {
  const starts = [];
  const rss = [];
  let chromium = null;
  for (let i = 0; i < RUNS; i++) {
    const t0 = performance.now();
    const browser = await puppeteer.launch({ headless: mode.headless });
    const page = await browser.newPage();
    await page.goto('about:blank');
    starts.push(Math.round(performance.now() - t0));
    if (!chromium) chromium = await browser.version();
    const mb = await browserRssMb(browser);
    if (mb) rss.push(mb);
    await browser.close();
  }
  results.modes[mode.label] = {
    chromium,
    cold_start_ms: { median: median(starts), all: starts },
    rss_mb: rss.length ? { median: median(rss), all: rss } : null,
  };
  console.log(`${mode.label.padEnd(22)} cold-start median ${String(median(starts)).padStart(5)} ms  ` +
              `RSS ${rss.length ? median(rss) + ' MB' : 'n/a'}   ${chromium}`);
}

fs.writeFileSync(path.join(STUDY, 'coldstart.json'), JSON.stringify(results, null, 1));
console.log(`\npuppeteer ${results.puppeteer}, node ${results.node}, ${results.platform}, ${RUNS} runs per mode`);
console.log('saved coldstart.json');
