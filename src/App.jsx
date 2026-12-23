import { BrandWordmark, brandText } from '@/components/ui/brand-wordmark';
import TextRoll from './components/ui/text-roll';
import { CinematicFooter } from './components/ui/motion-footer';
import { useAuth } from './components/auth-provider';
import { rememberProduct } from './lib/recent-products';
import ChatLauncher from './components/ui/chat-launcher';
import React, { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Dock, DockItem } from './components/ui/dock';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  Minus,
  Plus,
  Search,
  SlidersHorizontal,
  ShoppingBag,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  User,
  X,
} from "lucide-react";
import { products, categories, img, money } from "./data.js";

import { CommerceHome } from './CommerceHome';
import { ProductImage, productImageSrc } from './components/ui/product-image';
import { PageHero, NotFound } from './components/page-frames';
import { pageMetadata, publicRoutes } from "./seo.js";

const CheckoutPage = lazy(() => import('./CheckoutPage'));
const ScienceGallery = lazy(() => import('./ScienceGallery'));
const SciencePage = lazy(() => import('./SciencePage'));
const ContactWithGlobe = lazy(() => import('./components/ui/contact-with-globe'));
const DistributorPage = lazy(() => import('./DistributorPage'));
const UserProfile = lazy(() => import('./components/ui/user-profile'));
const OrdersPage = lazy(() => import('./components/orders-page'));
const MercuryLogin = lazy(() => import('./components/ui/mercury-login'));
const AboutPage = lazy(() => import('./AboutPage'));
const EditorialPage = lazy(() => import('./Editorial').then(module => ({ default: module.EditorialPage })));
const Catalog = lazy(() => import('./Catalog').then(module => ({ default: module.Catalog })));
const ProductFamilyDetail = lazy(() => import('./Catalog').then(module => ({ default: module.ProductFamilyDetail })));
const ProductDetail = lazy(() => import('./Catalog').then(module => ({ default: module.ProductDetail })));
const disclaimer =
  "Disclaimer: Products listed support oral hygiene and preventive care. Not intended to diagnose, treat, cure, or prevent any disease. Consult a qualified dental professional. For children, use under adult supervision. Keep out of reach of children. Do not swallow.";
const protocols = [
  "NSF Toothpaste Usage — Nanion Lite (2%) & Nanion Elite (3%), chairside + home-use",
  "White Spot Protocol — clinical management of early demineralization",
  "Orthodontic Protocol — preventive protocol for fixed appliance patients",
  "Biocem Mixing & Placement — fold-and-press technique",
  "MARC Crown Prep & Cementation — conservative pediatric crown workflow",
  "P-Obtura Bio-Activ Obturation — pediatric endodontic handling protocol",
];
const faqs = [
  [
    "Is NanoSilver Fluoride safe for children?",
    "Our products are formulated with pediatric safety in mind. Nanion Lite is designed for ages 6+ with adult supervision. Always follow recommended usage and consult your dentist.",
  ],
  [
    "Will it stain my child’s teeth?",
    "Our formulations are designed to be non-staining compared to in-office SDF treatments. Individual results may vary.",
  ],
  [
    "What if my child swallows the toothpaste?",
    "Use only a pea-sized amount. Spit out after brushing. If a small amount is accidentally swallowed, it is generally not harmful, but consult your dentist if concerned.",
  ],
  [
    "At what age can my child start using Nanion products?",
    "Nanion Lite is recommended for ages 6 and above with adult supervision. For younger children, consult your pediatric dentist for personalized guidance.",
  ],
  [
    "Can it help with sensitivity?",
    "Our formulations include ingredients that support enamel health, which may help with sensitivity. Consult your dentist for persistent sensitivity issues.",
  ],
  [
    "Is Nanion Swish safe for children?",
    "Nanion Swish can be used by children who can reliably spit (typically 6+). Always supervise and ensure the child does not swallow the rinse.",
  ],
];
const scienceSteps = [
  [
    "01",
    "Antibacterial Action",
    "NanoSilver particles (10–20nm) disrupt bacterial cell membranes through multiple mechanisms, reducing acid-producing bacteria.",
  ],
  [
    "02",
    "Biofilm Disruption",
    "Nano-sized particles penetrate the extracellular matrix of dental biofilm, disrupting its protective structure and allowing better access to the tooth surface.",
  ],
  [
    "03",
    "Remineralization Support",
    "Fluoride ions and nano-hydroxyapatite work synergistically to deposit minerals into demineralized enamel. nHA provides a calcium and phosphate reservoir.",
  ],
];

