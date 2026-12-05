const GA4_ID = import.meta.env.VITE_GA4_ID;

let gaLoaded = false;

export function initAnalytics() {
  if (typeof window === 'undefined') return;
  if (GA4_ID && !gaLoaded) {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
    document.head.appendChild(s);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    // send_page_view:false — page views are fired manually on route change instead,
    // since GA4's automatic page_view only fires once on initial script load in an SPA.
    window.gtag('config', GA4_ID, { send_page_view: false });
    gaLoaded = true;
  }
}

export function trackPageView(path) {
  if (typeof window === 'undefined') return;
  if (window.gtag) window.gtag('event', 'page_view', { page_path: path });
}

export function trackEvent(name, params = {}) {
  if (typeof window === 'undefined') return;
  if (window.gtag) window.gtag('event', name, params);
}
