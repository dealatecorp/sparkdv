import type { ImgHTMLAttributes } from 'react';
import images from '../../responsive-images.json';
import productImages from '../../product-images.json';

const variants = images as Record<string, { src: string; srcSet: string; width: number; height: number }>;
const products = productImages as typeof variants;

export function ResponsiveImage({ src, sizes = '(max-width: 767px) 100vw, 800px', loading = 'lazy', ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const productSlug = src?.match(/^\/images\/([^/.]+)\.svg$/)?.[1];
  const image = src ? variants[src] || (productSlug ? products[productSlug] : undefined) : undefined;
  return <img {...props} src={image?.src || src} srcSet={image?.srcSet} sizes={image ? sizes : undefined}
    width={image?.width || props.width} height={image?.height || props.height} loading={loading} decoding="async" />;
}
