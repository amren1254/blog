import React from 'react';

export default function AboutPage() {
    return (
        <div className="page-enter" style={{ paddingTop: 'var(--navbar-height)' }}>
            <div className="container" style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '800px' }}>
                <h1 style={{ marginBottom: '2rem' }}>About Us</h1>
                <div className="content" style={{ color: 'var(--color-text-secondary)', lineHeight: '1.8' }}>
                    <p style={{ marginBottom: '1.5rem' }}>
                        Welcome to Charger, your go-to source for insightful analysis and thought-provoking stories.
                    </p>
                    <p style={{ marginBottom: '1.5rem' }}>
                        Our mission is to deliver high-quality journalism that empowers our readers with the information they need to navigate the world. We believe in the power of truth, transparency, and independent reporting.
                    </p>
                    <p>
                        Founded by a team of passionate writers and tech enthusiasts, Charger aims to bridge the gap between traditional media and modern digital experiences.
                    </p>
                </div>
            </div >
        </div >
    );
}
