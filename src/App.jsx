import { BrandWordmark, brandText } from '@/components/ui/brand-wordmark';
import TextRoll from './components/ui/text-roll';
import { CinematicFooter } from './components/ui/motion-footer';
import { useAuth } from './components/auth-provider';
import ChatLauncher from './components/ui/chat-launcher';
import React, { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Dock, DockItem } from './components/ui/dock';
import {
  ArrowRight,
  ArrowUpRight,
  Menu,
  ShoppingBag,
  User,
  X,
} from "lucide-react";

import { CommerceHome } from './CommerceHome';

const CartDrawer = lazy(() => import('./components/cart-drawer').then(m => ({ default: m.CartDrawer })));
const CartToast = lazy(() => import('./components/cart-drawer').then(m => ({ default: m.CartToast })));
const FlyingCartItem = lazy(() => import('./components/cart-drawer').then(m => ({ default: m.FlyingCartItem })));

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
const Policy = lazy(() => import('./SecondaryPages').then(module => ({ default: module.Policy })));
const CartPage = lazy(() => import('./SecondaryPages').then(module => ({ default: module.CartPage })));
const NotFound = lazy(() => import('./SecondaryPages').then(module => ({ default: module.NotFound })));

function App() {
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
  const hasNavigatedRef = React.useRef(false);
  useEffect(() => {
    if (!hasNavigatedRef.current && loc.pathname === '/') {
      hasNavigatedRef.current = true;
      return;
    }
    hasNavigatedRef.current = true;
    let cancelled = false;
    import('./seo.js').then(({ pageMetadata }) => {
      if (cancelled) return;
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
    });
    return () => { cancelled = true; };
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
    const newItem = {
      id: animId,
      name: p.name,
      imgSrc: p.image,
      product: p,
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
        <Suspense fallback={null}>
          <CartDrawer
            cart={cart}
            qty={qty}
            setCartOpen={setCartOpen}
            update={update}
            remove={remove}
          />
        </Suspense>
      )}
      {toast && (
        <Suspense fallback={null}>
          <CartToast toast={toast} />
        </Suspense>
      )}
      {flyingItems.length > 0 && (
        <Suspense fallback={null}>
          {flyingItems.map((item) => (
            <FlyingCartItem key={item.id} item={item} onArrival={handleItemArrival} />
          ))}
        </Suspense>
      )}
    </>
  );
}

function RoutesView({ add, cartQty, cart, update, remove, completeOrder }) {
  const location = useLocation();
  const { status, user } = useAuth();
  const path = location.pathname;
  const detail = /^\/products\/([^/]+)$/.exec(path)?.[1] || null;
  if (path === "/") return <CommerceHome add={add} />;
  if (path === "/products") return <Catalog key={location.search} add={add} />;
  if (detail) {
    if (detail === "nanion-pro" || detail === "spark-files")
      return <ProductFamilyDetail familySlug={detail} add={add} />;
    return <ProductDetail slug={detail} add={add} />;
  }
  if (path === "/science") return <SciencePage />;
  if (path === "/blogs" || path.startsWith("/blogs/")) return <ScienceGallery />;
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

export default App;
