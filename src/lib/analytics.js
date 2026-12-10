const GA4_ID = import.meta.env.VITE_GA4_ID;
const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID;

let gaLoaded = false;
let pixelLoaded = false;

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

  if (PIXEL_ID && !pixelLoaded) {
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    pixelLoaded = true;
  }
}

export function trackPageView(path) {
  if (typeof window === 'undefined') return;
  if (window.gtag) window.gtag('event', 'page_view', { page_path: path });
  if (window.fbq) window.fbq('track', 'PageView');
}

export function trackEvent(name, params = {}) {
  if (typeof window === 'undefined') return;
  if (window.gtag) window.gtag('event', name, params);
  if (window.fbq) window.fbq('trackCustom', name, params);
}
