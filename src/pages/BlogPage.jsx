import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { SEO } from '../components/seo/SEO';
import { Breadcrumbs } from '../components/seo/Breadcrumbs';
import { PageHero } from '../components/ui/PageHero';
import { AnimatedSection } from '../components/ui/AnimatedSection';

const dateLabel = (date) => date ? new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '';

export function BlogPage({ initialPosts }) {
  const [posts, setPosts] = useState(initialPosts || []);
  const [loading, setLoading] = useState(Boolean(supabase) && !initialPosts);
  const [category, setCategory] = useState('All');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    supabase.from('blog_posts').select('*').eq('status', 'published').order('published_at', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (cancelled) return;
        if (queryError) setError('The blog is temporarily unavailable. Please try again shortly.');
        else setPosts(data || []);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(() => ['All', ...new Set(posts.map((post) => post.category).filter(Boolean))], [posts]);
  const visiblePosts = category === 'All' ? posts : posts.filter((post) => post.category === category);

  return <div className="min-h-screen bg-warm-stone">
    <SEO title="Blog | Education Spaces & Classroom Rental Insights" description="Read the latest updates from Mentors Studio about classroom spaces, rental options, facilities, pricing and everything you need to know before renting a classroom." canonicalPath="/blog" breadcrumbs={[{ name: 'Blog', path: '/blog' }]} />
    <PageHero label="Mentors Studio Journal" title="Ideas for Better Learning Spaces." subtitle="Guides and stories for educators, tutors, and the people building inspiring classrooms." image="/images/studio-classroom-08.webp" />
    <Breadcrumbs items={[{ name: 'Blog' }]} />
    <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10 lg:py-16">
      {categories.length > 1 && <div className="mb-8 flex flex-wrap gap-2" aria-label="Filter posts by category">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${category === item ? 'border-[#1A1A1A] bg-[#1A1A1A] text-[#F7F2EA]' : 'border-[#DDD0B8] bg-[#FAF6F0] text-[#5A4A2A] hover:border-[#C9A96B]'}`}>{item}</button>)}</div>}
      {loading ? <p className="py-16 text-center text-sm text-[#7A6A50]">Loading stories…</p> : error ? <p className="rounded-sm border border-[#DDD0B8] bg-[#FAF6F0] p-8 text-center text-[#7A6A50]">{error}</p> : visiblePosts.length === 0 ? <div className="py-16 text-center"><h2 className="font-display text-2xl font-bold text-[#1A1A1A]">{posts.length ? 'No posts in this category yet.' : 'New stories are on the way.'}</h2><p className="mt-2 text-sm text-[#7A6A50]">Check back soon for practical ideas and studio updates.</p></div> : <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{visiblePosts.map((post, index) => <AnimatedSection key={post.id} delay={Math.min(index * 0.06, 0.3)} className="h-full"><article className="flex h-full flex-col overflow-hidden border border-[#DDD0B8] bg-[#FAF6F0] shadow-sm transition-transform hover:-translate-y-1">{post.cover_image_url ? <Link to={`/blog/${post.slug}`} aria-label={`Read ${post.title}`} className="block aspect-[16/10] overflow-hidden bg-[#EADCC8]"><img src={post.cover_image_url} alt={post.cover_image_alt || post.title} width={1200} height={750} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" /></Link> : <div className="flex aspect-[16/10] items-center justify-center bg-[#EADCC8] font-display text-4xl text-[#8B6914]">MS</div>}<div className="flex flex-1 flex-col p-5 sm:p-6">{post.category && <span className="mb-3 w-fit rounded-full bg-[#EADCC8] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#5A4A2A]">{post.category}</span>}<h2 className="font-display text-xl font-bold leading-snug text-[#1A1A1A]"><Link to={`/blog/${post.slug}`} className="hover:text-[#8B6914]">{post.title}</Link></h2><p className="mt-2 text-xs text-[#7A6A50]">{dateLabel(post.published_at)}</p>{post.excerpt && <p className="mt-4 line-clamp-4 flex-1 text-sm leading-relaxed text-[#5A4A2A]">{post.excerpt}</p>}<Link to={`/blog/${post.slug}`} className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8B6914]">Read more <ArrowRight size={14} /></Link></div></article></AnimatedSection>)}</div>}
    </section>
  </div>;
}
