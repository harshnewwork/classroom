import { useRef } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import '../components/blog/blogContent.css';
import {
  Bold, Heading2, Heading3, Image as ImageIcon, Italic, Link as LinkIcon,
  List, ListOrdered, Quote, Redo, Underline as UnderlineIcon, Undo,
} from 'lucide-react';

export default function BlogEditor({ content, onChange, onImageUpload }) {
  const fileInput = useRef(null);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: false, underline: false }),
      Underline,
      Link.configure({ openOnClick: false }),
      Image,
      Placeholder.configure({ placeholder: 'Start writing your post…' }),
    ],
    content,
    onUpdate: ({ editor: currentEditor }) => onChange(currentEditor.getHTML()),
  });

  if (!editor) return null;

  const addImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const url = await onImageUpload(file);
    if (url) editor.chain().focus().setImage({ src: url, alt: file.name }).run();
  };

  const addLink = () => {
    const previous = editor.getAttributes('link').href || '';
    const url = window.prompt('Enter URL', previous);
    if (url === null) return;
    if (!url.trim()) editor.chain().focus().unsetLink().run();
    else editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
  };

  return (
    <div className="overflow-hidden rounded-sm border border-[#DDD0B8] bg-white">
      <div className="flex flex-wrap gap-1 border-b border-[#DDD0B8] bg-[#FAF6F0] p-2">
        <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} icon={Bold} label="Bold" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} icon={Italic} label="Italic" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} icon={UnderlineIcon} label="Underline" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} icon={Heading2} label="Heading 2" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} icon={Heading3} label="Heading 3" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} icon={List} label="Bullet list" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} icon={ListOrdered} label="Numbered list" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} icon={Quote} label="Quote" />
        <ToolbarButton onClick={addLink} active={editor.isActive('link')} icon={LinkIcon} label="Link" />
        <ToolbarButton onClick={() => fileInput.current?.click()} icon={ImageIcon} label="Insert image" />
        <ToolbarButton onClick={() => editor.chain().focus().undo().run()} icon={Undo} label="Undo" disabled={!editor.can().undo()} />
        <ToolbarButton onClick={() => editor.chain().focus().redo().run()} icon={Redo} label="Redo" disabled={!editor.can().redo()} />
        <input ref={fileInput} className="hidden" type="file" accept="image/*" onChange={addImage} />
      </div>
      <EditorContent editor={editor} className="blog-content blog-editor-content px-4 py-3" />
    </div>
  );
}

function ToolbarButton({ onClick, active, icon: Icon, label, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      disabled={disabled}
      className={`rounded p-2 hover:bg-[#EADCC8] disabled:cursor-not-allowed disabled:opacity-40 ${active ? 'bg-[#EADCC8] text-[#8B6914]' : 'text-[#3E2F1F]'}`}
    >
      <Icon size={16} />
    </button>
  );
}
