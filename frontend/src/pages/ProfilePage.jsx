import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProfilePage() {
    const { user, logout, isAuthor, isAdmin } = useAuth();

    if (!user) return <Navigate to="/login" replace />;

    const initials = (user.full_name || user.username || '?')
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
            <div className="container" style={{ paddingTop: '3rem', paddingBottom: '4rem', maxWidth: '640px' }}>

                {/* Avatar + name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div className="author-avatar-lg" style={{ width: 80, height: 80, fontSize: '2rem', flexShrink: 0 }}>
                        {user.avatar_url
                            ? <img src={user.avatar_url} alt={user.username} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : <span>{initials}</span>
                        }
                    </div>
                    <div>
                        <h1 style={{ margin: 0 }}>{user.full_name || user.username}</h1>
                        <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-muted)' }}>@{user.username}</p>
                        <span className="badge" style={{
                            marginTop: '0.4rem',
                            display: 'inline-block',
                            background: roleColors[user.role] || 'var(--color-text-muted)',
                            color: '#fff',
                            padding: '0.2rem 0.6rem',
                            borderRadius: 4,
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                        }}>
                            {user.role}
                        </span>
                    </div>
                </div>

                {/* Info card */}
                <div className="editor-sidebar-card" style={{ marginBottom: '1.5rem' }}>
                    <h4 style={{ marginBottom: '1rem' }}>Account Info</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <tbody>
                            {[
                                ['Email', user.email],
                                ['Username', user.username],
                                ['Full Name', user.full_name || '—'],
                                ['Bio', user.bio || '—'],
                            ].map(([label, value]) => (
                                <tr key={label} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                    <td style={{ padding: '0.6rem 0', color: 'var(--color-text-muted)', width: '35%', fontSize: '0.875rem' }}>{label}</td>
                                    <td style={{ padding: '0.6rem 0', fontWeight: 500 }}>{value}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Quick links */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {isAuthor && (
                        <>
                            <Link to="/dashboard" className="btn btn-primary">My Dashboard</Link>
                            <Link to="/dashboard/editor" className="btn btn-accent">+ Write Article</Link>
                        </>
                    )}
                    {isAdmin && (
                        <span className="badge badge-gold" style={{ padding: '0.5rem 0.75rem', borderRadius: 6 }}>
                            Admin Access
                        </span>
                    )}
                    <button
                        className="btn btn-ghost"
                        style={{ marginLeft: 'auto', color: 'var(--color-accent)' }}
                        onClick={logout}
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
}
