// src/views/pages/Terms/Terms.jsx
import React from 'react';
import { useSiteSettings } from '../../../controllers/context/SiteSettingsContext';

const Terms = () => {
  const { phoneDisplay, supportEmail } = useSiteSettings();
  return (
    <div className="terms-page" style={{ background: 'var(--bg-main)', minHeight: '100vh' }}>
      <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0f172a 100%)', color: 'white', padding: '5rem 0 4rem 0', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '2.8rem', fontWeight: '700', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>TERMS & CONDITIONS</h1>
          <p style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.85)', maxWidth: '650px', margin: '0 auto' }}>
            By using No Brokerage, you agree to these Terms & Conditions.
          </p>
        </div>
      </div>

      <div className="container section-padding" style={{ maxWidth: '900px', margin: '0 auto', fontSize: '1.05rem', lineHeight: '1.8' }}>
        <div style={{ background: 'var(--surface)', padding: '3rem', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-color)' }}>
          
          <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <li>Users must provide accurate information.</li>
            <li>Property owners are responsible for their listings.</li>
            <li>False or misleading listings may be removed.</li>
            <li>Users must not upload illegal, offensive, or copyrighted content without authorization.</li>
            <li>No Brokerage may suspend or terminate accounts that violate platform rules.</li>
            <li>We do not guarantee the sale, purchase, or rental of any property.</li>
            <li>Users should independently verify all property details before making decisions.</li>
            <li>No Brokerage reserves the right to modify platform features and policies at any time.</li>
          </ul>

          <div style={{ background: 'var(--bg-main)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', marginTop: '2.5rem' }}>
            <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)', fontSize: '1.1rem' }}>Contact & Support</h4>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>Email: <strong>{supportEmail}</strong> | Phone: <strong>{phoneDisplay}</strong></p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Terms;
