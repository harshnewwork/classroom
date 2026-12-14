import DOMPurify from 'dompurify';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Breadcrumbs } from '../seo/Breadcrumbs';
import './blogContent.css';

const dateLabel = (date) => date ? new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '';

export default function BlogPostView({ post }) {
  return (
    <article className="min-h-screen bg-warm-stone pb-20">
      <div className="mx-auto max-w-5xl px-6 pt-32 lg:px-10 lg:pt-40">
        <Breadcrumbs items={[{ name: 'Blog', path: '/blog' }, { name: post.title || 'Untitled post' }]} />
        <header className="mx-auto max-w-3xl py-8 text-center">
          {post.category && <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#8B6914]">{post.category}</p>}
          <h1 className="font-display text-3xl font-bold leading-tight text-[#1A1A1A] sm:text-4xl lg:text-5xl">{post.title || 'Untitled post'}</h1>
          <p className="mt-5 text-sm text-[#7A6A50]">{post.author_name || 'Mentors Studio Team'}{post.published_at && <> <span className="mx-2">·</span>{dateLabel(post.published_at)}</>}</p>
        </header>
        {post.cover_image_url && <img src={post.cover_image_url} alt={post.cover_image_alt || post.title || 'Mentors Studio classroom'} width={1200} height={800} className="mb-12 max-h-[560px] w-full rounded-sm border border-[#DDD0B8] object-cover" />}
        <div className="blog-content mx-auto max-w-3xl" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content || '') }} />
        <div className="mx-auto mt-14 max-w-3xl border-t border-[#DDD0B8] pt-6">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-[#8B6914] hover:text-[#1A1A1A]"><ArrowLeft size={16} /> All blog posts</Link>
        </div>
      </div>
    </article>
  );
}
