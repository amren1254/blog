import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ArticleCard from '../components/ArticleCard';
import { articlesAPI } from '../api/client';
import '../components/ArticleCard.css';

export default function BlogPage() {
    const { data: featuredData } = useQuery({
        queryKey: ['articles', 'featured', 'blog'],
        queryFn: () => articlesAPI.list({ featured: true, limit: 1, content_type: 'blog' }),
        select: d => d.data,
    });

    const { data: latestData, isLoading } = useQuery({
        queryKey: ['articles', 'latest', 'blog'],
        queryFn: () => articlesAPI.list({ limit: 12, content_type: 'blog' }),
        select: d => d.data,
    });

    const featured = featuredData?.articles?.[0];
    const latest = latestData?.articles || [];

    return (
        <div className="page-enter">
            <main style={{ paddingTop: 'calc(var(--navbar-height) + var(--space-xl))', paddingBottom: 'var(--space-3xl)' }}>
                <div className="container">
                    {/* Page heading */}
                    <div className="section-title" style={{ marginBottom: 'var(--space-xl)' }}>
                        <h1 style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ color: 'var(--color-accent)' }}>✍️</span> Blog
                        </h1>
                        <p style={{ color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                            In-depth analysis, opinion pieces & long-form writing
                        </p>
                    </div>

                    {/* Featured */}
                    {featured && (
                        <section style={{ marginBottom: 'var(--space-3xl)' }}>
                            <div className="section-title">
                                <h2>Featured Post</h2>
                            </div>
                            <ArticleCard article={featured} featured={true} />
                        </section>
                    )}

                    {/* Latest Posts */}
                    <section>
                        <div className="section-title">
                            <h2>Latest Posts</h2>
                        </div>
                        {isLoading ? (
                            <div className="spinner" style={{ margin: '4rem auto' }} />
                        ) : latest.length === 0 ? (
                            <div className="empty-state">
                                <span>✍️</span>
                                <h3>No blog posts yet</h3>
                                <p>Share your thoughts and analysis!</p>
                                <Link to="/dashboard/editor" className="btn btn-primary">Write a blog post</Link>
                            </div>
                        ) : (
                            <motion.div className="grid-3" layout>
                                {latest.map((article, i) => (
                                    <motion.div key={article.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.06 }}>
                                        <ArticleCard article={article} />
                                    </motion.div>
                                ))}
                            </motion.div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}
