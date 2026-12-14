import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, ImagePlus, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import BlogEditor from './BlogEditor';
import BlogPostView from '../components/blog/BlogPostView';

const blankPost = () => ({
  title: '', slug: '', excerpt: '', content: '', cover_image_url: '', cover_image_alt: '',
  category: '', tags: '', meta_title: '', meta_description: '', focus_keyword: '', keywords: '',
  author_name: 'Mentors Studio Team', status: 'draft', published_at: null,
});

const slugify = (value) => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const splitList = (value) => value.split(',').map((item) => item.trim()).filter(Boolean);
const displayDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
const inputClass = 'w-full rounded-sm border border-[#DDD0B8] bg-white px-3 py-2.5 text-sm text-[#1A1A1A] outline-none focus:border-[#8B6914]';
const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#5A4A2A]';

function KeywordHint({ label, text, keyword }) {
  if (!keyword.trim()) return null;
  const present = text.toLowerCase().includes(keyword.trim().toLowerCase());
  return <span className={`text-xs ${present ? 'text-green-700' : 'text-amber-700'}`}>{present ? '✓' : '⚠'} {present ? 'Appears' : 'Not found'} in {label}</span>;
}

export function AdminBlog({ showToast }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [viewMode, setViewMode] = useState('edit');
  const [postId, setPostId] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState(blankPost);

  const fetchPosts = useCallback(async () => {
    if (!supabase) {
      return;
    }
    const { data, error } = await supabase.from('blog_posts').select('*').order('created_at', { ascending: false });
    if (error) showToast(error.message || 'Could not load blog posts.', 'error');
    else setPosts(data || []);
    setLoading(false);
  }, [showToast]);

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    supabase.from('blog_posts').select('*').order('created_at', { ascending: false }).then(({ data, error }) => {
      if (cancelled) return;
      if (error) showToast(error.message || 'Could not load blog posts.', 'error');
      else setPosts(data || []);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [showToast]);

  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }));
  const openNew = () => { setPostId(null); setForm(blankPost()); setSlugTouched(false); setViewMode('edit'); setEditorOpen(true); };
  const openEdit = (post) => {
    setPostId(post.id);
    setForm({ ...blankPost(), ...post, tags: (post.tags || []).join(', '), keywords: (post.keywords || []).join(', ') });
    setSlugTouched(true);
    setViewMode('edit');
    setEditorOpen(true);
  };

  const uploadImageToSupabase = async (file) => {
    if (!file.type.startsWith('image/')) { showToast('Choose an image file.', 'error'); return; }
    if (file.size > 5 * 1024 * 1024) { showToast('Images must be 5 MB or smaller.', 'error'); return; }
    if (!supabase) { showToast('Supabase is not configured.', 'error'); return; }
    setUploading(true);
    try {
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
      const objectPath = `${crypto.randomUUID()}-${safeName}`;
      const { error } = await supabase.storage.from('blog-images').upload(objectPath, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from('blog-images').getPublicUrl(objectPath);
      showToast('Image uploaded.');
      return data.publicUrl;
    } catch (error) {
      showToast(error.message || 'Image upload failed.', 'error');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const uploadCover = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const url = await uploadImageToSupabase(file);
    if (url) setField('cover_image_url', url);
  };

  const savePost = async (event) => {
    event.preventDefault();
    if (!supabase) { showToast('Supabase is not configured.', 'error'); return; }
    const slug = slugify(form.slug);
    if (!slug) { showToast('Add a title and URL slug before saving.', 'error'); return; }
    const contentText = form.content.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
    if (!form.title.trim() || (!contentText && !/<img\b/i.test(form.content))) { showToast('Title and post content are required.', 'error'); return; }
    setSaving(true);
    try {
      const previous = posts.find((post) => post.id === postId);
      const payload = {
        title: form.title.trim(), slug, excerpt: form.excerpt.trim(), content: form.content,
        cover_image_url: form.cover_image_url || null, cover_image_alt: form.cover_image_alt.trim() || null,
        category: form.category.trim() || null, tags: splitList(form.tags),
        meta_title: form.meta_title.trim() || null, meta_description: form.meta_description.trim() || null,
        focus_keyword: form.focus_keyword.trim() || null, keywords: splitList(form.keywords),
        author_name: form.author_name.trim() || 'Mentors Studio Team', status: form.status,
        published_at: form.status === 'published' ? (previous?.published_at || form.published_at || new Date().toISOString()) : (previous?.published_at || form.published_at || null),
      };
      const query = postId
        ? supabase.from('blog_posts').update(payload).eq('id', postId)
        : supabase.from('blog_posts').insert(payload);
      const { error } = await query;
      if (error) throw error;
      showToast(postId ? 'Post updated.' : 'Post created.');
      setEditorOpen(false);
      await fetchPosts();
    } catch (error) {
      showToast(error.message || 'Could not save the post.', 'error');
    } finally { setSaving(false); }
  };

  const toggleStatus = async (post) => {
    const status = post.status === 'published' ? 'draft' : 'published';
    const payload = { status, published_at: status === 'published' ? (post.published_at || new Date().toISOString()) : post.published_at };
    const { error } = await supabase.from('blog_posts').update(payload).eq('id', post.id);
    if (error) showToast(error.message || 'Could not update post status.', 'error');
    else { showToast(status === 'published' ? 'Post published.' : 'Post moved to drafts.'); fetchPosts(); }
  };

  const deletePost = async (post) => {
    if (!window.confirm(`Delete “${post.title}”? This cannot be undone.`)) return;
    const { error } = await supabase.from('blog_posts').delete().eq('id', post.id);
    if (error) showToast(error.message || 'Could not delete the post.', 'error');
    else { showToast('Post deleted.'); fetchPosts(); }
  };

  const keyword = form.focus_keyword || '';
  const firstHundredWords = useMemo(() => (form.content || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').split(/\s+/).slice(0, 100).join(' '), [form.content]);
  const previewPost = { ...form, published_at: form.published_at || (form.status === 'published' ? new Date().toISOString() : null) };

  if (editorOpen) return (
    <form onSubmit={savePost} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-display text-2xl font-bold">{postId ? 'Edit post' : 'New post'}</h2><p className="mt-1 text-sm text-[#7A6A50]">Write and review your blog post before saving.</p></div>
        <button type="button" onClick={() => setEditorOpen(false)} className="inline-flex items-center gap-2 rounded-sm border border-[#DDD0B8] px-3 py-2 text-sm hover:bg-[#FAF6F0]"><ArrowLeft size={16} /> Back to posts</button>
      </div>

      <section className="space-y-4 rounded-sm border border-[#DDD0B8] bg-[#FAF6F0] p-4 sm:p-6">
        <h3 className="font-display text-xl font-bold">Content</h3>
        <div><label className={labelClass}>Title *</label><input className={inputClass} value={form.title} onChange={(e) => { const title = e.target.value; setForm((current) => ({ ...current, title, ...(!slugTouched ? { slug: slugify(title) } : {}) })); }} required /></div>
        <div><label className={labelClass}>URL slug *</label><input className={inputClass} value={form.slug} onChange={(e) => { setSlugTouched(true); setField('slug', e.target.value); }} required /><p className="mt-1 text-xs text-[#7A6A50]">/blog/{slugify(form.slug) || 'your-post-title'}</p></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={labelClass}>Category</label><input className={inputClass} value={form.category || ''} onChange={(e) => setField('category', e.target.value)} placeholder="Teaching Tips" /></div>
          <div><label className={labelClass}>Tags</label><input className={inputClass} value={form.tags} onChange={(e) => setField('tags', e.target.value)} placeholder="classroom setup, educator tips" /></div>
        </div>
        <div>
          <label className={labelClass}>Cover image</label>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-[#C9A96B] px-3 py-2 text-sm hover:bg-[#EADCC8]"><ImagePlus size={16} /> {uploading ? 'Uploading…' : 'Choose image'}<input className="sr-only" type="file" accept="image/*" onChange={uploadCover} disabled={uploading} /></label>
          {form.cover_image_url && <img src={form.cover_image_url} alt={form.cover_image_alt || 'Cover image preview'} width={1200} height={800} className="mt-3 max-h-56 rounded-sm object-cover" />}
          <div className="mt-3"><label className={labelClass}>Cover image alt text</label><input className={inputClass} value={form.cover_image_alt || ''} onChange={(e) => setField('cover_image_alt', e.target.value)} /></div>
        </div>
        <div><label className={labelClass}>Excerpt <span className="normal-case tracking-normal">({(form.excerpt || '').length}/200)</span></label><textarea className={inputClass} rows="3" maxLength="300" value={form.excerpt} onChange={(e) => setField('excerpt', e.target.value)} placeholder="A short summary for the blog listing." /></div>
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label className={labelClass + ' mb-0'}>Post content *</label>
            <div className="inline-flex rounded-sm border border-[#DDD0B8] bg-white p-1" role="tablist" aria-label="Post content view">
              <button type="button" role="tab" aria-selected={viewMode === 'edit'} onClick={() => setViewMode('edit')} className={`rounded-sm px-3 py-1.5 text-xs font-semibold ${viewMode === 'edit' ? 'bg-[#1A1A1A] text-white' : 'text-[#5A4A2A] hover:bg-[#FAF6F0]'}`}>Edit</button>
              <button type="button" role="tab" aria-selected={viewMode === 'preview'} onClick={() => setViewMode('preview')} className={`rounded-sm px-3 py-1.5 text-xs font-semibold ${viewMode === 'preview' ? 'bg-[#1A1A1A] text-white' : 'text-[#5A4A2A] hover:bg-[#FAF6F0]'}`}>Preview</button>
            </div>
          </div>
          {viewMode === 'edit'
            ? <BlogEditor content={form.content} onChange={(html) => setField('content', html)} onImageUpload={uploadImageToSupabase} />
            : <div className="overflow-hidden rounded-sm border border-[#DDD0B8] bg-warm-stone"><BlogPostView post={previewPost} /></div>}
        </div>
      </section>

      <section className="space-y-4 rounded-sm border border-[#DDD0B8] bg-[#FAF6F0] p-4 sm:p-6">
        <h3 className="font-display text-xl font-bold">SEO &amp; Metadata</h3>
        <div><label className={labelClass}>Meta title <span className="normal-case tracking-normal">({(form.meta_title || '').length} characters; aim for 50–60)</span></label><input className={inputClass} value={form.meta_title || ''} onChange={(e) => setField('meta_title', e.target.value)} placeholder={form.title || 'Search result title'} /></div>
        <div><label className={labelClass}>Meta description <span className="normal-case tracking-normal">({(form.meta_description || '').length} characters; aim for 140–160)</span></label><textarea className={inputClass} rows="3" value={form.meta_description || ''} onChange={(e) => setField('meta_description', e.target.value)} placeholder={form.excerpt || 'Search result description'} /></div>
        <div><label className={labelClass}>Focus keyword</label><input className={inputClass} value={form.focus_keyword || ''} onChange={(e) => setField('focus_keyword', e.target.value)} placeholder="classroom rental Gurugram" />
          {keyword && <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1"><KeywordHint label="title" text={form.title} keyword={keyword} /><KeywordHint label="description" text={form.meta_description || form.excerpt} keyword={keyword} /><KeywordHint label="first 100 words" text={firstHundredWords} keyword={keyword} /></div>}
        </div>
        <div><label className={labelClass}>Keywords</label><input className={inputClass} value={form.keywords} onChange={(e) => setField('keywords', e.target.value)} placeholder="classroom rental, teaching space" /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={labelClass}>Author name</label><input className={inputClass} value={form.author_name || ''} onChange={(e) => setField('author_name', e.target.value)} /></div>
          <div><label className={labelClass}>Status</label><select className={inputClass} value={form.status} onChange={(e) => setField('status', e.target.value)}><option value="draft">Draft</option><option value="published">Published</option></select></div>
        </div>
      </section>

      <div className="flex flex-wrap justify-end gap-3"><button type="button" onClick={() => setEditorOpen(false)} className="rounded-sm border border-[#DDD0B8] px-4 py-2.5 text-sm">Cancel</button><button type="submit" disabled={saving || uploading} className="inline-flex items-center gap-2 rounded-sm bg-[#1A1A1A] px-5 py-2.5 text-sm font-semibold text-[#F7F2EA] hover:bg-[#8B6914] disabled:opacity-50"><Save size={16} />{saving ? 'Saving…' : 'Save post'}</button></div>
    </form>
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-2xl font-bold">Blog posts</h2><p className="mt-1 text-sm text-[#7A6A50]">Create, edit and publish stories for the public blog.</p></div><button onClick={openNew} className="inline-flex items-center gap-2 rounded-sm bg-[#1A1A1A] px-4 py-2.5 text-sm font-semibold text-[#F7F2EA] hover:bg-[#8B6914]"><Plus size={16} /> New Post</button></div>
      {loading ? <p className="rounded-sm border border-[#DDD0B8] bg-[#FAF6F0] p-6 text-sm text-[#7A6A50]">Loading blog posts…</p> : posts.length === 0 ? <div className="rounded-sm border border-dashed border-[#C9A96B] bg-[#FAF6F0] p-10 text-center"><BookOpen className="mx-auto mb-3 text-[#C9A96B]" /><p className="font-display text-lg font-bold">No posts yet</p><p className="mt-1 text-sm text-[#7A6A50]">Create your first post to start the blog.</p></div> : <div className="overflow-x-auto rounded-sm border border-[#DDD0B8] bg-[#FAF6F0]"><table className="w-full min-w-[680px] text-left text-sm"><thead className="border-b border-[#DDD0B8] bg-[#EDE6D8]/60 text-[11px] uppercase tracking-wider text-[#5A4A2A]"><tr><th className="px-4 py-3">Post</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Updated</th><th className="px-4 py-3">Actions</th></tr></thead><tbody>{posts.map((post) => <tr key={post.id} className="border-b border-[#DDD0B8] last:border-0"><td className="px-4 py-4 font-semibold">{post.title}<div className="mt-1 text-xs font-normal text-[#7A6A50]">/blog/{post.slug}</div></td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${post.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'}`}>{post.status === 'published' ? 'Published' : 'Draft'}</span></td><td className="px-4 py-4">{post.category || '—'}</td><td className="px-4 py-4">{displayDate(post.updated_at)}</td><td className="px-4 py-4"><div className="flex flex-wrap gap-2"><button onClick={() => openEdit(post)} aria-label={`Edit ${post.title}`} className="inline-flex items-center gap-1 rounded-sm border border-[#DDD0B8] px-2.5 py-1.5 text-xs hover:bg-[#EADCC8]"><Pencil size={13} /> Edit</button><button onClick={() => toggleStatus(post)} className="rounded-sm border border-[#DDD0B8] px-2.5 py-1.5 text-xs hover:bg-[#EADCC8]">{post.status === 'published' ? 'Unpublish' : 'Publish'}</button><button onClick={() => deletePost(post)} aria-label={`Delete ${post.title}`} className="inline-flex items-center gap-1 rounded-sm border border-red-200 px-2.5 py-1.5 text-xs text-red-700 hover:bg-red-50"><Trash2 size={13} /> Delete</button></div></td></tr>)}</tbody></table></div>}
    </section>
  );
}
