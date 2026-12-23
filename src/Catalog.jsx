import './subpages.css';
import './route-utilities.css';
import React, { lazy, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, ChevronRight, Plus, Search, SlidersHorizontal, ShoppingBag, ShieldCheck, Stethoscope, X } from 'lucide-react';
import { products, categories, money } from './data.js';
import { useAuth } from './components/auth-provider';
import { rememberProduct } from './lib/recent-products';
import { BrandWordmark, brandText } from './components/ui/brand-wordmark';
import { ProductImage } from './components/ui/product-image';
import { PageHero, NotFound } from './components/page-frames';
import sourceContent from './page-metadata.json';
import './catalog.css';
const SourceArticle = lazy(() => import('./Editorial').then(module => ({ default: module.SourceArticle })));
function SectionHead({ number, label, title, copy, link, linkText }) {
  return (
    <div className="section-head reveal">
      <div className="section-marker">
        <span>{number}</span>
        <i />
      </div>
      <div className="section-head-body">
        <p className="eyebrow">{label}</p>
        <h2>{brandText(title)}</h2>
        {copy && <p className="section-copy">{brandText(copy)}</p>}
      </div>
      {link && (
        <Link className="text-link section-head-link" to={link}>
          {linkText} <ArrowUpRight size={16} />
        </Link>
      )}
    </div>
  );
}
function ProductCard({ product: p, add, compact = false, priority = false }) {
  return (
    <article className={`product-card reveal ${compact ? "compact-card" : ""}`} data-product-slug={p.slug}>
      <Link to={`/products/${p.slug}`} className="product-photo">
        <ProductImage product={p} hero={priority} />
        {p.coming && <span className="status-label">Coming soon</span>}
        {p.professional && <span className="pro-label">Professional</span>}
        <span className="photo-arrow">
          <ArrowUpRight size={17} />
        </span>
      </Link>
      <div className="product-info">
        <p className="catalog-product-category">{p.category}</p>
        <p className="eyebrow">{p.eyebrow}</p>
        <Link className="product-title" to={`/products/${p.slug}`}>
          {p.name}
        </Link>
        <p className="product-desc">{p.desc}</p>
        <div className="tag-row">
          {p.tags.slice(0, 3).map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="product-buy">
          <strong>{money(p.price)}</strong>
          {p.compare && <del>{money(p.compare)}</del>}
          {p.coming ? (
            <span className="coming-label">Launching soon</span>
          ) : p.price ? (
            <button
              type="button"
              aria-label={`Add ${p.name} to cart`}
              onClick={(e) => add(p, 1, e)}
            >
              <Plus size={15} /> Add
            </button>
          ) : (
            <Link to={`/contact?product=${encodeURIComponent(p.name)}`}>
              Enquire <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
export function Catalog({ add }) {
  const params = new URLSearchParams(useLocation().search);
  const [selectedCategories, setSelectedCategories] = useState(() => categories.includes(params.get("category")) && params.get("category") !== "All products" ? [params.get("category")] : []);
  const [query, setQuery] = useState("");
  const [prof, setProf] = useState(false);
  const [statusFilters, setStatusFilters] = useState([]);
  const [sort, setSort] = useState("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [openFilterGroups, setOpenFilterGroups] = useState({ category: true, price: true, shopping: true, use: true });
  const pricedProducts = products.filter(p => p.price != null && !p.coming);
  const minCatalogPrice = Math.min(...pricedProducts.map(p => p.price));
  const maxCatalogPrice = Math.max(...pricedProducts.map(p => p.price));
  const [priceMin, setPriceMin] = useState(minCatalogPrice);
  const [priceMax, setPriceMax] = useState(maxCatalogPrice);
  const filtered = useMemo(() => {
    const list = products.filter(p => {
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(p.category);
      const matchesSearch = `${p.name} ${p.category} ${p.desc} ${(p.tags ?? []).join(" ")}`.toLowerCase().includes(query.trim().toLowerCase());
      const matchesStatus = statusFilters.length === 0 || statusFilters.some(status => status === "priced" ? p.price != null && !p.coming : status === "enquiry" ? p.price == null && !p.coming : p.coming);
      const priceFilterActive = priceMin > minCatalogPrice || priceMax < maxCatalogPrice;
      const matchesPrice = !priceFilterActive || (p.price != null && p.price >= priceMin && p.price <= priceMax);
      return matchesCategory && matchesSearch && (!prof || p.professional) && matchesStatus && matchesPrice;
    });
    if (sort === "price-low") list.sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
    if (sort === "price-high") list.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [selectedCategories, query, prof, statusFilters, priceMin, priceMax, minCatalogPrice, maxCatalogPrice, sort]);
  const priceFilterActive = priceMin > minCatalogPrice || priceMax < maxCatalogPrice;
  const activeFilterCount = selectedCategories.length + statusFilters.length + Number(prof) + Number(priceFilterActive);
  const toggleCategory = category => setSelectedCategories(current => current.includes(category) ? current.filter(item => item !== category) : [...current, category]);
  const toggleStatus = status => setStatusFilters(current => current.includes(status) ? current.filter(item => item !== status) : [...current, status]);
  const toggleFilterGroup = group => setOpenFilterGroups(current => ({ ...current, [group]: !current[group] }));
  const clearFilters = () => { setSelectedCategories([]); setProf(false); setStatusFilters([]); setPriceMin(minCatalogPrice); setPriceMax(maxCatalogPrice); setQuery(""); setSort("featured") };
  return <>
    <section className="catalog-heading wrap"><div><h1>Shop products</h1><p>Find products for pediatric and preventive dental care.</p></div><Link className="button button-dark" to="/contact?type=Professional%20pricing">Professional pricing <ArrowUpRight size={16} /></Link></section>
    <section className="catalog-section wrap" aria-label="Product catalogue">
      <div className="catalog-layout">
        <aside className="catalog-sidebar" data-open={mobileFiltersOpen} aria-label="Product filters">
          <button className="catalog-mobile-filter-toggle" type="button" aria-expanded={mobileFiltersOpen} onClick={() => setMobileFiltersOpen(open => !open)}><SlidersHorizontal size={17} /><span>Filters</span>{activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}<ChevronDown size={16} /></button>
          <div className="catalog-filter-content">
            <div className="catalog-filter-heading"><h2>Filters</h2><button className="clear-filter" onClick={clearFilters} disabled={activeFilterCount === 0 && !query}>Clear all</button></div>
            <section className="catalog-filter-group">
              <button className="catalog-filter-toggle" type="button" aria-expanded={openFilterGroups.category} onClick={() => toggleFilterGroup("category")}>Category <ChevronDown size={15} /></button>
              {openFilterGroups.category && <div className="catalog-filter-options">
                {categories.slice(1).map(category => <label key={category}><input type="checkbox" checked={selectedCategories.includes(category)} onChange={() => toggleCategory(category)} /><span>{category}</span><small>{products.filter(p => p.category === category).length}</small></label>)}
              </div>}
            </section>
            <section className="catalog-filter-group">
              <button className="catalog-filter-toggle" type="button" aria-expanded={openFilterGroups.price} onClick={() => toggleFilterGroup("price")}>Price <ChevronDown size={15} /></button>
              {openFilterGroups.price && <div className="catalog-price-range">
                <label><span>₹</span><input type="number" min={minCatalogPrice} max={priceMax} value={priceMin} aria-label="Minimum price in rupees" onChange={e => setPriceMin(Math.min(Number(e.target.value) || minCatalogPrice, priceMax))} /></label>
                <span aria-hidden="true">to</span>
                <label><span>₹</span><input type="number" min={priceMin} max={maxCatalogPrice} value={priceMax} aria-label="Maximum price in rupees" onChange={e => setPriceMax(Math.max(Number(e.target.value) || maxCatalogPrice, priceMin))} /></label>
                <small>{priceFilterActive ? "Showing within selected range" : "All listed prices"}</small>
              </div>}
            </section>
            <section className="catalog-filter-group">
              <button className="catalog-filter-toggle" type="button" aria-expanded={openFilterGroups.shopping} onClick={() => toggleFilterGroup("shopping")}>Shopping options <ChevronDown size={15} /></button>
              {openFilterGroups.shopping && <div className="catalog-filter-options">
                <label><input type="checkbox" checked={statusFilters.includes("priced")} onChange={() => toggleStatus("priced")} /><span>Priced products</span></label>
                <label><input type="checkbox" checked={statusFilters.includes("enquiry")} onChange={() => toggleStatus("enquiry")} /><span>Price on request</span></label>
                <label><input type="checkbox" checked={statusFilters.includes("coming")} onChange={() => toggleStatus("coming")} /><span>Coming soon</span></label>
              </div>}
            </section>
            <section className="catalog-filter-group">
              <button className="catalog-filter-toggle" type="button" aria-expanded={openFilterGroups.use} onClick={() => toggleFilterGroup("use")}>Use <ChevronDown size={15} /></button>
              {openFilterGroups.use && <div className="catalog-filter-options">
                <label><input type="checkbox" checked={prof} onChange={e => setProf(e.target.checked)} /><span>Professional use</span></label>
              </div>}
            </section>
            <Link className="catalog-professional-link" to="/contact?type=Professional%20pricing">Need professional pricing? <ArrowUpRight size={14} /></Link>
          </div>
        </aside>
        <div className="catalog-results">
          <div className="catalog-toolbar">
            <div className="search-field"><Search size={18} /><input aria-label="Search products" placeholder="Search products and categories" value={query} onChange={e => setQuery(e.target.value)} />{query && <button aria-label="Clear search" onClick={() => setQuery("")}><X size={15} /></button>}</div>
            <label className="sort-label">Sort by <select value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="name">Name</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
          </div>
          <div className="catalog-meta-row" aria-live="polite" aria-atomic="true"><span><strong>{filtered.length}</strong> products</span><span className="catalog-result-note">Original <BrandWordmark /> product photography</span></div>
          {(selectedCategories.length > 0 || statusFilters.length > 0 || prof || priceFilterActive) && <div className="catalog-active-filters" aria-label="Active filters">
            {selectedCategories.map(category => <button key={category} onClick={() => toggleCategory(category)}>{category}<X size={13} /></button>)}
            {statusFilters.map(status => <button key={status} onClick={() => toggleStatus(status)}>{status === "priced" ? "Priced products" : status === "enquiry" ? "Price on request" : "Coming soon"}<X size={13} /></button>)}
            {prof && <button onClick={() => setProf(false)}>Professional use<X size={13} /></button>}
            {priceFilterActive && <button onClick={() => { setPriceMin(minCatalogPrice); setPriceMax(maxCatalogPrice) }}>₹{priceMin.toLocaleString("en-IN")} – ₹{priceMax.toLocaleString("en-IN")}<X size={13} /></button>}
            <button className="clear-filter" onClick={clearFilters}>Clear all</button>
          </div>}
          {filtered.length ? <div className="product-grid commerce-product-grid">{filtered.map((p, index) => <ProductCard key={p.slug} product={p} add={add} priority={index < 2} />)}</div> : <div className="no-results"><Search size={28} /><h2>No products found</h2><p>Try a different name or remove a filter.</p><button className="button button-outline" onClick={clearFilters}>Clear all filters</button></div>}
        </div>
      </div>
    </section>
    <section className="need-help"><div className="wrap need-help-inner"><div><h2>Need help choosing?</h2><p>Ask our team about products, professional pricing or availability.</p></div><Link className="button button-dark" to="/contact">Talk to our team <ArrowUpRight size={16} /></Link></div></section>
  </>;
}
export function ProductFamilyDetail({ familySlug, add }) {
  const variants = products.filter((p) => p.familySlug === familySlug),
    files = familySlug === "spark-files",
    copy = files
      ? "Black Gold (TiN) and Black Oxide (TiO₂) surface-engineered NiTi rotary files, bio-engineered for delicate primary-tooth anatomy. Includes non-cutting tips, pediatric lengths, and S-shape or triangular options."
      : "Four-action dual-matrix caries prevention. NSF antibacterial action, biofilm disruption, sustained fluoride release, and 5% nano-hydroxyapatite for biomimetic repair and dentinal tubule occlusion.";
  return (
    <>
      <PageHero
        eyebrow={
          files ? brandText("SPARK DV Files") : "NSF + 5% nHA DUAL-MATRIX"
        }
        title={
          <>
            {files ? "Pediatric and permanent" : "Four-action"}
            <br />
            <em>{files ? "file systems." : "Nanion Pro."}</em>
          </>
        }
        copy={copy}
        actions={
          <>
            <a className="button button-dark" href="#variants">
              Compare variants <ArrowDown size={15} />
            </a>
            <Link className="text-link" to="/contact">
              Ask a specialist <ArrowUpRight size={15} />
            </Link>
          </>
        }
      />
      <section className="wrap product-source">
        <details className="product-information-disclosure">
          <summary>Full product information and clinical details</summary>
          <SourceArticle path={`/products/${familySlug}`} embedded />
        </details>
      </section>
      <section className="section wrap">
        <SectionHead
          number="01"
          label={files ? "FILE SYSTEM" : "DUAL-MATRIX TECHNOLOGY"}
          title={
            files ? (
              <>
                Engineered for
                <br />
                <em>delicate anatomy.</em>
              </>
            ) : (
              <>
                Four mechanisms,
                <br />
                <em>one matrix.</em>
              </>
            )
          }
          copy={
            files
              ? "Black Gold (TiN) and Black Oxide (TiO₂) surface-engineered NiTi rotary files for primary and permanent teeth. Non-cutting tip, pediatric lengths, S-shape and triangular options."
              : "NanoSilver Fluoride antibacterial action, biofilm disruption, sustained F⁻ release, and 5% nano-hydroxyapatite for biomimetic repair and dentinal tubule occlusion."
          }
        />
        <div className="detail-image family-image">
          <ProductImage product={variants[0]} hero />
        </div>
        <div className="detail-facts">
          {(files
            ? [
              ["Surface treatment", "Black Gold (TiN) & Black Oxide (TiO₂)"],
              ["Tip", "Non-cutting tip"],
              ["Pediatric lengths", "17–19 mm"],
              ["Designs", "S-shape & triangular"],
            ]
            : [
              ["Antibacterial", "NanoSilver Fluoride"],
              ["Biofilm", "Disruption"],
              ["Fluoride", "Sustained F⁻ release"],
              ["Repair", "5% nano-hydroxyapatite"],
            ]
          ).map(([k, v], i) => (
            <div key={k}>
              <span>0{i + 1}</span>
              <h3>{k}</h3>
              <p>{v}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section detail-tint" id="variants">
        <div className="wrap">
          <SectionHead
            number="02"
            label="CHOOSE A VARIANT"
            title={
              <>
                Explore the <em>range.</em>
              </>
            }
            copy="Compare available configurations and select a product to review its details."
          />
          <div className="product-grid">
            {variants.map((p) => (
              <ProductCard key={p.slug} product={p} add={add} />
            ))}
          </div>
        </div>
      </section>
      <section className="section wrap">
        <div className="safety-note">
          <ShieldCheck size={23} />
          <div>
            <p className="eyebrow">USE & SAFETY</p>
            <h2>Follow product guidance.</h2>
            <p>
              {files
                ? "For qualified dental professionals. Review the official instructions for use and use clinical judgment."
                : "For children, use under adult supervision. Consult a qualified dental professional for personalized guidance."}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
export function ProductDetail({ slug, add }) {
  const { user } = useAuth();
  const userId = user?.id;
  const p = products.find((x) => x.slug === slug);
  useEffect(() => {
    if (userId && p) rememberProduct(userId, p.slug);
  }, [userId, p]);
  if (!p) {
    const sourcePath = `/products/${slug}`;
    const source = sourceContent[sourcePath];
    if (!source) return <NotFound />;
    const title = slug === 'nanion-lite-pro' ? 'Nanion Lite Pro' : source.title;
    return (
      <>
        <PageHero title={title} copy="Contact our team for product information and availability." actions={
          <Link className="button button-dark" to={`/contact?type=Clinical%20enquiry&product=${encodeURIComponent(title)}`}>
            Enquire about this product <ArrowUpRight size={16} />
          </Link>
        } />
        <section className="section wrap"><SourceArticle path={sourcePath} embedded /></section>
      </>
    );
  }
  const related = products
    .filter((x) => x.category === p.category && x.slug !== p.slug)
    .slice(0, 3);
  return (
    <>
      <div className="breadcrumbs wrap">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        <Link to="/products">Products</Link>
        <ChevronRight size={14} />
        <span>{p.name}</span>
      </div>
      <section className="detail-hero wrap">
        <div className="detail-image">
          <ProductImage product={p} hero />
          <span className="image-index">
            <BrandWordmark /> / PRODUCT{" "}
            {String(products.indexOf(p) + 1).padStart(2, "0")}
          </span>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">
            {p.category} / {p.eyebrow}
          </p>
          <h1>{p.name}</h1>
          {p.professional && (
            <span className="pro-status">
              <Stethoscope size={15} /> For qualified dental professionals
            </span>
          )}
          <p className="detail-lede">{p.desc}</p>
          <div className="detail-tags">
            {p.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          {p.variant && (
            <div className="variant-box">
              <span>PRODUCT VARIANT</span>
              <strong>{p.variant}</strong>
            </div>
          )}
          {p.familySlug && products.filter((item) => item.familySlug === p.familySlug).length > 1 && (
            <div className="variant-selector" aria-label="Choose a product variant">
              <span>OTHER VARIANTS</span>
              <div>{products.filter((item) => item.familySlug === p.familySlug).map((item) => (
                <Link key={item.slug} aria-current={item.slug === p.slug ? "page" : undefined} to={`/products/${item.slug}`}>{item.name}</Link>
              ))}</div>
            </div>
          )}
          {p.coming ? (
            <div className="coming-box">
              <span>COMING SOON</span>
              <strong>Launching soon — stay tuned</strong>
            </div>
          ) : (
            <div className="detail-buy">
              <div>
                <strong>{money(p.price)}</strong>
                {p.compare && <del>{money(p.compare)}</del>}
              </div>
              {p.price ? (
                <button type="button" className="button button-dark" onClick={(e) => add(p, 1, e)}>
                  Add to cart <ShoppingBag size={16} />
                </button>
              ) : (
                <Link className="button button-dark" to={`/contact?type=Professional%20pricing&product=${encodeURIComponent(p.name)}`}>
                  Request pricing <ArrowUpRight size={16} />
                </Link>
              )}
            </div>
          )}
          <p className="detail-note">
            <ShieldCheck size={17} />
            {p.professional
              ? "Professional use only. Product use should follow the official Instructions for Use (IFU) and clinician judgment."
              : "For children, use under adult supervision. Consult a qualified dental professional for personalized guidance."}
          </p>
          <Link className="text-link" to={`/contact?type=Clinical%20enquiry&product=${encodeURIComponent(p.name)}`}>
            Ask a clinical specialist <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
      <div className="detail-subnav">
        <a href="#overview-summary">Overview</a>
        <a href="#overview">Clinical information</a>
        <a href="#safety">Use & safety</a>
        <a href="#related">Related products</a>
      </div>
      <section className="wrap product-source" id="overview">
        <details className="product-information-disclosure">
          <summary>Full product information and clinical details</summary>
          <SourceArticle path={`/products/${p.slug}`} embedded />
        </details>
      </section>
      <section className="section wrap detail-body" id="overview-summary">
        <SectionHead
          number="01"
          label="PRODUCT OVERVIEW"
          title={
            <>
              Designed for
              <br />
              <em>clinical practice.</em>
            </>
          }
          copy={p.desc}
        />
        <div className="detail-facts">
          <div>
            <span>01</span>
            <h3>Product family</h3>
            <p>{brandText(p.family || p.category)}</p>
          </div>
          <div>
            <span>02</span>
            <h3>Intended audience</h3>
            <p>
              {p.professional ? "Qualified dental professionals" : p.category}
            </p>
          </div>
          <div>
            <span>03</span>
            <h3>Availability</h3>
            <p>
              {p.coming
                ? "Launching soon"
                : p.price
                  ? "Available to order"
                  : "Contact for availability"}
            </p>
          </div>
        </div>
      </section>
      {p.features?.length > 0 && (
        <section className="section detail-tint" id="technology">
          <div className="wrap">
            <SectionHead
              number="02"
              label="FORMULATION & FEATURES"
              title={
                <>
                  A closer look at
                  <br />
                  <em>the formulation.</em>
                </>
              }
              copy="Product information reproduced from the SPARK-DV catalogue. Review the official product label and IFU for complete specifications."
            />
            <div className="feature-list">
              {p.features?.map((f, i) => (
                <div className="feature-row reveal" key={f}>
                  <span>0{i + 1}</span>
                  <strong>{f}</strong>
                  <ArrowUpRight size={16} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="section wrap" id="safety">
        <div className="safety-note">
          <ShieldCheck size={23} />
          <div>
            <p className="eyebrow">USE & SAFETY</p>
            <h2>Guidance matters.</h2>
            <p>
              {p.professional
                ? "For use by qualified dental professionals only. Product usage should follow the official Instructions for Use (IFU). Clinical judgment must guide treatment decisions."
                : "For children, use under adult supervision. Keep out of reach of children. Do not swallow. Consult a qualified dental professional."}
            </p>
            <p className="fineprint">
              Individual results may vary. Refer to product labeling for
              complete safety information.
            </p>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section wrap related" id="related">
          <SectionHead
            number="03"
            label="EXPLORE THE RANGE"
            title={
              <>
                Related <em>products.</em>
              </>
            }
            link="/products"
            linkText="All products"
          />
          <div className="product-grid">
            {related.map((q) => (
              <ProductCard key={q.slug} product={q} add={add} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
