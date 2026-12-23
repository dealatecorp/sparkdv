import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { products } from '../src/data.js';

const readJson = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const productImages = await readJson('src/product-images.json');
const assets = await readJson('src/product-assets.json');
const previous = await readJson('src/responsive-images.json').catch(() => ({}));
const responsive = {};
await fs.mkdir('public/images/responsive', { recursive: true });
for (const product of products) {
  if (productImages[product.slug]) continue;
  const source = `public${assets[product.slug].local}`;
  const { width, height } = await sharp(source).metadata();
  const sizes = [...new Set([Math.min(width, 480), Math.min(width, 960)])];
  const variants = [];
  for (const size of sizes) {
    const url = `/images/products-optimized/${product.slug}-${size}.webp`;
    await sharp(source).resize({ width: size, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(`public${url}`);
    variants.push(`${url} ${size}w`);
  }
  productImages[product.slug] = { width, height, src: variants.at(-1).split(' ')[0], srcSet: variants.join(', ') };
}
// Keep original photographs; only resize and compress delivery copies.
const folders = ['public/images/blogs', 'public/assets/campaigns', 'public/assets/research', 'public/assets/founder'];
const sources = (await Promise.all(folders.map(async folder =>
  (await fs.readdir(folder)).filter(name => /\.(jpe?g|png|webp)$/i.test(name)).map(name => `${folder}/${name}`)))).flat();
for (const source of sources) {
  const { width, height } = await sharp(source).metadata();
  const sizes = [...new Set([Math.min(width, 480), Math.min(width, 960), Math.min(width, 1440)])];
  const variants = [];
  for (const size of sizes) {
    const stem = `${path.basename(path.dirname(source))}-${path.basename(source).replace(/\./g, '-')}`;
    const url = `/images/responsive/${stem}-${size}.webp`;
    await sharp(source).resize({ width: size, withoutEnlargement: true }).webp({ quality: 79, effort: 6 }).toFile(`public${url}`);
    variants.push(`${url} ${size}w`);
  }
  responsive[source.slice(6)] = { width, height, src: variants.at(-1).split(' ')[0], srcSet: variants.join(', ') };
}
await sharp('public/images/spark-dv-wordmark.png').webp({ quality: 82, alphaQuality: 95, effort: 6 }).toFile('public/images/spark-dv-wordmark.webp');
await fs.writeFile('src/product-images.json', JSON.stringify(productImages, null, 2) + '\n');
await fs.writeFile('src/responsive-images.json', JSON.stringify(responsive, null, 2) + '\n');
const currentUrls = new Set(Object.values(responsive).flatMap(image => image.srcSet.split(', ').map(entry => entry.split(' ')[0])));
const oldUrls = new Set(Object.values(previous).flatMap(image => image.srcSet.split(', ').map(entry => entry.split(' ')[0])));
for (const url of oldUrls) {
  if (!currentUrls.has(url) && url.startsWith('/images/responsive/') && !url.includes('..')) {
    await fs.unlink(`public${url}`).catch(error => { if (error.code !== 'ENOENT') throw error; });
  }
}

// PNG-compressed ICO entries are supported by modern browsers and Windows.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map(size => sharp('public/images/logo.png').resize(size, size).png().toBuffer()));
const header = Buffer.alloc(6 + sizes.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
pngs.forEach((png, index) => {
  const position = 6 + index * 16;
  header[position] = sizes[index]; header[position + 1] = sizes[index];
  header.writeUInt16LE(1, position + 4); header.writeUInt16LE(32, position + 6);
  header.writeUInt32LE(png.length, position + 8); header.writeUInt32LE(offset, position + 12);
  offset += png.length;
});
await fs.writeFile('public/favicon.ico', Buffer.concat([header, ...pngs]));
for (const [name, size] of [['favicon-32x32.png', 32], ['favicon-48x48.png', 48], ['favicon-96x96.png', 96], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await sharp('public/images/logo.png').resize(size, size).png({ compressionLevel: 9 }).toFile(`public/${name}`);
}
console.log(`Optimized ${products.length} products and ${sources.length} editorial images; generated site icons.`);
