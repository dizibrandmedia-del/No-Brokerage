// src/views/pages/Disclaimer/Disclaimer.jsx
import React from 'react';
import { useSiteSettings } from '../../../controllers/context/SiteSettingsContext';

const Disclaimer = () => {
  const { phoneDisplay, supportEmail } = useSiteSettings();
  return (
    <div className="disclaimer-page" style={{ background: 'var(--bg-main)', minHeight: '100vh' }}>
      <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0f172a 100%)', color: 'white', padding: '5rem 0 4rem 0', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '2.8rem', fontWeight: '700', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>DISCLAIMER</h1>
          <p style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.85)', maxWidth: '650px', margin: '0 auto' }}>
            Important platform information and legal notice for users of No Brokerage.
          </p>
        </div>
      </div>

      <div className="container section-padding" style={{ maxWidth: '900px', margin: '0 auto', fontSize: '1.05rem', lineHeight: '1.8' }}>
        <div style={{ background: 'var(--surface)', padding: '3rem', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-color)' }}>
          
          <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <li>
              No Brokerage acts as a real estate marketplace connecting buyers, sellers, landlords, tenants, builders, and service providers.
            </li>
            <li>
              We do not own, buy, or sell the listed properties unless explicitly stated.
            </li>
            <li>
              Users are responsible for verifying ownership, pricing, legal documents, approvals, and all property information before completing any transaction.
            </li>
            <li>
              No Brokerage shall not be liable for any direct or indirect loss arising from property transactions conducted through the platform.
            </li>
          </ul>

          <div style={{ background: 'var(--bg-main)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', marginTop: '2.5rem' }}>
            <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)', fontSize: '1.1rem' }}>Questions or Legal Inquiries?</h4>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>Email: <strong>{supportEmail}</strong> | Phone: <strong>{phoneDisplay}</strong></p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Disclaimer;
