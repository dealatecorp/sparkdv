import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const origin = process.env.SEO_QA_URL || 'http://127.0.0.1:5194';
const live = !new URL(origin).hostname.match(/^(localhost|127\.0\.0\.1)$/);
const browser = await chromium.launch({ channel: 'chromium' });
const request = await browser.newContext({ reducedMotion: 'reduce' });
const parser = await request.newPage();
const failures = [];
const results = [];
const resources = new Set(['/favicon.ico', '/favicon-32x32.png', '/favicon-48x48.png', '/favicon-96x96.png', '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png', '/site.webmanifest']);
const links = new Set();
try {
  const sitemap = await request.request.get(origin + '/sitemap.xml');
  assert.equal(sitemap.status(), 200);
  const xml = await sitemap.text();
  assert.match(await (await request.request.get(origin + '/robots.txt')).text(), /Sitemap: https:\/\/sparkdv\.com\/sitemap\.xml/);
  const manifest = await (await request.request.get(origin + '/site.webmanifest')).json();
  assert(manifest.icons.some(icon => icon.sizes === '192x192'));
  assert(manifest.icons.some(icon => icon.sizes === '512x512'));
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
  assert(urls.length >= 34, 'Sitemap is missing canonical public pages');
  assert.equal(new Set(urls.map(url => url.href)).size, urls.length, 'Duplicate sitemap URLs');
  const documents = new Map();
  for (const url of urls) {
    const response = await request.request.get(origin + url.pathname);
    assert.equal(response.status(), 200, url.pathname);
    const html = await response.text();
    const doc = await parser.evaluate(html => {
      const page = new DOMParser().parseFromString(html, 'text/html');
      return {
        title: page.title, canonical: page.querySelector('link[rel=canonical]')?.getAttribute('href'),
        robots: page.querySelector('meta[name=robots]')?.getAttribute('content'),
        description: page.querySelector('meta[name=description]')?.getAttribute('content'),
        text: page.querySelector('main')?.textContent?.trim().length || 0,
        links: [...page.querySelectorAll('a[href]')].map(el => el.getAttribute('href')),
        resources: [...page.querySelectorAll('img[src],link[rel=stylesheet]')].map(el => el.getAttribute('src') || el.getAttribute('href')),
        srcsets: [...page.querySelectorAll('img[srcset]')].flatMap(el => el.getAttribute('srcset').split(',').map(v => v.trim().split(' ')[0])),
        ids: [...page.querySelectorAll('[id]')].map(el => el.id),
      };
    }, html);
    assert.equal(doc.canonical, url.href, `Canonical mismatch on ${url.pathname}`);
    assert(doc.description?.length > 20 && doc.title && doc.robots === 'index, follow', url.pathname);
    assert(doc.text > 100, `Missing initial HTML content on ${url.pathname}`);
    doc.links.filter(href => href?.startsWith('/')).forEach(href => links.add(href));
    [...doc.resources, ...doc.srcsets].filter(src => src?.startsWith('/')).forEach(src => resources.add(src));
    documents.set(url.pathname, doc);
  }
  for (const href of links) {
    const url = new URL(href, origin);
    if (url.hash && documents.has(url.pathname)) {
      assert(documents.get(url.pathname).ids.includes(decodeURIComponent(url.hash.slice(1))), `Missing anchor: ${href}`);
    }
  }
  const queue = [...new Set([...resources, ...[...links].map(href => href.split('#')[0])])];
  await Promise.all(Array.from({ length: 6 }, async () => {
    let endpoint;
    while (endpoint = queue.shift()) {
      const response = await request.request.head(origin + endpoint);
      if (response.status() !== 200) failures.push(`${endpoint}: ${response.status()}`);
      if (/\.(webp|png|jpe?g|svg|ico)$/.test(endpoint) && !response.headers()['content-type']?.startsWith('image/')) failures.push(`${endpoint}: image returned HTML`);
    }
  }));
  if (live) {
    for (const route of ['/this-page-does-not-exist', '/images/not-real.webp', '/products/not-a-product', '/blogs/not-an-article']) {
      assert.equal((await request.request.get(origin + route)).status(), 404, `Expected a real 404: ${route}`);
    }
    for (const route of ['/login', '/profile', '/cart', '/checkout', '/orders', '/manage/orders', '/privacy', '/terms', '/shipping']) {
      const response = await request.request.get(origin + route);
      assert.equal(response.status(), 200, route);
      assert.match(await response.text(), /name="robots" content="noindex, follow"/, route);
    }
    const redirects = [['/distributors', '/distributor'], ['/distributor-pricing', '/distributor'], ['/blogs?article=antibacterial-action', '/blogs/antibacterial-action']];
    for (const [from, to] of redirects) {
      const response = await request.request.get(origin + from, { maxRedirects: 0 });
      assert([301, 308].includes(response.status()), from);
      assert.equal(new URL(response.headers().location, origin).pathname, to);
    }
  }
  const mobileQueue = urls.map(url => [url.pathname, 390]);
  for (const width of [320, 768, 1440]) {
    for (const route of ['/', '/products', '/contact', '/blogs/antibacterial-action', '/about', '/login']) mobileQueue.push([route, width]);
  }
  await Promise.all(Array.from({ length: 3 }, async () => {
    const page = await request.newPage();
    page.on('pageerror', error => failures.push(`${page.url()}: ${error.message}`));
    let next;
    while (next = mobileQueue.shift()) {
      const [route, width] = next;
      await page.setViewportSize({ width, height: 844 });
      await page.goto(origin + route, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      if (overflow) failures.push(`${width}px overflow on ${route}`);
      results.push({ route, width, overflow });
    }
    await page.close();
  }));
  const mobile = await request.newPage();
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.goto(origin, { waitUntil: 'networkidle' });
  const controls = mobile.getByRole('button', { name: /^Slide \d of/ });
  assert.equal(await controls.count(), 6);
  assert.match(await controls.first().getAttribute('aria-label'), /Nanion Nanosilver Fluoride/);
  for (const control of await controls.all()) {
    const rect = await control.boundingBox();
    assert(rect.width >= 44 && rect.height >= 44, 'Carousel control is too small');
  }
  await controls.nth(1).click();
  assert.equal(await controls.nth(1).getAttribute('aria-pressed'), 'true');
  await mobile.waitForFunction(() => [...document.querySelectorAll('.scroll-hero-product-img')].some(image => image.complete && image.naturalWidth > 0));
  await mobile.waitForTimeout(800);
  await fs.mkdir('.tmp', { recursive: true });
  await mobile.screenshot({ path: '.tmp/seo-mobile-home.png' });
  await mobile.goto(origin + '/blogs', { waitUntil: 'networkidle' });
  await mobile.locator('a[href="/blogs/biofilm-disruption"]').first().click();
  await mobile.getByRole('dialog').waitFor();
  assert.equal(new URL(mobile.url()).pathname, '/blogs/biofilm-disruption');
  await mobile.screenshot({ path: '.tmp/seo-mobile-article.png' });
  await mobile.getByRole('button', { name: 'Close reading view' }).click();
  assert.equal(new URL(mobile.url()).pathname, '/blogs');
  await fs.writeFile('.tmp/seo-qa.json', JSON.stringify({ origin, publicPages: urls.length, checkedResources: resources.size, checkedLinks: links.size, results, failures }, null, 2));
  assert.deepEqual(failures, []);
  console.log(JSON.stringify({ origin, publicPages: urls.length, checkedResources: resources.size, checkedLinks: links.size, responsiveChecks: results.length, failures }, null, 2));
} finally { await request.close(); await browser.close(); }
