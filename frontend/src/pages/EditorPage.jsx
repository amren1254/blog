import { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { articlesAPI, categoriesAPI, uploadAPI } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

function MenuBar({ editor }) {
    if (!editor) return null;
    const btn = (label, action, isActive = false) => (
        <button type="button" onClick={action}
            className={`editor-btn ${isActive ? 'editor-btn--active' : ''}`}>
            {label}
        </button>
    );

    return (
        <div className="editor-toolbar">
            {btn('B', () => editor.chain().focus().toggleBold().run(), editor.isActive('bold'))}
            {btn('I', () => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'))}
            {btn('H1', () => editor.chain().focus().toggleHeading({ level: 1 }).run(), editor.isActive('heading', { level: 1 }))}
            {btn('H2', () => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }))}
            {btn('H3', () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }))}
            {btn('❝', () => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote'))}
            {btn('• List', () => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'))}
            {btn('1. List', () => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'))}
            {btn('Code', () => editor.chain().focus().toggleCode().run(), editor.isActive('code'))}
            {btn('—', () => editor.chain().focus().setHorizontalRule().run())}
            {btn('↩', () => editor.chain().focus().undo().run())}
            {btn('↪', () => editor.chain().focus().redo().run())}
        </div>
    );
}

export default function EditorPage() {
    const { isAuthor } = useAuth();
    const navigate = useNavigate();
    const qc = useQueryClient();
    const [meta, setMeta] = useState({
        title: '', excerpt: '', cover_image: '', category_id: '', status: 'draft',
        is_featured: false, content_type: 'blog',
    });
    const [uploading, setUploading] = useState(false);

    const { data: categories = [] } = useQuery({
        queryKey: ['categories'],
        queryFn: () => categoriesAPI.list(),
        select: d => d.data,
    });

    const editor = useEditor({
        extensions: [
            StarterKit,
            Image.configure({ inline: false }),
            Link.configure({ openOnClick: false }),
            Placeholder.configure({ placeholder: 'Start writing your story...' }),
        ],
    });

    const createMutation = useMutation({
        mutationFn: (data) => articlesAPI.create(data),
        onSuccess: (res) => {
            qc.invalidateQueries(['articles']);
            toast.success('Article saved!');
            navigate(`/article/${res.data.slug}`);
        },
        onError: (err) => toast.error(err.response?.data?.error || 'Failed to save'),
    });

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        try {
            const { data } = await uploadAPI.image(file);
            setMeta(m => ({ ...m, cover_image: data.url }));
            toast.success('Cover image uploaded!');
        } catch {
            toast.error('Image upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = (status) => {
        if (!meta.title.trim()) { toast.error('Title is required'); return; }
        createMutation.mutate({
            ...meta,
            status,
            category_id: parseInt(meta.category_id) || 0,
            content: editor?.getHTML() || '',
        });
    };

    if (!isAuthor) return (
        <div className="container" style={{ paddingTop: '8rem', textAlign: 'center' }}>
            <h2>Access denied</h2>
            <p>You need author or admin role to access the editor.</p>
        </div>
    );

    return (
        <div className="editor-page">
            <div className="container" style={{ paddingTop: '5rem', maxWidth: '980px', paddingBottom: '4rem' }}>
                <h1 className="editor-page__title">Write a Story</h1>

                <div className="editor-layout">
                    {/* Main editor */}
                    <div className="editor-main">
                        <input className="editor-title-input" placeholder="Article title..."
                            value={meta.title} onChange={e => setMeta({ ...meta, title: e.target.value })} />
                        <textarea className="editor-excerpt-input" rows={2} placeholder="Brief excerpt (shown in article cards)..."
                            value={meta.excerpt} onChange={e => setMeta({ ...meta, excerpt: e.target.value })} />
                        <div className="editor-wrap">
                            <MenuBar editor={editor} />
                            <EditorContent editor={editor} className="editor-content" />
                        </div>
                    </div>

                    {/* Sidebar */}
                    <aside className="editor-sidebar">
                        {/* Publish controls */}
                        <div className="editor-sidebar-card">
                            <h4>Publish</h4>
                            <div className="editor-actions">
                                <button className="btn btn-ghost btn-sm" onClick={() => handleSubmit('draft')}
                                    disabled={createMutation.isPending}>Save Draft</button>
                                <button className="btn btn-primary" onClick={() => handleSubmit('published')}
                                    disabled={createMutation.isPending}>
                                    {createMutation.isPending ? 'Publishing...' : 'Publish'}
                                </button>
                            </div>
                        </div>

                        {/* Category */}
                        <div className="editor-sidebar-card">
                            <h4>Category</h4>
                            <select className="input" value={meta.category_id}
                                onChange={e => setMeta({ ...meta, category_id: e.target.value })}>
                                <option value="">Select category</option>
                                {categories.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Cover image */}
                        <div className="editor-sidebar-card">
                            <h4>Cover Image</h4>
                            {meta.cover_image && (
                                <img src={meta.cover_image} alt="cover" style={{ borderRadius: 8, marginBottom: 8 }} />
                            )}
                            <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer', display: 'block', textAlign: 'center' }}>
                                {uploading ? 'Uploading...' : '📁 Choose image'}
                                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                            </label>
                            {meta.cover_image && (
                                <button className="btn btn-ghost btn-sm" style={{ marginTop: 4, width: '100%' }}
                                    onClick={() => setMeta({ ...meta, cover_image: '' })}>Remove</button>
                            )}
                        </div>

                        {/* Settings */}
                        <div className="editor-sidebar-card">
                            <h4>Settings</h4>
                            <label className="checkbox-label">
                                <input type="checkbox" checked={meta.is_featured}
                                    onChange={e => setMeta({ ...meta, is_featured: e.target.checked })} />
                                Mark as Featured
                            </label>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
