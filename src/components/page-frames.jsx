import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { BrandWordmark, brandText } from './ui/brand-wordmark';

export function PageHero({ eyebrow, title, copy, actions, side }) {
  return (
    <section className="page-hero wrap">
      <div className="page-hero-copy">
        <p className="eyebrow">
          <span className="eyebrow-mark" />
          {eyebrow}
        </p>
        <h1>{brandText(title)}</h1>
        {copy && <p className="hero-lede">{brandText(copy)}</p>}
        {actions && <div className="hero-actions">{actions}</div>}
      </div>
      {side && <div className="page-hero-side">{side}</div>}
      <div className="page-hero-foot">
        <span><BrandWordmark /> / INDIA</span>
        <span>CLINICALLY ORIENTED CARE</span>
        <ArrowDown size={15} />
      </div>
    </section>
  );
}

export function NotFound() {
  return (
    <div className="section wrap not-found">
      <p className="eyebrow">404 / NOT FOUND</p>
      <h1>
        This page is
        <br />
        <em>out of reach.</em>
      </h1>
      <Link className="button button-dark" to="/">
        Return home <ArrowRight size={16} />
      </Link>
    </div>
  );
}
