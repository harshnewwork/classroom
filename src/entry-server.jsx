import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AppContent } from './App';

export function render(url, helmetContext = {}, initialBlogPosts) {
  const html = renderToString(
    <HelmetProvider context={helmetContext}>
      <StaticRouter location={url}>
      <AppContent initialBlogPosts={initialBlogPosts} />
      </StaticRouter>
    </HelmetProvider>
  );

  return { html };
}

