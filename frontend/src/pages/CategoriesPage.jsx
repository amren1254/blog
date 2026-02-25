import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import ArticleCard from '../components/ArticleCard';
import { articlesAPI, categoriesAPI } from '../api/client';
import '../components/ArticleCard.css';

export default function CategoriesPage() {
    const { slug } = useParams(); // present when routed as /category/:slug
    const [activeSlug, setActiveSlug] = useState(slug || '');

    const { data: categories = [] } = useQuery({
        queryKey: ['categories'],
        queryFn: () => categoriesAPI.list(),
        select: d => d.data,
    });

    const { data, isLoading } = useQuery({
        queryKey: ['articles', 'category', activeSlug],
        queryFn: () => articlesAPI.list({ category: activeSlug || undefined, limit: 24 }),
        select: d => d.data,
    });

    const articles = data?.articles || [];
    const activeCategory = categories.find(c => c.slug === activeSlug);

    return (
        <div className="page-enter" style={{ paddingTop: 'var(--navbar-height)' }}>
            <div className="container" style={{ paddingTop: '3rem', paddingBottom: '4rem' }}>
                <h1 style={{ marginBottom: '0.5rem' }}>Topics</h1>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
                    Browse articles by category
                </p>

                {/* Category pills */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
                    <button
                        className={`cat-pill ${activeSlug === '' ? 'cat-pill--all' : ''}`}
                        style={{ cursor: 'pointer', border: 'none', background: 'none' }}
                        onClick={() => setActiveSlug('')}
                    >
                        All
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            className="cat-pill"
                            style={{
                                cursor: 'pointer', border: 'none', background: 'none',
                                borderColor: cat.color,
                                color: activeSlug === cat.slug ? '#fff' : cat.color,
                                backgroundColor: activeSlug === cat.slug ? cat.color : 'transparent',
                            }}
                            onClick={() => setActiveSlug(cat.slug)}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>

                {/* Heading */}
                {activeCategory && (
                    <div className="section-title" style={{ marginBottom: '1.5rem' }}>
                        <h2 style={{ color: activeCategory.color }}>{activeCategory.name}</h2>
                    </div>
                )}

                {/* Articles */}
                {isLoading ? (
                    <div className="spinner" style={{ margin: '4rem auto' }} />
                ) : articles.length === 0 ? (
                    <div className="empty-state">
                        <span>📭</span>
                        <h3>No articles here yet</h3>
                        <Link to="/dashboard/editor" className="btn btn-primary">Write one</Link>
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
