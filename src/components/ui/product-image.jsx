import React from 'react';
import images from '../../product-images.json';
import assets from '../../product-assets.json';

export function productImageSrc(product) {
  return product?.img
    ? (product.img.startsWith("/") ? product.img : `/images/${product.img}`)
    : product?.image || `/images/${product?.slug || "nanion-elite-pro"}.svg`;
}

export function ProductImage({ product, hero = false, className = "" }) {
  const optimized = images[product?.slug];
  const dimensions = optimized || assets[product?.slug];
  const slug = product?.slug || "nanion-elite-pro";
  return (
    <img
      src={optimized?.src || productImageSrc(product)}
      srcSet={optimized?.srcSet}
      sizes="(max-width: 767px) 80vw, 540px"
      width={dimensions?.width}
      height={dimensions?.height}
      decoding="async"
      className={className}
      loading={hero ? "eager" : "lazy"}
      fetchPriority={hero ? 'high' : 'auto'}
      alt={`${product?.name || "SPARK-DV Product"} — original SPARK-DV product image`}
      onError={(e) => {
        if (!e.currentTarget.src.endsWith(".svg")) {
          e.currentTarget.removeAttribute('srcset');
          e.currentTarget.removeAttribute('sizes');
          e.currentTarget.src = `/images/${slug}.svg`;
        }
      }}
    />
  );
}
