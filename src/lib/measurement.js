const measurementId = 'G-X0896E49L1';
const containerId = 'GTM-NVWBQK8V';
const enabled = () => ['sparkdv.com', 'www.sparkdv.com'].includes(location.hostname);

function gtag() {
  (window.dataLayer ||= []).push(arguments);
}

export function recordEvent(name, fields) {
  if (enabled()) gtag('event', name, { ...fields, send_to: measurementId });
}

export function startMeasurement() {
  if (!enabled()) return;
  window.dataLayer ||= [];
  window.gtag = gtag;
  // This published container includes the GA4 destination. Queue commands now
  // so a fast interaction or checkout during the script download is retained.
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  gtag('js', new Date());
  gtag('config', measurementId);

  let started = false;
  let fallbackTimer = null;
  function loadContainer() {
    if (started) return;
    started = true;
    if (fallbackTimer !== null) clearTimeout(fallbackTimer);
    window.removeEventListener('pointerdown', loadContainer, true);
    window.removeEventListener('keydown', loadContainer, true);
    window.removeEventListener('touchstart', loadContainer, true);
    window.removeEventListener('scroll', loadContainer, true);
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
    document.head.append(script);
  }
  function scheduleFallback() {
    fallbackTimer = setTimeout(loadContainer, 8000);
  }
  window.addEventListener('pointerdown', loadContainer, { once: true, capture: true, passive: true });
  window.addEventListener('keydown', loadContainer, { once: true, capture: true });
  window.addEventListener('touchstart', loadContainer, { once: true, capture: true, passive: true });
  window.addEventListener('scroll', loadContainer, { once: true, capture: true, passive: true });
  if (document.readyState === 'complete') scheduleFallback();
  else window.addEventListener('load', scheduleFallback, { once: true });

  const initialPage = location.pathname === '/' ? 'home' : 'other';
  const viewport = matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop';
  function report({ name, value, id, rating }) {
    recordEvent('web_vital', { metric_name: name, metric_value: value, metric_id: id,
      metric_rating: rating, viewport, page_group: initialPage });
  }
  import('web-vitals').then(({ onCLS, onINP, onLCP }) => {
    onCLS(report);
    onINP(report);
    onLCP(report);
  });
}
