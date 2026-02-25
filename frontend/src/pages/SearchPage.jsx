import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import ArticleCard from '../components/ArticleCard';
import { articlesAPI } from '../api/client';
import '../components/ArticleCard.css';

export default function SearchPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const querySlug = searchParams.get('q') || '';
    const [input, setInput] = useState(querySlug);

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (input.trim()) {
                setSearchParams({ q: input.trim() }, { replace: true });
            } else {
                setSearchParams({}, { replace: true });
            }
        }, 300); // 300ms debounce
        return () => clearTimeout(timeout);
    }, [input, setSearchParams]);

    const { data, isLoading, isFetching } = useQuery({
        queryKey: ['search', input],
        queryFn: () => articlesAPI.list({ q: input, limit: 20 }),
        select: d => d.data,
        enabled: input.trim().length > 0,
    });

    const articles = data?.articles || [];

    return (
        <div className="page-enter" style={{ paddingTop: 'var(--navbar-height)' }}>
            <div className="container" style={{ paddingTop: '3rem', paddingBottom: '4rem', maxWidth: '900px' }}>
                <h1 style={{ marginBottom: '1.5rem' }}>Search</h1>

                {/* Search bar */}
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2.5rem' }}>
                    <input
                        className="input"
                        style={{ flex: 1, fontSize: '1.05rem' }}
                        placeholder="Search articles…"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        autoFocus
                    />
                </div>

                {/* Results */}
                {!input.trim() && (
                    <div className="empty-state">
                        <span>🔍</span>
                        <h3>What are you looking for?</h3>
                        <p>Type a keyword above.</p>
                    </div>
                )}

                {input.trim() && isLoading && <div className="spinner" style={{ margin: '4rem auto' }} />}

                {input.trim() && !isLoading && articles.length === 0 && (
                    <div className="empty-state">
                        <span>😔</span>
                        <h3>No results for "{input}"</h3>
                        <p>Try a different keyword.</p>
                    </div>
                )}

                {articles.length > 0 && (
                    <>
                        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
                            {isFetching ? 'Searching…' : `${data.total} result${data.total !== 1 ? 's' : ''} for "${input}"`}
                        </p>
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
                    </>
                )}
            </div>
        </div>
    );
}
