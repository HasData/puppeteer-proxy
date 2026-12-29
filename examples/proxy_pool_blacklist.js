// Example: Full Proxy Pool Rotation with Blacklist
const puppeteer = require('puppeteer');

let proxyPool = [
  'http://proxy1:port',
  'http://proxy2:port',
  'http://proxy3:port'
];

async function useProxy(proxy) {
  let browser;
  try {
    browser = await puppeteer.launch({ args: [`--proxy-server=${proxy}`] });
    const page = await browser.newPage();
    await page.goto('https://httpbin.org/ip', { timeout: 5000 });
    console.log(`Proxy success: ${proxy}`);
    console.log(await page.content());
    return true;
  } catch (err) {
    console.log(`Proxy failed: ${proxy}`);
    return false;
  } finally {
    if (browser) await browser.close();
  }
}

(async () => {
  for (let proxy of [...proxyPool]) {
    const ok = await useProxy(proxy);
    if (!ok) {
      proxyPool = proxyPool.filter(p => p !== proxy);
    }
  }
  console.log("Remaining working proxies:", proxyPool);
})();
