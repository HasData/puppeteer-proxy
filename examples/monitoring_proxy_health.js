// Example: Monitoring Proxy Health
const axios = require('axios');

const proxies = ['http://proxy1:8000', 'http://proxy2:8000'];

(async () => {
  for (let proxy of proxies) {
    try {
      const res = await axios.get('https://httpbin.org/ip', {
        proxy: {
          host: 'proxyhost',
          port: 8000
        },
        timeout: 3000
      });
      console.log(`Proxy working: ${proxy}`, res.data);
    } catch (e) {
      console.log(`Proxy failed: ${proxy}`);
    }
  }
})();
