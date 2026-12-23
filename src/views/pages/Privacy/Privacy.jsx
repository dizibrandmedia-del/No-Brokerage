// src/views/pages/Privacy/Privacy.jsx
import React from 'react';
import { useSiteSettings } from '../../../controllers/context/SiteSettingsContext';

const Privacy = () => {
  const { phoneDisplay, supportEmail } = useSiteSettings();
  return (
    <div className="privacy-page" style={{ background: 'var(--bg-main)', minHeight: '100vh' }}>
      <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0f172a 100%)', color: 'white', padding: '5rem 0 4rem 0', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '2.8rem', fontWeight: '700', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>PRIVACY POLICY</h1>
          <p style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.85)', maxWidth: '650px', margin: '0 auto' }}>
            No Brokerage respects your privacy and is committed to protecting your personal information.
          </p>
          <div style={{ marginTop: '1.5rem', display: 'inline-block', background: 'rgba(255,255,255,0.1)', padding: '0.4rem 1.2rem', borderRadius: '20px', fontSize: '0.9rem', color: '#cbd5e1' }}>
            Effective Date: July 2026
          </div>
        </div>
      </div>

      <div className="container section-padding" style={{ maxWidth: '900px', margin: '0 auto', fontSize: '1.05rem', lineHeight: '1.8' }}>
        <div style={{ background: 'var(--surface)', padding: '3rem', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-color)' }}>
          
          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '2px solid var(--accent)', paddingBottom: '0.5rem', display: 'inline-block' }}>
              Information We Collect
            </h2>
            <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-muted)' }}>
              <li style={{ marginBottom: '0.5rem' }}>Name</li>
              <li style={{ marginBottom: '0.5rem' }}>Mobile Number</li>
              <li style={{ marginBottom: '0.5rem' }}>Email Address</li>
              <li style={{ marginBottom: '0.5rem' }}>Property Details</li>
              <li style={{ marginBottom: '0.5rem' }}>Property Images & Videos</li>
              <li style={{ marginBottom: '0.5rem' }}>Location Information</li>
              <li style={{ marginBottom: '0.5rem' }}>Device Information</li>
              <li style={{ marginBottom: '0.5rem' }}>IP Address</li>
            </ul>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '2px solid var(--accent)', paddingBottom: '0.5rem', display: 'inline-block' }}>
              How We Use Information
            </h2>
            <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-muted)' }}>
              <li style={{ marginBottom: '0.5rem' }}>Create user accounts</li>
              <li style={{ marginBottom: '0.5rem' }}>Publish property listings</li>
              <li style={{ marginBottom: '0.5rem' }}>Connect buyers and sellers</li>
              <li style={{ marginBottom: '0.5rem' }}>Customer support</li>
              <li style={{ marginBottom: '0.5rem' }}>Improve our platform</li>
              <li style={{ marginBottom: '0.5rem' }}>Prevent fraud and misuse</li>
            </ul>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '2px solid var(--accent)', paddingBottom: '0.5rem', display: 'inline-block' }}>
              Information Sharing
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              We do not sell or rent your personal information.
            </p>
            <p style={{ color: 'var(--text-muted)' }}>
              Information may be shared only when necessary to provide services or when required by law.
            </p>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '2px solid var(--accent)', paddingBottom: '0.5rem', display: 'inline-block' }}>
              Security
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>
              We use reasonable security measures to protect user information.
            </p>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '2px solid var(--accent)', paddingBottom: '0.5rem', display: 'inline-block' }}>
              Cookies
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>
              We may use cookies to improve website performance and user experience.
            </p>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '2px solid var(--accent)', paddingBottom: '0.5rem', display: 'inline-block' }}>
              Changes
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>
              This policy may be updated periodically.
            </p>
          </section>

          <section style={{ marginBottom: '1rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '2px solid var(--accent)', paddingBottom: '0.5rem', display: 'inline-block' }}>
              Contact
            </h2>
            <div style={{ background: 'var(--bg-main)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginTop: '0.5rem' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>Email: <strong>{supportEmail}</strong></p>
              <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)' }}>Phone: <strong>{phoneDisplay}</strong></p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default Privacy;
