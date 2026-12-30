# Puppeteer Proxy Examples (Node.js)

![Node.js 22.12 or newer badge](https://img.shields.io/badge/node.js-22.12+-green)

[![HasData, the team behind these examples](banner.png)](https://hasdata.com/?utm_source=github&utm_medium=syndication&utm_campaign=puppeteer-proxy&utm_content=puppeteer-proxy-readme)

This repo contains working examples of using **proxies in Puppeteer** for scraping, from a static proxy to full pool rotation with a blacklist, plus a measured benchmark of headless modes. It is a collection of runnable scripts, not a request-proxying library. Node.js 22.12+, no extra frameworks.

## Table of Contents

1. [Requirements](#requirements)
2. [Project Structure](#project-structure)
3. [Proxy Examples](#proxy-examples)
   * [Static Proxy](#static-proxy)
   * [Proxy with Authentication](#proxy-with-authentication)
   * [Page-level Proxy](#page-level-proxy)
   * [Proxy Rotation](#proxy-rotation)
   * [Proxy Rotation + User-Agent](#proxy-rotation--user-agent)
   * [Headless Evasion + Proxy](#headless-evasion--proxy)
   * [Monitoring Proxy Health](#monitoring-proxy-health)
   * [Full Proxy Pool with Blacklist](#full-proxy-pool-with-blacklist)


## Requirements

- **Node.js 22.12+**, the minimum current Puppeteer supports
- **npm** or **yarn**

### Install Dependencies

One command covers every example.

```bash
npm install puppeteer puppeteer-extra puppeteer-extra-plugin-stealth axios
```

The stealth plugin is only needed by the evasion example. The benchmark's `compare_libs.mjs` also needs Playwright:

```bash
npm install playwright
```

## Project Structure

Every example is one file, and `benchmark/` holds the measurements.

```
puppeteer-proxy/
│
├── examples/
│   ├── static_proxy.js
│   ├── proxy_auth.js
│   ├── page_level_proxy.js
│   ├── proxy_rotation.js
│   ├── proxy_rotation_with_useragent.js
│   ├── headless_evasion.js
│   ├── monitoring_proxy_health.js
│   ├── proxy_pool_blacklist.js
│
├── benchmark/
│   ├── fingerprint.mjs
│   ├── coldstart.mjs
│   ├── compare_libs.mjs
│   └── results/
│
└── README.md
```

Each script shows a different tactic for using proxies in Puppeteer.
Run any script with:

```bash
node examples/static_proxy.js
```

The proxy addresses in the scripts are placeholders such as `http://proxyhost:port`. Put your own proxy in before you run one.

---

## Proxy Examples

The scripts go from the simplest setup to a self-healing pool.

### Static Proxy

Use a single static proxy for all requests.

| Parameter        | Description                 | Example                 |
| ---------------- | --------------------------- | ----------------------- |
| `--proxy-server` | Puppeteer CLI arg for proxy | `http://127.0.0.1:8000` |

The flag applies to the whole browser, every page included.

### Proxy with Authentication

Handle proxies requiring username/password.

| Parameter  | Description    | Example  |
| ---------- | -------------- | -------- |
| `username` | Proxy username | `'user'` |
| `password` | Proxy password | `'pass'` |

`page.authenticate()` answers the 407 before the first navigation.

### Page-level Proxy

Give each page its own proxy through a separate browser context, `browser.createBrowserContext({ proxyServer })`. Request interception cannot switch the proxy, so the example uses one context per proxy.

### Proxy Rotation

Rotate through a list of proxies on each run.

| Parameter | Description      | Example                      |
| --------- | ---------------- | ---------------------------- |
| `proxies` | Array of proxies | `['http://host1:port', 'http://host2:port']` |

Rotation happens per launch, one browser per proxy.

### Proxy Rotation + User-Agent

Rotate both proxies and User-Agents for fingerprint diversity.

### Headless Evasion + Proxy

Use **puppeteer-extra** with stealth plugin + proxy.
Helps bypass simple bot detections.

### Monitoring Proxy Health

Check which proxies are alive before passing them to Puppeteer.

### Full Proxy Pool with Blacklist

Rotate through a proxy pool, automatically **removing bad proxies**.
Keeps only working proxies for stable scraping.

## Disclaimer

These examples are for **educational purposes** only. Learn more about [the legality of web scraping](https://hasdata.com/blog/is-web-scraping-legal?utm_source=github&utm_medium=syndication&utm_campaign=puppeteer-proxy&utm_content=puppeteer-proxy-readme).



## Benchmark

The `benchmark/` folder carries three measurements with raw JSON in `benchmark/results/`, taken on Puppeteer 25.9.0, Node v22.18.0, win32 x64. Run a script from the repo root, for example `node benchmark/coldstart.mjs`. Browser RSS is read through PowerShell, so `compare_libs.mjs` reports it on Windows only, and `coldstart.mjs` falls back to `ps` on Linux.

`fingerprint.mjs` captures the automation fingerprint in three headless modes and with the stealth plugin on top. Every mode without stealth reports `navigator.webdriver: true`, and the legacy shell mode also shows zero plugins. The stealth run clears `webdriver` and keeps the plugin list.

`coldstart.mjs` prices the modes, and the legacy shell starts in 409 ms median against the slower full browser. `compare_libs.mjs` puts Puppeteer next to Playwright on the same machine, 830 ms cold start and 380 MB RSS median for Puppeteer over five runs. The raw files carry every run.

These examples come from the HasData team. HasData is a web scraping API for high-volume structured data, with [ready APIs for more than 30 sources](https://hasdata.com/apis/?utm_source=github&utm_medium=syndication&utm_campaign=puppeteer-proxy&utm_content=puppeteer-proxy-readme-link) under one key.

## 📎 More Resources

* [How to Set Up Proxy in Puppeteer](https://hasdata.com/blog/puppeteer-proxy?utm_source=github&utm_medium=syndication&utm_campaign=puppeteer-proxy&utm_content=puppeteer-proxy-readme), the tutorial these scripts follow
* [Puppeteer Web Scraping](https://hasdata.com/blog/puppeteer-web-scraping?utm_source=github&utm_medium=syndication&utm_campaign=puppeteer-proxy&utm_content=puppeteer-proxy-readme), where the benchmark numbers live
* [Join the community on Discord](https://hasdata.com/join-discord)
* [Star this repo if helpful ⭐](#)