import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ArticleCard from '../components/ArticleCard';
import { articlesAPI, categoriesAPI } from '../api/client';
import '../components/ArticleCard.css';

export default function HomePage() {
    const { data: featuredData } = useQuery({
        queryKey: ['articles', 'featured'],
        queryFn: () => articlesAPI.list({ featured: true, limit: 1 }),
        select: d => d.data,
    });

    const { data: latestData } = useQuery({
        queryKey: ['articles', 'latest'],
        queryFn: () => articlesAPI.list({ limit: 8 }),
        select: d => d.data,
    });

    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: () => categoriesAPI.list(),
        select: d => d.data,
    });

    const featured = featuredData?.articles?.[0];
    const latest = latestData?.articles || [];

    return (
        <div className="page-enter">
            <main style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-3xl)' }}>
                <div className="container">
                    {/* Hero / Featured */}
                    {featured && (
                        <section style={{ marginBottom: 'var(--space-3xl)' }}>
                            <div className="section-title">
                                <h2>Featured Story</h2>
                            </div>
                            <ArticleCard article={featured} featured={true} />
                        </section>
                    )}

                    {/* Category Pills */}
                    {categories?.length > 0 && (
                        <section style={{ marginBottom: 'var(--space-2xl)' }}>
                            <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                                <Link to="/blog" className="cat-pill cat-pill--all">All</Link>
                                {categories.map(cat => (
                                    <Link key={cat.id} to={`/category/${cat.slug}`}
                                        className="cat-pill"
                                        style={{ borderColor: cat.color, color: cat.color }}>
                                        {cat.name}
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Latest Articles */}
                    <section>
                        <div className="section-title">
                            <h2>Latest Stories</h2>
                        </div>
                        {latest.length === 0 ? (
                            <div className="empty-state">
                                <span>📰</span>
                                <h3>No articles yet</h3>
                                <p>Be the first to publish a story!</p>
                                <Link to="/dashboard/editor" className="btn btn-primary">Write your first article</Link>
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
