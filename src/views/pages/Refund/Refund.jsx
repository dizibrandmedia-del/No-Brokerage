// src/views/pages/Refund/Refund.jsx
import React from 'react';
import { useSiteSettings } from '../../../controllers/context/SiteSettingsContext';

const Refund = () => {
  const { phoneDisplay, supportEmail } = useSiteSettings();
  return (
    <div className="refund-page" style={{ background: 'var(--bg-main)', minHeight: '100vh' }}>
      <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0f172a 100%)', color: 'white', padding: '5rem 0 4rem 0', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '2.8rem', fontWeight: '700', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>REFUND & CANCELLATION POLICY</h1>
          <p style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.85)', maxWidth: '650px', margin: '0 auto' }}>
            Guidelines regarding free services, paid promotions, and cancellation requests on No Brokerage.
          </p>
        </div>
      </div>

      <div className="container section-padding" style={{ maxWidth: '900px', margin: '0 auto', fontSize: '1.05rem', lineHeight: '1.8' }}>
        <div style={{ background: 'var(--surface)', padding: '3rem', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-color)' }}>
          
          <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <li>
              <strong>Free Services:</strong> Free services are non-refundable.
            </li>
            <li>
              <strong>Paid Promotions & Subscriptions:</strong> Paid promotional services, featured listings, advertisements, or subscriptions are generally non-refundable once activated, unless otherwise stated.
            </li>
            <li>
              <strong>Review Process:</strong> Refund requests, where applicable, will be reviewed individually by our management team.
            </li>
            <li>
              <strong>Cancellation Requests:</strong> Cancellation requests must be submitted through our official support channels via email or phone.
            </li>
          </ul>

          <div style={{ background: 'var(--bg-main)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', marginTop: '2.5rem' }}>
            <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-main)', fontSize: '1.1rem' }}>Support Channels</h4>
            <p style={{ margin: 0, color: 'var(--text-muted)' }}>Email: <strong>{supportEmail}</strong> | Phone: <strong>{phoneDisplay}</strong></p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Refund;