function App() {
  const navigate = useNavigate();
  const loc = useLocation();
  const { status: authStatus } = useAuth();
  const accountLabel = authStatus === 'signed-out' ? 'Sign in' : 'Account';
  const [menu, setMenu] = useState(false),
    [cartOpen, setCartOpen] = useState(false),
    [savedCart, setCart] = useState(null),
    [toast, setToast] = useState(""),
    [scrolled, setScrolled] = useState(false),
    [pastHero, setPastHero] = useState(false);
  const cart = savedCart ?? [];
  useEffect(() => {
    try {
      const items = JSON.parse(localStorage.getItem('spark-cart') || '[]');
      setCart(Array.isArray(items) ? items : []);
    } catch { setCart([]); }
  }, []);
  useEffect(() => {
    if (savedCart !== null) {
      try { localStorage.setItem('spark-cart', JSON.stringify(savedCart)); } catch { /* Storage may be disabled. */ }
    }
  }, [savedCart]);
  function completeOrder(items) {
    const quantities = new Map(items.map(item => [item.slug, item.qty]));
    setCart(current => current
      .map(item => ({ ...item, qty: item.qty - (quantities.get(item.slug) ?? 0) }))
      .filter(item => item.qty > 0));
  }
  useEffect(() => {
    if (loc.hash && loc.pathname !== '/login')
      requestAnimationFrame(() =>
        document.getElementById(loc.hash.slice(1))?.scrollIntoView(),
      );
    else window.scrollTo(0, 0);
    document
      .querySelectorAll("details[open]")
      .forEach((e) => e.removeAttribute("open"));
    setMenu(false);
  }, [loc.pathname, loc.hash]);
  useEffect(() => {
    const heroEl = loc.pathname === '/' ? document.querySelector('.scroll-product-hero-root') : null;
    let heroEnd = heroEl ? heroEl.offsetTop + heroEl.offsetHeight - 80 : 80;
    const measure = () => { heroEnd = heroEl ? heroEl.offsetTop + heroEl.offsetHeight - 80 : 80; };
    const f = () => {
      if (loc.pathname === "/") {
        const isPast = window.scrollY > heroEnd;
        setPastHero(isPast);
        setScrolled(isPast);
      } else {
        setPastHero(true);
        setScrolled(window.scrollY > 80);
      }
    };
    f();
    window.addEventListener("scroll", f, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      window.removeEventListener("scroll", f);
      window.removeEventListener('resize', measure);
    };
  }, [loc.pathname]);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("motion-ready");
    const obs = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in-view");
            obs.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    document
      .querySelectorAll(".reveal:not(.in-view)")
      .forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [loc.pathname]);
  useEffect(() => {
    if (!cartOpen && !menu) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setCartOpen(false);
        setMenu(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen, menu]);
  useEffect(() => {
    const seo = pageMetadata(loc.pathname, loc.search);
    document.title = seo.title;
    const meta = (key, value, attr = 'name') => {
      let el = document.querySelector('meta[' + attr + '="' + key + '"]');
      if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.append(el); }
      el.content = value;
    };
    meta('description', seo.description);
    meta('robots', seo.noindex ? 'noindex, follow' : 'index, follow');
    for (const [key, value] of Object.entries({title: seo.title, description: seo.description, image: seo.image, url: seo.canonical || '', type: seo.type})) meta('og:' + key, value, 'property');
    let canonical = document.querySelector('link[rel="canonical"]');
    if (seo.canonical) {
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
      canonical.href = seo.canonical;
    } else canonical?.remove();
    let schema = document.querySelector('#structured-data');
    if (seo.schema) {
      if (!schema) { schema = document.createElement('script'); schema.id = 'structured-data'; schema.type = 'application/ld+json'; document.head.append(schema); }
      schema.textContent = JSON.stringify(seo.schema);
    } else schema?.remove();
  }, [loc.pathname, loc.search]);
  useEffect(() => {
    if (!cartOpen && !menu) return;
    const previous = document.activeElement;
    const region = document.querySelector(
      cartOpen ? ".cart-drawer" : ".nav.open",
    );
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const items = () =>
      [...region.querySelectorAll("a,button,input,select,summary")].filter(
        (e) => e.getClientRects().length,
      );
    items()[0]?.focus();
    const trap = (e) => {
      if (e.key !== "Tab") return;
      const list = items();
      if (e.shiftKey && document.activeElement === list[0]) {
        e.preventDefault();
        list.at(-1)?.focus();
      } else if (!e.shiftKey && document.activeElement === list.at(-1)) {
        e.preventDefault();
        list[0]?.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener("keydown", trap);
      previous?.focus();
    };
  }, [cartOpen, menu]);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1181px)');
    const close = () => { if (media.matches) setMenu(false); };
    media.addEventListener('change', close);
    return () => media.removeEventListener('change', close);
  }, []);
  const qty = cart.reduce((s, i) => s + i.qty, 0);
  const [flyingItems, setFlyingItems] = useState([]);
  const [cartGlowing, setCartGlowing] = useState(false);
  const glowTimeoutRef = React.useRef(null);
  const cartDrawerTimeoutRef = React.useRef(null);

  const add = (p, count = 1, eventOrEl = null) => {
    if (p.coming) return;

    // 1. Calculate trajectory start coordinates
    let startX = window.innerWidth / 2;
    let startY = window.innerHeight / 2;

    if (eventOrEl && typeof eventOrEl === "object") {
      if ("clientX" in eventOrEl && typeof eventOrEl.clientX === "number" && eventOrEl.clientX > 0) {
        startX = eventOrEl.clientX;
        startY = eventOrEl.clientY;
      } else if ("currentTarget" in eventOrEl && eventOrEl.currentTarget) {
        const rect = eventOrEl.currentTarget.getBoundingClientRect();
        startX = rect.left + rect.width / 2;
        startY = rect.top + rect.height / 2;
      } else if ("target" in eventOrEl && eventOrEl.target) {
        const rect = eventOrEl.target.getBoundingClientRect();
        startX = rect.left + rect.width / 2;
        startY = rect.top + rect.height / 2;
      } else if ("getBoundingClientRect" in eventOrEl) {
        const rect = eventOrEl.getBoundingClientRect();
        startX = rect.left + rect.width / 2;
        startY = rect.top + rect.height / 2;
      }
    } else {
      const el =
        document.querySelector(`[data-product-slug="${p.slug}"]`) ||
        document.querySelector(`a[href="/products/${p.slug}"]`) ||
        document.activeElement;
      if (el && el.getBoundingClientRect) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          startX = rect.left + rect.width / 2;
          startY = rect.top + rect.height / 2;
        }
      }
    }

    // Determine target location: header cart trigger button
    const cartEl =
      document.querySelector("#header-cart-button") ||
      document.querySelector(".header-actions button.cart-trigger") ||
      document.querySelector("button.cart-trigger");

    let targetX = window.innerWidth - 65;
    let targetY = 36;
    if (cartEl) {
      const rect = cartEl.getBoundingClientRect();
      targetX = rect.left + rect.width / 2;
      targetY = rect.top + rect.height / 2;
    }

    const animId = Date.now() + Math.random();
    const imgSrc =
      p.image ||
      productImageSrc(p);

    const newItem = {
      id: animId,
      name: p.name,
      imgSrc,
      startX,
      startY,
      targetX,
      targetY,
      count,
    };

    setFlyingItems((prev) => [...prev, newItem]);

    // 2. Add to cart state immediately so state remains consistent
    setCart((prev) => {
      const found = prev.find((i) => i.slug === p.slug);
      return found
        ? prev.map((i) => (i.slug === p.slug ? { ...i, qty: i.qty + count } : i))
        : [...prev, { ...p, qty: count }];
    });
    setToast(`${p.name} added to cart`);
    setTimeout(() => setToast(""), 2600);
  };

  const handleItemArrival = (id) => {
    setFlyingItems((prev) => prev.filter((item) => item.id !== id));
    setCartGlowing(true);

    if (glowTimeoutRef.current) clearTimeout(glowTimeoutRef.current);
    glowTimeoutRef.current = setTimeout(() => {
      setCartGlowing(false);
    }, 2400);

    if (cartDrawerTimeoutRef.current) clearTimeout(cartDrawerTimeoutRef.current);
    cartDrawerTimeoutRef.current = setTimeout(() => {
      setCartOpen(true);
    }, 1300);
  };

  const update = (slug, delta) =>
    setCart((prev) =>
      prev
        .map((i) => (i.slug === slug ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  const remove = (slug) =>
    setCart((prev) => prev.filter((i) => i.slug !== slug));
  const isHeroOverlay = loc.pathname === "/" && !pastHero;
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className={`site-header ${loc.pathname === '/' ? 'home-header' : ''} ${scrolled ? "compact" : ""} ${isHeroOverlay ? "hero-header-overlay" : ""}`}>
        <div className="header-inner">
          <Link to="/" className="brand" aria-label="SPARK-DV home">
            <img src="/images/logo-80.webp" srcSet="/images/logo-80.webp 80w, /images/logo-120.webp 120w, /images/logo-160.webp 160w" sizes="(max-width: 768px) 57px, 76px" width={80} height={80} alt="SPARK-DV — Innovating the Future" />
          </Link>
          <nav
            className={menu ? "nav open" : "nav"}
            aria-label="Main navigation"
          >
            {menu && <div className="mobile-menu-content">
              <div className="mobile-menu-top"><span>Explore <BrandWordmark /></span><button type="button" aria-label="Close navigation" onClick={() => setMenu(false)}><X size={23} /></button></div>
              <div className="mobile-menu-links">{[
                ['/', 'Home'],
                ['/products', 'Products'],
                ['/about', 'About'],
                ['/science', 'Science'],
                ['/blogs', 'Blogs'],
                ['/dentists', 'For Dentists'],
                ['/parents', 'For Parents'],
                ['/contact', 'Contact'],
                ['/distributor', 'Distributor Pricing'],
                ['/profile', accountLabel],
              ].map(([to, label]) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMenu(false)}
                  aria-current={loc.pathname === to ? 'page' : undefined}
                >
                  <TextRoll center>{label}</TextRoll>
                  <ArrowUpRight size={22} />
                </Link>
              ))}</div>
              <Link className="mobile-menu-cart" to="/cart" onClick={() => setMenu(false)}><ShoppingBag size={19} />Your cart <span>{qty} items</span></Link>
              <p>Dental science. Everyday care.</p>
            </div>}
            <Dock>
              {[
                ['/products', 'Products', 84],
                ['/about', 'About', 64],
                ['/science', 'Science', 76],
                ['/blogs', 'Blogs', 68],
                ['/dentists', 'For Dentists', 104],
                ['/parents', 'For Parents', 96],
                ['/contact', 'Contact', 76],
              ].map(([to, label, width]) => (
                <DockItem key={to} baseWidth={width}>
                  <Link to={to} aria-current={loc.pathname === to ? 'page' : undefined}>
                    {label}
                  </Link>
                </DockItem>
              ))}
            </Dock>
            <div className="mobile-actions">
              <Link className="button button-dark" to="/distributor" onClick={() => setMenu(false)}>
                Request distributor pricing <ArrowUpRight size={16} />
              </Link>
              <Link className="button button-outline mt-2" to="/contact" onClick={() => setMenu(false)}>
                Clinical contact <ArrowUpRight size={16} />
              </Link>
            </div>
          </nav>
          <div className="header-actions">
            <Link
              to="/distributor"
              className="header-distributor-btn hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#073763] bg-[#f0f4f8] hover:bg-white border border-[#073763]/20 hover:border-[#073763]/40 transition-all shadow-2xs hover:shadow-xs whitespace-nowrap"
              title="Request Distributor & Wholesale Pricing"
            >
              <span>Request distributor pricing</span>
              <ArrowUpRight size={14} className="text-[#073763]" />
            </Link>
            <Link
              to="/profile"
              className="cart-trigger header-profile-link"
              aria-label={accountLabel}
              title={accountLabel}
            >
              <User size={19} />
            </Link>
            <button
              id="header-cart-button"
              className={`cart-trigger ${cartGlowing ? "cart-trigger-glowing" : ""}`}
              aria-label={`Open cart, ${qty} items`}
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={19} />
              <span>{qty}</span>
              {cartGlowing && <span className="cart-glow-burst" aria-hidden="true" />}
            </button>
            <Link className="button button-dark header-cta" to="/products">
              Shop products <ArrowUpRight size={15} />
            </Link>
            <button
              className="menu-button"
              aria-label={menu ? "Close menu" : "Open menu"}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <Suspense fallback={<p className="wrap route-loading" role="status">Loading page…</p>}>
          <RoutesView add={add} cartQty={qty} cart={cart} update={update} remove={remove} completeOrder={completeOrder} />
        </Suspense>
      </main>
      {loc.pathname === '/checkout' ? <footer className="checkout-footer"><strong><BrandWordmark /></strong><span>Questions about your order? <Link to="/contact">Contact our team</Link></span><div><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/shipping">Shipping & returns</Link></div></footer> : <CinematicFooter />}
      <ChatLauncher />
      {cartOpen && (
        <div
          className="drawer-backdrop"
          onMouseDown={(e) =>
            e.target === e.currentTarget && setCartOpen(false)
          }
        >
          <aside
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
          >
            <div className="drawer-head">
              <div>
                <p className="eyebrow">Your selection</p>
                <h2 id="cart-title">
                  Cart <span className="count-pill">{qty}</span>
                </h2>
              </div>
              <button
                className="icon-button"
                aria-label="Close cart"
                onClick={() => setCartOpen(false)}
              >
                <X />
              </button>
            </div>
            {cart.length === 0 ? (
              <div className="empty-cart">
                <ShoppingBag size={34} />
                <h3>Your cart is empty</h3>
                <p>Browse our products and add items to get started.</p>
                <Link
                  className="button button-dark"
                  to="/products"
                  onClick={() => setCartOpen(false)}
                >
                  Shop products <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.slug}>
                      <div className="cart-thumb">
                        <img src={productImageSrc(item)} alt="" />
                      </div>
                      <div className="cart-item-copy">
                        <div className="cart-line">
                          <h3>{item.name}</h3>
                          <button
                            className="remove"
                            onClick={() => remove(item.slug)}
                          >
                            Remove
                          </button>
                        </div>
                        <small>{item.variant || item.eyebrow}</small>
                        <strong>{money(item.price)}</strong>
                        <div className="quantity">
                          <button
                            aria-label={`Decrease ${item.name} quantity`}
                            onClick={() => update(item.slug, -1)}
                          >
                            <Minus size={13} />
                          </button>
                          <span>{item.qty}</span>
                          <button
                            aria-label={`Increase ${item.name} quantity`}
                            onClick={() => update(item.slug, 1)}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-bottom">
                  <div className="subtotal">
                    <span>Subtotal</span>
                    <strong>
                      {money(
                        cart.reduce((s, i) => s + (i.price || 0) * i.qty, 0),
                      )}
                    </strong>
                  </div>
                  <small>
                    Pricing, availability and delivery are confirmed by our
                    team.
                  </small>
                  <button
                    className="button button-dark checkout"
                    onClick={() => { setCartOpen(false); navigate('/checkout') }}
                  >
                    Continue to checkout <ArrowRight size={16} />
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
      {/* Dynamic Fly-to-Cart Particle Animation */}
      {flyingItems.map((item) => (
        <FlyingCartItem key={item.id} item={item} onArrival={handleItemArrival} />
      ))}
    </>
  );
}

function FlyingCartItem({ item, onArrival }) {
  const elRef = React.useRef(null);

  useEffect(() => {
    if (!elRef.current) return;
    const { startX, startY, targetX, targetY } = item;

    // Curved parabolic trajectory
    const dx = targetX - startX;
    const dy = targetY - startY;
    const dist = Math.hypot(dx, dy);
    const arcHeight = Math.max(90, Math.min(260, dist * 0.32));
    const apexY = Math.min(startY, targetY) - arcHeight;
    const midX = startX + dx * 0.45;

    const keyframes = [
      {
        transform: `translate3d(${startX - 36}px, ${startY - 36}px, 0) scale(0.5) rotate(-6deg)`,
        opacity: 0.3,
        filter: "drop-shadow(0 4px 10px rgba(14, 165, 233, 0.3))",
      },
      {
        transform: `translate3d(${startX + dx * 0.18 - 36}px, ${apexY - 36}px, 0) scale(1.22) rotate(10deg)`,
        opacity: 1,
        filter: "drop-shadow(0 16px 32px rgba(7, 55, 99, 0.4)) drop-shadow(0 0 20px rgba(14, 165, 233, 0.6))",
        offset: 0.28,
      },
      {
        transform: `translate3d(${midX - 36}px, ${apexY + (targetY - apexY) * 0.25 - 36}px, 0) scale(1.05) rotate(-4deg)`,
        opacity: 1,
        filter: "drop-shadow(0 14px 26px rgba(7, 55, 99, 0.35)) drop-shadow(0 0 16px rgba(14, 165, 233, 0.5))",
        offset: 0.58,
      },
      {
        transform: `translate3d(${targetX - 22}px, ${targetY - 22}px, 0) scale(0.42) rotate(8deg)`,
        opacity: 0.95,
        filter: "drop-shadow(0 0 18px rgba(14, 165, 233, 0.8))",
        offset: 0.88,
      },
      {
        transform: `translate3d(${targetX - 14}px, ${targetY - 14}px, 0) scale(0.12) rotate(0deg)`,
        opacity: 0,
        filter: "drop-shadow(0 0 28px rgba(14, 165, 233, 1))",
      },
    ];

    const animation = elRef.current.animate(keyframes, {
      duration: 640,
      easing: "cubic-bezier(0.2, 0.85, 0.3, 1)",
      fill: "forwards",
    });

    animation.onfinish = () => {
      onArrival(item.id);
    };

    return () => {
      try {
        animation.cancel();
      } catch { }
    };
  }, [item, onArrival]);

  return (
    <div
      ref={elRef}
      className="flying-cart-pill"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "72px",
        height: "72px",
        borderRadius: "22px",
        background: "radial-gradient(circle at 35% 35%, #ffffff 45%, #f0f9ff 100%)",
        border: "1.5px solid rgba(14, 165, 233, 0.6)",
        boxShadow: "0 18px 40px -4px rgba(7, 55, 99, 0.35), 0 0 22px rgba(14, 165, 233, 0.5)",
        zIndex: 99999,
        pointerEvents: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "8px",
        willChange: "transform, opacity, filter",
      }}
    >
      <img
        src={item.imgSrc}
        alt=""
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          filter: "drop-shadow(0 4px 8px rgba(7, 55, 99, 0.18))",
        }}
      />
      <span
        style={{
          position: "absolute",
          top: "-6px",
          right: "-6px",
          minWidth: "24px",
          height: "24px",
          padding: "0 6px",
          borderRadius: "12px",
          background: "linear-gradient(135deg, #0284c7, #073763)",
          color: "#ffffff",
          fontSize: "11px",
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 2px 10px rgba(2, 132, 199, 0.7)",
          border: "1.5px solid #ffffff",
        }}
      >
        +{item.count || 1}
      </span>
    </div>
  );
}
function RoutesView({ add, cartQty, cart, update, remove, completeOrder }) {
  const location = useLocation();
  const { status, user } = useAuth();
  const path = location.pathname;
  const detail = /^\/products\/([^/]+)$/.exec(path)?.[1] || null;
  const userId = user?.id;
  useEffect(() => {
    if (userId && detail && products.some(product => product.slug === detail)) rememberProduct(userId, detail);
  }, [detail, userId]);
  if (path === "/") return <CommerceHome add={add} />;
  if (path === "/products") return <Catalog key={location.search} add={add} />;
  if (detail) {
    if (detail === "nanion-pro" || detail === "spark-files")
      return <ProductFamilyDetail familySlug={detail} add={add} />;
    return <ProductDetail slug={detail} add={add} />;
  }
  if (path === "/science") return <SciencePage />;
  if (path === "/blogs" || (path.startsWith("/blogs/") && publicRoutes.includes(path))) return <ScienceGallery />;
  if (path === "/dentists") return <EditorialPage path="/dentists" />;
  if (path === "/parents") return <EditorialPage path="/parents" />;
  if (path === "/school-program")
    return <EditorialPage path="/school-program" />;
  if (path === "/about") return <AboutPage />;
  if (path === "/contact") return <Contact />;
  if (path === "/distributor" || path === "/distributor-pricing" || path === "/distributors")
    return <DistributorPage />;
  if (path === "/checkout") return <CheckoutPage cart={cart} update={update} remove={remove} completeOrder={completeOrder} />;
  const ordersRoute = /^\/(manage\/)?orders(?:\/([a-f0-9-]{36}))?$/.exec(path);
  if (ordersRoute) {
    const staff = Boolean(ordersRoute[1]);
    if (status === 'loading') return <p className="wrap py-20" role="status">Checking your account…</p>;
    if (status === 'unavailable') return <p className="wrap py-20" role="alert">The account service is unavailable. Refresh this page to try again.</p>;
    if (!user) return <Navigate to="/login" replace state={{ from: path }} />;
    if (staff && !user.order_staff) return <NotFound />;
    return <OrdersPage key={`${user.id}:${path}`} id={ordersRoute[2]} staff={staff} userId={user.id} />;
  }
  if (path === "/account" || path === "/profile") {
    if (status === 'loading') return <p className="mx-auto max-w-5xl px-5 py-20" role="status">Checking your session…</p>;
    if (user) return <UserProfile key={user.id} user={user} cartQty={cartQty} />;
    return <Navigate to="/login" replace state={{ from: path }} />;
  }
  if (path === "/login") return <MercuryLogin key={location.search} />;
  if (["/privacy", "/terms", "/shipping"].includes(path))
    return <Policy path={path} />;
  if (path === "/cart") return <CartPage cart={cart} update={update} remove={remove} />;
  return <NotFound />;
}
function Contact() {
  const { search } = useLocation();
  return <ContactWithGlobe key={search} search={search} />;
}

