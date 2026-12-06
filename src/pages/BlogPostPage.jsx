import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { SEO } from '../components/seo/SEO';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { getBlogPostingSchema } from '../components/seo/schema';
import { NotFoundPage } from './NotFoundPage';
import './blogMarkdown.css';

const dateLabel = (date) => date ? new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '';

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
  return <article className="min-h-screen bg-warm-stone pb-20">
    <SEO title={title} description={description} canonicalPath={`/blog/${post.slug}`} ogType="article" ogImage={post.cover_image_url || undefined} keywords={post.keywords || []} schema={getBlogPostingSchema(post)} breadcrumbs={[{ name: 'Blog', path: '/blog' }, { name: post.title, path: `/blog/${post.slug}` }]} />
    <div className="mx-auto max-w-5xl px-6 pt-32 lg:px-10 lg:pt-40"><Breadcrumbs items={[{ name: 'Blog', path: '/blog' }, { name: post.title }]} />
      <header className="mx-auto max-w-3xl py-8 text-center">{post.category && <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6914]">{post.category}</p>}<h1 className="font-display text-3xl font-bold leading-tight text-[#1A1A1A] sm:text-4xl lg:text-5xl">{post.title}</h1><p className="mt-5 text-sm text-[#7A6A50]">{post.author_name || 'Mentors Studio Team'}{post.published_at && <> <span className="mx-2">·</span>{dateLabel(post.published_at)}</>}</p></header>
      {post.cover_image_url && <img src={post.cover_image_url} alt={post.cover_image_alt || post.title} className="mb-12 max-h-[560px] w-full rounded-sm border border-[#DDD0B8] object-cover" />}
      <div className="blog-markdown mx-auto max-w-3xl"><ReactMarkdown>{post.content}</ReactMarkdown></div>
      <div className="mx-auto mt-14 max-w-3xl border-t border-[#DDD0B8] pt-6"><Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-[#8B6914] hover:text-[#1A1A1A]"><ArrowLeft size={16} /> All blog posts</Link></div>
    </div>
  </article>;
}
