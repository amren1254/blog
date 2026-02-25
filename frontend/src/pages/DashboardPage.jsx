import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { articlesAPI } from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import ArticleCard from '../components/ArticleCard';

export default function DashboardPage() {
    const { user, isAdmin, isAuthor } = useAuth();
    const { data: myArticles, isLoading } = useQuery({
        queryKey: ['my-articles', user?.username],
        queryFn: () => articlesAPI.list({ limit: 50, status: 'published', author: user?.username }),
        select: d => d.data?.articles || [],
        enabled: !!user?.username,
    });
    const { data: draftArticles } = useQuery({
        queryKey: ['draft-articles', user?.username],
        queryFn: () => articlesAPI.list({ limit: 50, status: 'draft', author: user?.username }),
        select: d => d.data?.articles || [],
        enabled: !!user?.username,
    });



    if (!user) return (
        <div className="container" style={{ paddingTop: '8rem', textAlign: 'center' }}>
            <h2>Please login to access the dashboard.</h2>
            <Link to="/login" className="btn btn-primary" style={{ marginTop: '1rem' }}>Login</Link>
        </div>
    );

    return (
        <div className="page-enter" style={{ paddingTop: 'var(--navbar-height)' }}>
            <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
                {/* Header */}
                <div className="dashboard-header">
                    <div>
                        <h1>Dashboard</h1>
                        <p style={{ color: 'var(--color-text-muted)' }}>
                            Welcome back, <strong>{user.full_name || user.username}</strong>
                            <span className="badge badge-gold" style={{ marginLeft: 8 }}>{user.role}</span>
                        </p>
                    </div>
                    {isAuthor && (
                        <Link to="/dashboard/editor" className="btn btn-primary">+ New Post</Link>
                    )}
                </div>

                {/* Stats */}
                <div className="dashboard-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                    {[
                        { label: 'Published Posts', value: myArticles.length, icon: '📝' },
                        { label: 'Drafts', value: draftArticles.length, icon: '✍️' },
                    ].map(stat => (
                        <div key={stat.label} className="stat-card">
                            <span className="stat-icon">{stat.icon}</span>
                            <div>
                                <div className="stat-value">{stat.value}</div>
                                <div className="stat-label">{stat.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Drafts */}
                {draftArticles.length > 0 && (
                    <section style={{ marginBottom: '2.5rem' }}>
                        <div className="section-title">
                            <h2>Drafts</h2>
                        </div>
                        <div className="grid-3">
                            {draftArticles.map(a => <ArticleCard key={a.id} article={a} />)}
                        </div>
                    </section>
                )}

                {/* Published Posts */}
                <section>
                    <div className="section-title"><h2>Published Posts</h2></div>
                    {isLoading ? <div className="spinner" /> : (
                        myArticles.length === 0 ? (
                            <div className="empty-state">
                                <span>📝</span>
                                <h3>No published posts yet</h3>
                                {isAuthor && (
                                    <Link to="/dashboard/editor" className="btn btn-primary">Write your first post</Link>
                                )}
                            </div>
                        ) : (
                            <div className="grid-3">
                                {myArticles.map(a => <ArticleCard key={a.id} article={a} />)}
                            </div>
                        )
                    )}
                </section>
            </div>
        </div>
    );
}
