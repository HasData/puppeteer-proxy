// Example: Page-level Proxy, one browser context per proxy
const puppeteer = require('puppeteer');

const proxies = ['http://proxy1:port', 'http://proxy2:port'];

(async () => {
  const browser = await puppeteer.launch();

  for (const proxy of proxies) {
    // Each context has its own proxy, cookies and cache
    const context = await browser.createBrowserContext({ proxyServer: proxy });
    const page = await context.newPage();
    // For a proxy with a login: await page.authenticate({ username: 'user', password: 'pass' });
    await page.goto('https://httpbin.org/ip');
    console.log(`Proxy: ${proxy}`);
    console.log(await page.content());
    await context.close();
  }

  await browser.close();
})();
