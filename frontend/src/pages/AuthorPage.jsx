import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import ArticleCard from '../components/ArticleCard';
import { usersAPI, articlesAPI } from '../api/client';
import '../components/ArticleCard.css';

export default function AuthorPage() {
    const { username } = useParams();

    const { data: author, isLoading: loadingAuthor, error } = useQuery({
        queryKey: ['userProfile', username],
        queryFn: () => usersAPI.getProfile(username),
        select: d => d.data,
        retry: false,
    });

    const { data: articlesData, isLoading: loadingArticles } = useQuery({
        queryKey: ['authorArticles', username],
        queryFn: () => articlesAPI.list({ author: username, limit: 24 }),
        select: d => d.data,
        enabled: !!author, // Only fetch articles if the author exists
    });

    const articles = articlesData?.articles || [];

    if (loadingAuthor) return <div className="spinner" style={{ marginTop: '10rem' }} />;
    if (error || !author) return (
        <div className="container" style={{ paddingTop: '8rem', textAlign: 'center' }}>
            <h2>Author not found</h2>
            <p style={{ color: 'var(--color-text-muted)' }}>The user "@{username}" could not be found.</p>
        </div>
    );

    const initials = (author.full_name || author.username || '?')
        .split(' ')
        .map(w => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    const roleColors = {
        admin: 'var(--color-accent)',
        editor: '#8b5cf6',
        author: 'var(--color-gold)',
        reader: 'var(--color-text-muted)',
    };

    return (
        <div className="page-enter" style={{ paddingTop: 'var(--navbar-height)' }}>
            <div className="container" style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '1000px' }}>

                {/* Author Profile Header */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: '1.5rem',
                    marginBottom: '4rem',
                    padding: '2rem',
                    background: 'var(--color-surface)',
                    borderRadius: '16px',
                    border: '1px solid rgba(255,255,255,0.05)'
                }}>
                    <div className="author-avatar-lg" style={{ width: 100, height: 100, fontSize: '2.5rem' }}>
                        {author.avatar_url
                            ? <img src={author.avatar_url} alt={author.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : <span>{initials}</span>
                        }
                    </div>
                    <div>
                        <h1 style={{ margin: 0, fontSize: '2.5rem' }}>{author.full_name || author.username}</h1>
                        <p style={{ margin: '0.25rem 0 1rem', color: 'var(--color-text-muted)', fontSize: '1.1rem' }}>@{author.username}</p>

                        {author.bio && (
                            <p style={{ maxWidth: '600px', margin: '0 0 1rem', lineHeight: 1.6 }}>
                                {author.bio}
                            </p>
                        )}

                        <span className="badge" style={{
                            display: 'inline-block',
                            background: roleColors[author.role] || 'var(--color-text-muted)',
                            color: '#fff',
                            padding: '0.3rem 0.8rem',
                            borderRadius: 6,
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                        }}>
                            {author.role}
                        </span>
                    </div>
                </div>

                {/* Author's Articles */}
                <div className="section-title">
                    <h2>Articles by {author.full_name?.split(' ')[0] || author.username}</h2>
                </div>

                {loadingArticles ? (
                    <div className="spinner" style={{ margin: '4rem auto' }} />
                ) : articles.length === 0 ? (
                    <div className="empty-state">
                        <span>📝</span>
                        <h3>No published articles yet</h3>
                        <p>When {author.username} publishes an article, it will appear here.</p>
                    </div>
                ) : (
                    <motion.div className="grid-3" layout>
                        {articles.map((article, i) => (
                            <motion.div key={article.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}>
                                <ArticleCard article={article} />
                            </motion.div>
                        ))}
                    </motion.div>
                )}

            </div>
        </div>
    );
}
