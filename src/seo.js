import titles from './page-metadata.json';
import articles from './article-metadata.json';
import { products } from './data.js';
import assets from './product-assets.json';

export const siteOrigin = 'https://sparkdv.com';
const canonicalPaths = {
  '/blogs': '/blogs',
  '/dentists': '/dentists',
  '/parents': '/parents',
};
const pages = {
  '/': ['Pediatric & Preventive Dentistry', 'Explore SPARK-DV oral care products, dental biomaterials, clinical resources and preventive dentistry programmes.'],
  '/products': ['Dental & Oral Care Products', 'Browse Nanion oral care, pediatric crowns, endodontic files and dental biomaterials from SPARK-DV.'],
  '/science': ['Biomaterials Science & Research', 'Explore the formulation science, research and clinical resources behind SPARK-DV dental biomaterials.'],
  '/blogs': ['Clinical Blogs & Dental Literature', 'Read SPARK-DV articles on dental biomaterials, Nano Silver Fluoride, remineralization and pediatric dentistry.'],
  '/about': ['About SPARK-DV', 'Meet the SPARK-DV team and learn about our work in pediatric and preventive dentistry.'],
  '/contact': ['Contact SPARK-DV', 'Contact SPARK-DV for product enquiries, clinic support and partnerships in Guntur, Hyderabad and Chennai.'],
  '/distributor': ['Request Distributor Pricing', 'Contact SPARK-DV about distributor pricing, product availability and distribution partnerships.'],
  '/dentists': ['Clinical Resource Center', 'Find SPARK-DV product information, chairside protocols and preventive dentistry resources for dental professionals.'],
  '/parents': ['Oral Care Resources for Parents', 'Explore SPARK-DV oral care guidance and preventive dentistry resources for parents and families.'],
  '/school-program': ['School Dental Health Preventive Program', 'Learn about the SPARK-DV school dental health programme and enquire about participation.'],
};
const privateTitles = {
  '/login': 'Sign in or create an account', '/profile': 'Profile', '/account': 'Profile',
  '/orders': 'My orders', '/manage/orders': 'Manage orders', '/checkout': 'Checkout', '/cart': 'Your selection',
  '/privacy': 'Privacy Policy', '/terms': 'Terms of Service', '/shipping': 'Shipping & Returns',
};
export const privateRoutes = Object.keys(privateTitles);
export const publicRoutes = [...Object.keys(pages), ...products.map(p => `/products/${p.slug}`),
  '/products/nanion-pro', '/products/spark-files', ...articles.map(a => `/blogs/${a.id}`)];

export function pageMetadata(pathname, search = '') {
  const legacyArticle = pathname === '/blogs' ? new URLSearchParams(search).get('article') : null;
  const article = articles.find(a => pathname === `/blogs/${a.id}` || a.id === legacyArticle);
  const product = products.find(p => pathname === `/products/${p.slug}`);
  const family = ['/products/nanion-pro', '/products/spark-files'].includes(pathname);
  const order = /^\/(manage\/)?orders\/[a-f0-9-]{36}$/.test(pathname);
  const known = Boolean(pages[pathname] || privateTitles[pathname] || product || family || article || order);
  const canonicalPath = article ? `/blogs/${article.id}` : canonicalPaths[pathname] || pathname;
  const name = article?.title || product?.name || pages[pathname]?.[0] || privateTitles[pathname]
    || (family ? titles[pathname].title : order ? 'Track order' : 'Page not found');
  const description = article?.summary || product?.desc || pages[pathname]?.[1]
    || (family ? `Explore ${name} product variants, original packaging and product information from SPARK-DV.`
      : 'Manage your SPARK-DV account and orders, or contact our team for assistance.');
  const image = siteOrigin + (article?.image || (product ? assets[product.slug].local : '/images/logo.png'));
  const canonical = siteOrigin + canonicalPath;
  const noindex = !known || Boolean(privateTitles[pathname]) || order;
  return {
    title: `${name} | SPARK-DV`, description, image, canonical, noindex,
    type: article ? 'article' : 'website',
    schema: !known || noindex ? null : article ? {
      '@context': 'https://schema.org', '@type': 'Article', headline: article.title,
      description, image, mainEntityOfPage: canonical,
      author: { '@type': 'Person', name: article.author },
      publisher: { '@type': 'Organization', name: 'SPARK-DV', url: siteOrigin },
    } : product ? {
      '@context': 'https://schema.org', '@type': 'Product', name: product.name,
      description, image, brand: { '@type': 'Brand', name: 'SPARK-DV' },
    } : {
      '@context': 'https://schema.org', '@type': 'Organization', name: 'SPARK-DV',
      url: siteOrigin, logo: `${siteOrigin}/images/logo.png`, email: 'sparkdv310@gmail.com',
    },
  };
}
