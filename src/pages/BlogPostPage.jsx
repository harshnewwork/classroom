import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { SEO } from '../components/seo/SEO';
import { getBlogPostingSchema } from '../components/seo/schema';
import BlogPostView from '../components/blog/BlogPostView';
import { NotFoundPage } from './NotFoundPage';

export function BlogPostPage({ initialPosts }) {
  const { slug } = useParams();
  const initialPost = initialPosts?.find((item) => item.slug === slug) || null;
  const [remotePost, setRemotePost] = useState(null);
  const [loadedSlug, setLoadedSlug] = useState(null);
  const post = initialPosts ? initialPost : (loadedSlug === slug ? remotePost : null);
  const loading = !initialPosts && Boolean(supabase) && loadedSlug !== slug;
  const missing = !loading && !post;

  useEffect(() => {
    if (initialPosts || !supabase) return;
    let cancelled = false;
    supabase.from('blog_posts').select('*').eq('slug', slug).eq('status', 'published').maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        setRemotePost(error ? null : data);
        setLoadedSlug(slug);
      });
    return () => { cancelled = true; };
  }, [slug, initialPosts]);

  if (loading) return <div className="min-h-screen bg-warm-stone px-6 pt-40 text-center text-[#7A6A50]">Loading story…</div>;
  if (missing || !post) return <NotFoundPage />;

  const title = post.meta_title || post.title;
  const description = post.meta_description || post.excerpt || '';
  return <>
    <SEO title={title} description={description} canonicalPath={`/blog/${post.slug}`} ogType="article" ogImage={post.cover_image_url || undefined} keywords={post.keywords || []} schema={getBlogPostingSchema(post)} breadcrumbs={[{ name: 'Blog', path: '/blog' }, { name: post.title, path: `/blog/${post.slug}` }]} />
    <BlogPostView post={post} />
  </>;
}
