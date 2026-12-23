"use client";

/** SPARK-DV adaptation of the supplied CinematicFooter.
 * Uses lightweight IntersectionObserver + passive scroll parallax and pointer
 * magnetic offset so the footer adds zero animation runtime to the initial bundle.
 */
import { BrandWordmark } from '@/components/ui/brand-wordmark';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUp, ArrowUpRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function MagneticLink({ href, children, primary = false }: { href: string; children: ReactNode; primary?: boolean }) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      style={{ transition: reduced ? undefined : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      onPointerMove={e => {
        if (reduced || e.pointerType !== 'mouse' || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.12;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.12;
        ref.current.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = 'translate3d(0, 0, 0)';
      }}
    >
      <Link to={href} className={cx('footer-glass-pill', primary && 'footer-primary-pill')}>
        {children}
        <ArrowUpRight size={18} />
      </Link>
    </div>
  );
}

const marquee = ['Pediatric & preventive dentistry', 'Science-led formulations', 'Made in India', 'Clinical resources'];

export function CinematicFooter() {
  const wrapper = useRef<HTMLDivElement>(null);
  const bgText = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = wrapper.current;
    const textEl = bgText.current;
    if (!el || !textEl || reduced) {
      if (textEl) textEl.style.transform = 'translate3d(0, 0, 0)';
      return;
    }
    let active = false;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      if (total <= 0) return;
      const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / total));
      const y = 60 - progress * 100;
      textEl.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (active && !raf) raf = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(entries => {
      active = entries.some(entry => entry.isIntersecting);
      if (active) update();
    });
    observer.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <footer className="cinematic-footer-wrapper">
      <div ref={wrapper} className="footer-curtain">
        <div className="footer-cinema">
          <div className="footer-bg-grid" aria-hidden="true" />
          <div ref={bgText} className="footer-giant-bg-text" aria-hidden="true"><BrandWordmark /></div>
          <div className="footer-marquee-frame">
            <div className={cx('footer-marquee-track', (paused || reduced) && 'paused')} aria-hidden="true">
              {[0, 1].map(n => <div key={n}>{marquee.map(t => <span key={t}>{t}<i /></span>)}</div>)}
            </div>
            <span className="sr-only">{marquee.join('. ')}</span>
            <button aria-label={paused ? 'Play footer animation' : 'Pause footer animation'} aria-pressed={paused} onClick={() => setPaused(!paused)}>
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
          </div>
          <div className="footer-cinema-content">
            <img src="/images/logo-80.webp" srcSet="/images/logo-80.webp 80w, /images/logo-120.webp 120w, /images/logo-160.webp 160w" sizes="(max-width: 768px) 57px, 76px" alt="SPARK-DV" width="80" height="80" loading="lazy" style={{ borderRadius: '50%' }} />
            <h2>Let’s move<br />care forward.</h2>
            <p>Better questions. Thoughtful formulations.<br />A shared commitment to growing smiles.</p>
            <div className="footer-primary-links">
              <MagneticLink href="/distributor" primary>Request distributor pricing</MagneticLink>
              <MagneticLink href="/contact?type=Demo%20request">Book a clinical demo</MagneticLink>
            </div>
            <div className="footer-secondary-links">
              <Link to="/products">Explore products</Link>
              <Link to="/science">Science</Link>
              <Link to="/blogs">Blogs</Link>
              <Link to="/dentists">For dentists</Link>
              <Link to="/parents">For parents</Link>
            </div>
          </div>
          <div className="footer-legal">
            <span>© {new Date().getFullYear()} <BrandWordmark />. All rights reserved.</span>
            <nav aria-label="Legal">
              <Link to="/privacy">Privacy policy</Link>
              <Link to="/terms">Terms of service</Link>
              <Link to="/shipping">Shipping &amp; returns</Link>
            </nav>
            <button
              aria-label="Back to top"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
                document.querySelector<HTMLElement>('.brand')?.focus({ preventScroll: true });
              }}
            >
              <ArrowUp size={20} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
