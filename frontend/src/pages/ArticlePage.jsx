import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useMemo } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import { articlesAPI } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function ArticlePage() {
    const { slug } = useParams();
    const { user } = useAuth();
    const qc = useQueryClient();
    const [comment, setComment] = useState('');
    const [visibleCommentsCount, setVisibleCommentsCount] = useState(3);

    const { data: article, isLoading, error } = useQuery({
        queryKey: ['article', slug],
        queryFn: () => articlesAPI.get(slug),
        select: d => d.data,
        refetchOnWindowFocus: false,
        staleTime: Infinity,
    });

    const { data: comments = [] } = useQuery({
        queryKey: ['comments', article?.id],
        queryFn: () => articlesAPI.comments(article?.id),
        select: d => d.data,
        enabled: !!article?.id,
    });

    const sortedComments = useMemo(() => {
        if (!comments) return [];
        return [...comments].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }, [comments]);

    const visibleComments = sortedComments.slice(0, visibleCommentsCount);

    const addComment = useMutation({
        mutationFn: (data) => articlesAPI.addComment(article.id, data),
        onSuccess: () => {
            qc.invalidateQueries(['comments', article.id]);
            setComment('');
            toast.success('Comment posted!');
        },
        onError: () => toast.error('Failed to post comment. Please login.'),
    });

    if (isLoading) return <div className="spinner" style={{ marginTop: '10rem' }} />;
    if (error || !article) return (
        <div className="container" style={{ paddingTop: '8rem', textAlign: 'center' }}>
            <h2>Article not found</h2>
        </div>
    );

    return (
        <motion.div className="page-enter" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="container" style={{ maxWidth: '860px', paddingTop: '6rem', paddingBottom: '4rem' }}>
                {/* Article header */}
                <header className="article-header">
                    {article.category && (
                        <div className="article-header__cat">
                            <span className="badge badge-accent">{article.category.name}</span>
                        </div>
                    )}
                    <h1 className="article-header__title">{article.title}</h1>
                    {article.excerpt && <p className="article-header__excerpt">{article.excerpt}</p>}
                    <div className="article-header__meta">
                        {article?.author && (
                            <Link to={`/author/${article.author?.username}`} className="article-header__author" style={{ textDecoration: 'none', color: 'inherit' }}>
                                <div className="author-avatar-lg">
                                    {article.author?.avatar_url
                                        ? <img src={article.author.avatar_url} alt={article.author?.username} />
                                        : <span>{(article.author?.username?.charAt(0) || '?').toUpperCase()}</span>}
                                </div>
                                <div>
                                    <strong style={{ display: 'block' }}>{article.author?.full_name || article.author?.username}</strong>
                                    <span style={{ color: 'var(--color-text-muted)' }}>{article.published_at
                                        ? formatDistanceToNow(new Date(article.published_at), { addSuffix: true })
                                        : 'Unpublished'}</span>
                                </div>
                            </Link>
                        )}
                        <div className="article-header__stats">
                            <span>👁 {article.views} views</span>
                        </div>
                    </div>
                </header>

                {/* Cover image */}
                {article.cover_image && (
                    <div className="article-cover">
                        <img src={article.cover_image} alt={article.title} />
                    </div>
                )}

                {/* Content */}
                <div className="article-content"
                    dangerouslySetInnerHTML={{ __html: article.content }} />

                {/* Tags */}
                {article.tags?.length > 0 && (
                    <div className="article-tags">
                        {article.tags.map(tag => (
                            <span key={tag.id} className="badge badge-muted">#{tag.name}</span>
                        ))}
                    </div>
                )}

                <hr className="divider" />

                {/* Comments */}
                <section className="comments-section">
                    <h3>Comments ({comments.length})</h3>

                    {/* Comment form */}
                    {user ? (
                        <form className="comment-form" onSubmit={e => {
                            e.preventDefault();
                            if (comment.trim()) addComment.mutate({ content: comment });
                        }}>
                            <textarea
                                className="input"
                                rows={3}
                                placeholder="Share your thoughts..."
                                value={comment}
                                onChange={e => setComment(e.target.value)}
                                style={{ resize: 'vertical' }}
                            />
                            <button type="submit" className="btn btn-primary"
                                disabled={addComment.isPending || !comment.trim()}>
                                {addComment.isPending ? 'Posting...' : 'Post Comment'}
                            </button>
                        </form>
                    ) : (
                        <div className="login-prompt">
                            <p>Please <a href="/login" style={{ color: 'var(--color-accent)' }}>login</a> to comment.</p>
                        </div>
                    )}

                    {/* Comment list */}
                    <div className="comments-list">
                        {visibleComments.map(c => (
                            <div key={c.id} className="comment-item">
                                <div className="comment-avatar">
                                    {c.user?.avatar_url
                                        ? <img src={c.user.avatar_url} alt={c.user.username} />
                                        : <span>{c.user?.username?.charAt(0).toUpperCase()}</span>}
                                </div>
                                <div className="comment-body">
                                    <div className="comment-meta">
                                        <strong>{c.user?.full_name || c.user?.username}</strong>
                                        <span>{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
                                    </div>
                                    <p>{c.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {sortedComments.length > visibleCommentsCount && (
                        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                            <button
                                className="btn btn-outline"
                                onClick={() => setVisibleCommentsCount(prev => prev + 5)}
                                style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                            >
                                Show more comments
                            </button>
                        </div>
                    )}
                </section>
            </div>
        </motion.div>
    );
}
