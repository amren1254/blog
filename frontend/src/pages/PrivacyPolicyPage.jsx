import React from 'react';

export default function PrivacyPolicyPage() {
    return (
        <div className="page-enter" style={{ paddingTop: 'var(--navbar-height)' }}>
            <div className="container" style={{ paddingTop: '4rem', paddingBottom: '4rem', maxWidth: '800px' }}>
                <h1 style={{ marginBottom: '2rem' }}>Privacy Policy</h1>
                <div className="content" style={{ color: 'var(--color-text-secondary)', lineHeight: '1.8' }}>
                    <p style={{ marginBottom: '1.5rem' }}>
                        At Charger, we take your privacy seriously. This Privacy Policy outlines how we collect, use, and protect your personal information when you use our website and services.
                    </p>
                    <h3 style={{ marginBottom: '1rem', color: 'var(--color-text)', marginTop: '2rem' }}>Information We Collect</h3>
                    <p style={{ marginBottom: '1.5rem' }}>
                        We collect information you provide directly to us, such as when you create an account, subscribe to our newsletter, or contact us for support. This may include your name, email address, and any other information you choose to provide.
                    </p>
                    <h3 style={{ marginBottom: '1rem', color: 'var(--color-text)' }}>How We Use Your Information</h3>
                    <p style={{ marginBottom: '1.5rem' }}>
                        We use the information we collect to operate, maintain, and improve our services, communicate with you, and personalize your experience. We do not sell your personal information to third parties.
                    </p>
                    <p>
                        If you have any questions about our Privacy Policy, please contact us.
                    </p>
                </div>
            </div>
        </div>
    );
}