function EnquiryForm({ defaultType, defaultProduct = 'General enquiry' }) {
  const [done, setDone] = useState(false),
    [error, setError] = useState("");
  const [type, setType] = useState(
    defaultType ||
    new URLSearchParams(location.search).get("type") ||
    "Clinical enquiry",
  );
  useEffect(() => {
    if (defaultType) setType(defaultType);
  }, [defaultType]);
  return (
    <form
      className="enquiry-form"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        try {
          const data = new FormData(e.currentTarget);
          const body = [...data].map(([k, v]) => k + ": " + v).join("\n");
          window.location.href =
            "mailto:sparkdv310@gmail.com?subject=" +
            encodeURIComponent(type) +
            "&body=" +
            encodeURIComponent(body);
          setDone(true);
        } catch {
          setError(
            "Unable to open your email app. Please email sparkdv310@gmail.com directly.",
          );
        }
      }}
    >
      <h3>Let’s start a conversation.</h3>
      <p>Complete your details to prepare an email to our team.</p>
      <label>
        Enquiry type
        <select
          name="Enquiry"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          {[
            "Distributor enquiry",
            "Clinical enquiry",
            "Sample request",
            "Professional pricing",
            "Demo request",
            "School program",
            "General contact",
          ].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <div className="form-row">
        <label>
          Name *<input name="Name" required autoComplete="name" />
        </label>
        <label>
          Company / clinic
          <input name="Organization" autoComplete="organization" />
        </label>
      </div>
      <div className="form-row">
        <label>
          Email *
          <input name="Email" required type="email" autoComplete="email" />
        </label>
        <label>
          Phone
          <input name="Phone" type="tel" autoComplete="tel" />
        </label>
      </div>
      <label>
        City, State *
        <input name="Location" required autoComplete="address-level2" />
      </label>
      <label>
        Product
        <select name="Product" defaultValue={defaultProduct}>
          <option>General enquiry</option>
          {products.map((p) => (
            <option key={p.slug}>{p.name}</option>
          ))}
        </select>
      </label>
      <label>
        Message *<textarea name="Message" rows="4" required />
      </label>
      <label className="consent">
        <input name="Contact consent" type="checkbox" required value="Yes" />I
        agree to be contacted about this enquiry.
      </label>
      <button className="button button-dark" type="submit">
        Prepare email <ArrowUpRight size={17} />
      </button>
      <small>
        Your email app opens for you to review and send. No enquiry is submitted
        by this website.
      </small>
      {done && (
        <p role="status">
          Your email draft is ready to open. Send it from your email app. If it
          did not open, contact{" "}
          <a href="mailto:sparkdv310@gmail.com">sparkdv310@gmail.com</a>.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

function Policy({ path }) {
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
function orderEnquiryHref(cart) {
  const lines = cart.map(item => `${item.name} × ${item.qty}`);
  const body = ["Hello SPARK-DV team,", "Please confirm current pricing and availability for:", ...lines, "", "Please share shipping and order details."];
  return 'mailto:sparkdv310@gmail.com?subject=' + encodeURIComponent('SPARK-DV product enquiry') + '&body=' + encodeURIComponent(body.join('\n'));
}
function CartPage({ cart, update, remove }) {
  const subtotal = cart.reduce((sum, item) => sum + (item.price || 0) * item.qty, 0);
  return <section className="order-page wrap"><p className="shop-hero-context"><BrandWordmark /> / YOUR SELECTION</p><h1>Your cart.</h1>{cart.length ? <><div className="order-items">{cart.map(item => <article key={item.slug}><Link to={`/products/${item.slug}`}><ProductImage product={item} /></Link><div><h2>{item.name}</h2><p>{money(item.price)}</p><div className="quantity"><button onClick={() => update(item.slug, -1)} aria-label={`Decrease ${item.name} quantity`}><Minus size={16} /></button><span aria-live="polite">{item.qty}</span><button onClick={() => update(item.slug, 1)} aria-label={`Increase ${item.name} quantity`}><Plus size={16} /></button><button onClick={() => remove(item.slug)} aria-label={`Remove ${item.name}`}><X size={16} /></button></div></div></article>)}</div><div className="cart-summary"><h2>Subtotal <strong>{money(subtotal)}</strong></h2><p>This is an enquiry selection. The team will confirm current pricing, availability, shipping and order details.</p><Link className="button button-dark" to="/checkout">Continue to checkout <ArrowUpRight size={17} /></Link></div></> : <div className="cart-empty"><p>Your selection is empty.</p><Link className="button button-dark" to="/products">Shop products <ArrowRight size={17} /></Link></div>}</section>;
}
export default App;
