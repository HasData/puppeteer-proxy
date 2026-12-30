// Example: Proxy Rotation + User-Agent
const puppeteer = require('puppeteer');

const proxies = ['http://proxy1:port', 'http://proxy2:port'];
const userAgents = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36',
];

(async () => {
  for (let i = 0; i < proxies.length; i++) {
    const browser = await puppeteer.launch({
      args: [`--proxy-server=${proxies[i]}`]
    });
    const page = await browser.newPage();
    await page.setUserAgent(userAgents[i % userAgents.length]);
    await page.goto('https://httpbin.org/headers');
    console.log(`Proxy: ${proxies[i]}`);
    console.log(await page.content());
    await browser.close();
  }
})();
