import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Navigation }       from './components/Navigation';
import { Footer }           from './components/Footer';
import { CustomCursor }     from './components/CustomCursor';
import { StickyBookingCTA } from './components/StickyBookingCTA';
import { FloatingEarlyBird } from './components/pricing/FloatingEarlyBird';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { LoadingScreen }    from './components/ui/LoadingScreen';
import { fetchEarlyBirdAdminSetting } from './data/earlyBird';
import { initAnalytics, trackPageView } from './lib/analytics';

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const SpacesPage = lazy(() => import('./pages/SpacesPage').then((module) => ({ default: module.SpacesPage })));
const FacilitiesPage = lazy(() => import('./pages/FacilitiesPage').then((module) => ({ default: module.FacilitiesPage })));
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage').then((module) => ({ default: module.HowItWorksPage })));
const PricingPage = lazy(() => import('./pages/PricingPage').then((module) => ({ default: module.PricingPage })));
const EducatorsPage = lazy(() => import('./pages/EducatorsPage').then((module) => ({ default: module.EducatorsPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((module) => ({ default: module.ContactPage })));
const FAQPage = lazy(() => import('./pages/FAQPage').then((module) => ({ default: module.FAQPage })));
const BlogPage = lazy(() => import('./pages/BlogPage').then((module) => ({ default: module.BlogPage })));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage').then((module) => ({ default: module.BlogPostPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })));
import { ADMIN_ROUTE }      from './admin/constants';

const AdminPage = lazy(() =>
  import('./admin/AdminPage').then((module) => ({ default: module.AdminPage }))
);

function PageLoadingFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-label="Loading page">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#C9A96B] border-t-transparent" />
    </div>
  );
}

export function AppContent({ initialBlogPosts, prerenderPages }) {
  const location = useLocation();

  useEffect(() => {
    fetchEarlyBirdAdminSetting().catch(() => {});
    initAnalytics();
  }, []);
  useEffect(() => {
    const syncOfferSetting = () => fetchEarlyBirdAdminSetting().catch(() => {});
    const interval = window.setInterval(syncOfferSetting, 10000);
    const handleVisibility = () => { if (document.visibilityState === 'visible') syncOfferSetting(); };
    window.addEventListener('focus', syncOfferSetting);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', syncOfferSetting);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);
  useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);
  const isAdminRoute =
    location.pathname === ADMIN_ROUTE ||
    location.pathname.startsWith(`${ADMIN_ROUTE}/`);
  const routes = {
    HomePage: prerenderPages?.HomePage || HomePage,
    SpacesPage: prerenderPages?.SpacesPage || SpacesPage,
    FacilitiesPage: prerenderPages?.FacilitiesPage || FacilitiesPage,
    HowItWorksPage: prerenderPages?.HowItWorksPage || HowItWorksPage,
    PricingPage: prerenderPages?.PricingPage || PricingPage,
    EducatorsPage: prerenderPages?.EducatorsPage || EducatorsPage,
    ContactPage: prerenderPages?.ContactPage || ContactPage,
    FAQPage: prerenderPages?.FAQPage || FAQPage,
    BlogPage: prerenderPages?.BlogPage || BlogPage,
    BlogPostPage: prerenderPages?.BlogPostPage || BlogPostPage,
    NotFoundPage: prerenderPages?.NotFoundPage || NotFoundPage,
  };

  if (isAdminRoute) {
    return (
      <Suspense fallback={<PageLoadingFallback />}>
        <Routes>
          <Route path={ADMIN_ROUTE} element={<AdminPage />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <>
      <LoadingScreen />
      <CustomCursor />
      <Navigation />

      <main>
        <Suspense fallback={<PageLoadingFallback />}>
          <Routes>
            <Route path="/"             element={<routes.HomePage />} />
            <Route path="/spaces"       element={<routes.SpacesPage />} />
            <Route path="/facilities"   element={<routes.FacilitiesPage />} />
            <Route path="/how-it-works" element={<routes.HowItWorksPage />} />
            <Route path="/pricing"      element={<routes.PricingPage />} />
            <Route path="/educators"    element={<routes.EducatorsPage />} />
            <Route path="/blog"         element={<routes.BlogPage initialPosts={initialBlogPosts} />} />
            <Route path="/blog/:slug"   element={<routes.BlogPostPage initialPosts={initialBlogPosts} />} />
            <Route path="/contact"      element={<routes.ContactPage />} />
            <Route path="/faq"          element={<routes.FAQPage />} />
            <Route path="*"             element={<routes.NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
      <StickyBookingCTA />
      <FloatingEarlyBird />
      <WhatsAppWidget />
    </>
  );
}

function App() {
  return (
    <HelmetProvider>
      <Router>
        <AppContent />
      </Router>
    </HelmetProvider>
  );
}

export default App;
