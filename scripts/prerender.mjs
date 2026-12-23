import Beasties from 'beasties';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

// Render the same public components used by the browser. No account or order data
// is requested at build time; private routes contain only their signed-out shell.
process.env.NODE_ENV = 'production';
await fs.mkdir('.tmp/prerender', { recursive: true });
const require = createRequire(import.meta.url);
const rendererPath = path.resolve('.tmp/prerender/renderer.mjs');
await build({
  stdin: {
    contents: `
      import React from 'react';
      import { renderToPipeableStream } from 'react-dom/server';
      import { StaticRouter } from 'react-router-dom/server.js';
      import { PassThrough } from 'node:stream';
      import { AuthProvider } from './src/components/auth-provider';
      import App from './src/App.jsx';
      export { pageMetadata, publicRoutes, privateRoutes, siteOrigin } from './src/seo.js';
      export { ARTICLES } from './src/ScienceGallery';
      export function render(url) {
        return new Promise((resolve, reject) => {
          let html = '';
          const stream = new PassThrough();
          const timer = setTimeout(() => { result.abort(); reject(new Error('Render timed out: ' + url)); }, 15000);
          stream.on('data', chunk => html += chunk);
          stream.on('end', () => { clearTimeout(timer); resolve(html); });
          stream.on('error', error => { clearTimeout(timer); reject(error); });
          const result = renderToPipeableStream(
            <StaticRouter location={url}><AuthProvider><App /></AuthProvider></StaticRouter>,
            { onAllReady() { result.pipe(stream); }, onError(error) { clearTimeout(timer); reject(error); } }
          );
        });
      }`,
    resolveDir: process.cwd(), loader: 'jsx',
  },
  outfile: rendererPath, bundle: true, platform: 'node', format: 'esm', packages: 'external',
  alias: { '@': path.resolve('src') },
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [{ name: 'server-assets', setup(builder) {
    builder.onResolve({ filter: /\.css$/ }, () => ({ path: 'empty.css', namespace: 'empty-css' }));
    builder.onLoad({ filter: /.*/, namespace: 'empty-css' }, () => ({ contents: '', loader: 'js' }));
    builder.onResolve({ filter: /^gsap(?:\/ScrollTrigger)?$/ }, args => ({
      path: args.path === 'gsap' ? path.resolve(path.dirname(require.resolve('gsap/package.json')), 'index.js') : require.resolve(args.path),
    }));
  } }],
});
const { render, pageMetadata, publicRoutes, privateRoutes, siteOrigin, ARTICLES } = await import(pathToFileURL(rendererPath));
const articleMetadata = JSON.parse(await fs.readFile('src/article-metadata.json', 'utf8'));
for (const article of ARTICLES) {
  const metadata = articleMetadata.find(a => a.id === article.id);
  if (!metadata || ['title', 'summary', 'image', 'author'].some(key => metadata[key] !== article[key])) {
    throw new Error(`Update article-metadata.json for ${article.id} before publishing.`);
  }
}
const template = await fs.readFile('dist/index.html', 'utf8');
const manifest = JSON.parse(await fs.readFile('dist/.vite/manifest.json', 'utf8'));
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pageChunks = route => route.startsWith('/blogs') ? ['src/ScienceGallery.tsx']
  : route === '/science' ? ['src/SciencePage.tsx'] : route === '/about' ? ['src/AboutPage.jsx']
  : route === '/contact' ? ['src/components/ui/contact-with-globe.tsx']
  : route === '/distributor' ? ['src/DistributorPage.tsx']
  : route === '/login' ? ['src/components/ui/mercury-login.tsx']
  : route === '/checkout' ? ['src/CheckoutPage.jsx']
  : ['/account', '/profile'].includes(route) ? ['src/components/ui/user-profile.tsx']
  : route === '/orders' ? ['src/components/orders-page.tsx']
  : ['/cart', '/privacy', '/terms', '/shipping', '/404'].includes(route) ? ['src/SecondaryPages.jsx']
  : route.startsWith('/products/') || ['/dentists', '/parents', '/school-program'].includes(route) ? ['src/Editorial.jsx'] : [];
function routeStyles(route) {
  const css = new Set(); const visited = new Set();
  function collect(key) {
    if (visited.has(key)) return;
    visited.add(key);
    const name = path.basename(key).replace(/\.[^.]+$/, '');
    const chunk = manifest[key] || Object.values(manifest).find(entry => entry.name === name);
    chunk?.css?.forEach(file => css.add(file));
    chunk?.imports?.forEach(collect);
  }
  pageChunks(route).forEach(collect);
  if (route === '/products' || route.startsWith('/products/')) collect('src/Catalog.jsx');
  return [...css].filter(file => !template.includes(`href="/${file}"`))
    .map(file => `<link rel="stylesheet" crossorigin href="/${escape(file)}">`).join('\n');
}
const critical = new Beasties({ path: path.resolve('dist'), publicPath: '/', preload: 'media',
  inlineFonts: true, preloadFonts: false, pruneSource: false, compress: true, logLevel: 'warn' });
const allRoutes = [...new Set([...publicRoutes, ...privateRoutes, '/404'])];
for (const route of allRoutes) {
  const metadata = pageMetadata(route);
  const content = await render(route);
  if (!content.includes('<main') || !content.includes('<h1')) {
    // Loading shells for account routes intentionally have no page heading yet.
    if (!privateRoutes.includes(route)) throw new Error(`Incomplete public render: ${route}`);
  }
  const head = `<title>${escape(metadata.title)}</title>
    <meta name="description" content="${escape(metadata.description)}">
    <meta name="robots" content="${metadata.noindex ? 'noindex, follow' : 'index, follow'}">
    ${metadata.canonical ? `<link rel="canonical" href="${escape(metadata.canonical)}">` : ''}
    ${Object.entries({ title: metadata.title, description: metadata.description, image: metadata.image, url: metadata.canonical || '', type: metadata.type, site_name: 'SPARK-DV' }).map(([key, value]) => `<meta property="og:${key}" content="${escape(value)}">`).join('\n')}
    <meta name="twitter:card" content="summary_large_image">
    ${metadata.schema ? `<script id="structured-data" type="application/ld+json">${JSON.stringify(metadata.schema).replace(/</g, '\\u003c')}</script>` : ''}
    ${routeStyles(route)}`;
  let html = template.replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '').replace('</head>', `${head}\n</head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${content}</div>`);
  if (route !== '/') html = html.replace(/<link rel="preload" as="image"[^>]*>/, '');
  const destination = route === '/' ? 'dist/index.html' : `dist${route}.html`;
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, route === '/' ? await critical.process(html) : html);
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${publicRoutes.map(route => `  <url><loc>${escape(siteOrigin + route)}</loc></url>`).join('\n')}\n</urlset>\n`;
await fs.writeFile('dist/sitemap.xml', sitemap);
console.log(`Prerendered ${allRoutes.length} pages; sitemap contains ${publicRoutes.length} canonical URLs.`);
