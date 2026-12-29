// Example: Monitoring Proxy Health
const axios = require('axios');

const proxies = ['http://proxy1:8000', 'http://proxy2:8000'];

(async () => {
  for (let proxy of proxies) {
    try {
      const { hostname, port, protocol } = new URL(proxy);
      const res = await axios.get('https://httpbin.org/ip', {
        proxy: {
          host: hostname,
          port: Number(port) || (protocol === 'https:' ? 443 : 80)
        },
        timeout: 3000
      });
      console.log(`Proxy working: ${proxy}`, res.data);
    } catch (e) {
      console.log(`Proxy failed: ${proxy}`);
    }
  }
})();
