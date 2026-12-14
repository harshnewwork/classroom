import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AppContent } from './App';
import { HomePage } from './pages/HomePage';
import { SpacesPage } from './pages/SpacesPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { PricingPage } from './pages/PricingPage';
import { EducatorsPage } from './pages/EducatorsPage';
import { ContactPage } from './pages/ContactPage';
import { FAQPage } from './pages/FAQPage';
import { BlogPage } from './pages/BlogPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { NotFoundPage } from './pages/NotFoundPage';

const prerenderPages = {
  HomePage,
  SpacesPage,
  FacilitiesPage,
  HowItWorksPage,
  PricingPage,
  EducatorsPage,
  ContactPage,
  FAQPage,
  BlogPage,
  BlogPostPage,
  NotFoundPage,
};

export function render(url, helmetContext = {}, initialBlogPosts) {
  const html = renderToString(
    <HelmetProvider context={helmetContext}>
      <StaticRouter location={url}>
      <AppContent initialBlogPosts={initialBlogPosts} prerenderPages={prerenderPages} />
      </StaticRouter>
    </HelmetProvider>
  );

  return { html };
}

