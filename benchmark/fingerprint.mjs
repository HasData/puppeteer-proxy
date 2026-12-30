// The article's fingerprint matrix, re-captured on the Chromium this Puppeteer ships.
// Three headless modes without stealth, then new headless with stealth, plus the
// circular-structure behaviour of page.evaluate. Writes results/fingerprint.json.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import { addExtra } from 'puppeteer-extra';
import Stealth from 'puppeteer-extra-plugin-stealth';

const study = join(dirname(fileURLToPath(import.meta.url)), 'results');

async function inspect(launcher, opts) {
  const browser = await launcher.launch(opts);
  try {
    const page = await browser.newPage();
    const fp = await page.evaluate(() => ({
      webdriver: navigator.webdriver,
      plugins: navigator.plugins.length,
      userAgent: navigator.userAgent,
      languages: [...navigator.languages],
      hardwareConcurrency: navigator.hardwareConcurrency,
    }));
    fp.browserVersion = await browser.version();
    return fp;
  } finally {
    await browser.close();
  }
}

const out = { puppeteer: (await import('puppeteer/package.json', { with: { type: 'json' } })).default.version };
out["shell"] = await inspect(puppeteer, { headless: 'shell' });
out["new"] = await inspect(puppeteer, { headless: true });
out["headful"] = await inspect(puppeteer, { headless: false });

const pextra = addExtra(puppeteer);
pextra.use(Stealth());
out["new+stealth"] = await inspect(pextra, { headless: true });

// circular structure through evaluate
const browser = await puppeteer.launch();
try {
  const page = await browser.newPage();
  try {
    const val = await page.evaluate(() => { const o = {}; o.self = o; return o; });
    out.circular = { result: JSON.stringify(val) };
  } catch (err) {
    out.circular = { error: String(err).slice(0, 160) };
  }
} finally {
  await browser.close();
}

for (const [mode, fp] of Object.entries(out)) {
  if (typeof fp === 'object') console.log(mode, JSON.stringify(fp));
}
writeFileSync(join(study, 'fingerprint.json'), JSON.stringify(out, null, 1));
console.log('saved fingerprint.json');
