import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Footer() {
    const { user } = useAuth();
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer__grid">
                    <div className="footer__brand">
                        <Link to="/" className="footer__logo">
                            <span>⚡</span> CHARGER
                        </Link>
                        <p>Your go-to source for insightful analysis and thought-provoking stories.</p>
                        <div className="footer__social">
                            <a href="#" aria-label="Twitter">𝕏</a>
                            <a href="#" aria-label="Instagram">📸</a>
                            <a href="#" aria-label="LinkedIn">in</a>
                        </div>
                    </div>
                    <div>
                        <h4>Navigate</h4>
                        <ul>
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/blog">Blog</Link></li>
                            <li><Link to="/categories">All Topics</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4>Account</h4>
                        <ul>
                            {!user && <li><Link to="/login">Login</Link></li>}
                            {!user && <li><Link to="/register">Register</Link></li>}
                            <li><Link to="/dashboard">Dashboard</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4>About</h4>
                        <ul>
                            <li><Link to="/about">About Us</Link></li>
                            <li><Link to="/contact">Contact</Link></li>
                            <li><Link to="/privacy">Privacy Policy</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="footer__bottom">
                    <p>© {new Date().getFullYear()} Charger. All rights reserved.</p>
                    <p>Built with ⚡ passion for storytelling</p>
                </div>
            </div>
        </footer>
    );
}
