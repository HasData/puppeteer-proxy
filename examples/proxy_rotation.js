// Example: Proxy Rotation
const puppeteer = require('puppeteer');

const proxies = [
  'http://proxy1:port',
  'http://proxy2:port',
  'http://proxy3:port',
];

(async () => {
  for (let proxy of proxies) {
    const browser = await puppeteer.launch({
      args: [`--proxy-server=${proxy}`]
    });
    const page = await browser.newPage();
    await page.goto('https://httpbin.org/ip');
    console.log(`Proxy: ${proxy}`);
    console.log(await page.content());
    await browser.close();
  }
})();
