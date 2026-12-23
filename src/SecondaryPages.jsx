import './subpages.css';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Minus, Plus, X } from 'lucide-react';
import { BrandWordmark, brandText } from '@/components/ui/brand-wordmark';
import { ProductImage } from '@/components/ui/product-image';
import { PageHero, NotFound } from '@/components/page-frames';
import { money } from './data.js';

export { NotFound };

export function Policy({ path }) {
  const data = {
    "/privacy": [
      "Privacy Policy",
      "Contact our team for current privacy information.",
    ],
    "/terms": [
      "Terms of Service",
      "Terms of Service for the SPARK-DV website.",
    ],
    "/shipping": ["Shipping & Returns", "Shipping and returns information."],
  }[path],
    isUnavailable = true;
  return (
    <>
      <PageHero
        eyebrow="INFORMATION"
        title={
          <>
            {data[0].split(" ")[0]}
            <br />
            <em>{data[0].split(" ").slice(1).join(" ")}</em>
          </>
        }
        copy={data[1]}
      />
      <section className="section wrap policy-body">
        <p className="policy-alert">
          {brandText(isUnavailable
            ? "This policy is not currently available online. Please contact SPARK-DV for current information before placing an order or sharing personal information."
            : "Full current source text was not accessible during inspection. Approved policy copy is needed before publication.")}
        </p>
        <h2>{data[0]}</h2>
        <p>For current information, contact <BrandWordmark /> directly.</p>
        <p>
          <a className="text-link" href="mailto:sparkdv310@gmail.com">
            Contact <BrandWordmark /> <ArrowUpRight size={15} />
          </a>
        </p>
      </section>
    </>
  );
}

export function CartPage({ cart, update, remove }) {
  const subtotal = cart.reduce((sum, item) => sum + (item.price || 0) * item.qty, 0);
  return (
    <section className="order-page wrap">
      <p className="shop-hero-context"><BrandWordmark /> / YOUR SELECTION</p>
      <h1>Your cart.</h1>
      {cart.length ? (
        <>
          <div className="order-items">
            {cart.map(item => (
              <article key={item.slug}>
                <Link to={`/products/${item.slug}`}><ProductImage product={item} /></Link>
                <div>
                  <h2>{item.name}</h2>
                  <p>{money(item.price)}</p>
                  <div className="quantity">
                    <button onClick={() => update(item.slug, -1)} aria-label={`Decrease ${item.name} quantity`}><Minus size={16} /></button>
                    <span aria-live="polite">{item.qty}</span>
                    <button onClick={() => update(item.slug, 1)} aria-label={`Increase ${item.name} quantity`}><Plus size={16} /></button>
                    <button onClick={() => remove(item.slug)} aria-label={`Remove ${item.name}`}><X size={16} /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="cart-summary">
            <h2>Subtotal <strong>{money(subtotal)}</strong></h2>
            <p>This is an enquiry selection. The team will confirm current pricing, availability, shipping and order details.</p>
            <Link className="button button-dark" to="/checkout">Continue to checkout <ArrowUpRight size={17} /></Link>
          </div>
        </>
      ) : (
        <div className="cart-empty">
          <p>Your selection is empty.</p>
          <Link className="button button-dark" to="/products">Shop products <ArrowRight size={17} /></Link>
        </div>
      )}
    </section>
  );
}
