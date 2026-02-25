import React from 'react';

export default function ContactPage() {
    return (
        <div className="page-enter" style={{ paddingTop: 'var(--navbar-height)' }}>
            <div className="container" style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '800px' }}>
                <h1 style={{ marginBottom: '2rem' }}>Contact Us</h1>
                <div className="content" style={{ color: 'var(--color-text-secondary)', lineHeight: '1.8' }}>
                    <p style={{ marginBottom: '1.5rem' }}>
                        We'd love to hear from you! Whether you have a question, feedback, or a story tip, our team is ready to listen.
                    </p>
                    <div style={{ background: 'var(--color-surface)', padding: '2rem', borderRadius: '8px', marginTop: '2rem' }}>
                        <h3 style={{ marginBottom: '1rem', color: 'var(--color-text)' }}>Get in Touch</h3>
                        <p style={{ marginBottom: '0.5rem' }}><strong>Email:</strong> contact@charger.blog</p>
                        <p style={{ marginBottom: '0.5rem' }}><strong>Phone:</strong> +1 (555) 123-4567</p>
                        <p><strong>Address:</strong> 123 Journalism Way, Suite 400, New York, NY 10001</p>
                    </div>
                </div>
            </div>
        </div >
    );
}
