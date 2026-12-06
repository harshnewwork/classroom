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

import { HomePage }         from './pages/HomePage';
import { SpacesPage }       from './pages/SpacesPage';
import { FacilitiesPage }   from './pages/FacilitiesPage';
import { HowItWorksPage }   from './pages/HowItWorksPage';
import { PricingPage }      from './pages/PricingPage';
import { EducatorsPage }    from './pages/EducatorsPage';
import { ContactPage }      from './pages/ContactPage';
import { FAQPage }          from './pages/FAQPage';
import { BlogPage }         from './pages/BlogPage';
import { BlogPostPage }     from './pages/BlogPostPage';
import { NotFoundPage }     from './pages/NotFoundPage';
import { ADMIN_ROUTE }      from './admin/constants';

const AdminPage = lazy(() =>
  import('./admin/AdminPage').then((module) => ({ default: module.AdminPage }))
);

export function AppContent({ initialBlogPosts }) {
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

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center font-sans">
            <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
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
        <Routes>
          <Route path="/"             element={<HomePage />} />
          <Route path="/spaces"       element={<SpacesPage />} />
          <Route path="/facilities"   element={<FacilitiesPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/pricing"      element={<PricingPage />} />
          <Route path="/educators"    element={<EducatorsPage />} />
          <Route path="/blog"         element={<BlogPage initialPosts={initialBlogPosts} />} />
          <Route path="/blog/:slug"   element={<BlogPostPage initialPosts={initialBlogPosts} />} />
          <Route path="/contact"      element={<ContactPage />} />
          <Route path="/faq"          element={<FAQPage />} />
          {/* Real 404 handler with navigation back */}
          <Route path="*"             element={<NotFoundPage />} />
        </Routes>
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
