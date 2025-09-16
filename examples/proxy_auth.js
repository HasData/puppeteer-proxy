// Example: Proxy with Authentication
const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    args: ['--proxy-server=http://proxyhost:port']
  });
  const page = await browser.newPage();
  await page.authenticate({ username: 'user', password: 'pass' });
  await page.goto('https://httpbin.org/ip');
  console.log(await page.content());
  await browser.close();
})();
