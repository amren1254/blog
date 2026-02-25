import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

export default function Navbar() {
    const { user, logout, isAuthor } = useAuth();
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
            <div className="container navbar__inner">
                {/* Logo */}
                <Link to="/" className="navbar__logo">
                    <span className="navbar__logo-icon">⚡</span>
                    <span className="navbar__logo-text">CHARGER</span>
                </Link>

                {/* Desktop nav */}
                <nav className="navbar__links">
                    <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Home</NavLink>
                    <NavLink to="/blog" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Blog</NavLink>
                    <NavLink to="/categories" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Topics</NavLink>
                </nav>

                {/* Right side */}
                <div className="navbar__actions">
                    <Link to="/search" className="navbar__search-btn" aria-label="Search">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                    </Link>

                    {user ? (
                        <div className="navbar__user">
                            {isAuthor && (
                                <Link to="/dashboard/editor" className="btn btn-sm btn-accent">+ Write</Link>
                            )}
                            <div className="navbar__avatar" onClick={() => setMenuOpen(!menuOpen)}>
                                {user.avatar_url
                                    ? <img src={user.avatar_url} alt={user.username} />
                                    : <span>{user.username?.charAt(0).toUpperCase()}</span>
                                }
                            </div>
                            <AnimatePresence>
                                {menuOpen && (
                                    <motion.div className="navbar__dropdown"
                                        initial={{ opacity: 0, y: -8, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: -8, scale: 0.95 }}
                                        transition={{ duration: 0.15 }}>
                                        <div className="dropdown-user">
                                            <strong>{user.full_name || user.username}</strong>
                                            <span className="badge badge-muted">{user.role}</span>
                                        </div>
                                        <hr className="dropdown-divider" />
                                        {isAuthor && <Link to="/dashboard" className="dropdown-item">Dashboard</Link>}
                                        <Link to="/profile" className="dropdown-item">Profile</Link>
                                        <button onClick={handleLogout} className="dropdown-item dropdown-item--danger">Sign out</button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="navbar__auth">
                            <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
                            <Link to="/register" className="btn btn-primary btn-sm">Join Free</Link>
                        </div>
                    )}

                    {/* Mobile hamburger */}
                    <button className="navbar__hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
                        <span /><span /><span />
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {menuOpen && (
                    <motion.nav className="navbar__mobile-menu"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}>
                        <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
                        <Link to="/blog" onClick={() => setMenuOpen(false)}>Blog</Link>
                        <Link to="/categories" onClick={() => setMenuOpen(false)}>Topics</Link>
                        {!user && <>
                            <Link to="/login" onClick={() => setMenuOpen(false)} className="btn btn-ghost">Login</Link>
                            <Link to="/register" onClick={() => setMenuOpen(false)} className="btn btn-primary">Join Free</Link>
                        </>}
                    </motion.nav>
                )}
            </AnimatePresence>
        </header>
    );
}
