// src/views/pages/DeleteAccount/DeleteAccount.jsx
import React from 'react';
import { useSiteSettings } from '../../../controllers/context/SiteSettingsContext';

const DeleteAccount = () => {
  const { supportEmail, phoneDisplay } = useSiteSettings();

  return (
    <div className="delete-account-page" style={{ background: 'var(--bg-main)', minHeight: '100vh' }}>
      <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0f172a 100%)', color: 'white', padding: '5rem 0 4rem 0', textAlign: 'center' }}>
        <div className="container">
          <h1 style={{ fontSize: '2.8rem', fontWeight: '700', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            DELETE YOUR ACCOUNT
          </h1>
          <p style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.85)', maxWidth: '650px', margin: '0 auto' }}>
            Request permanent deletion of your No Brokerage account and associated personal data.
          </p>
        </div>
      </div>

      <div className="container section-padding" style={{ maxWidth: '900px', margin: '0 auto', fontSize: '1.05rem', lineHeight: '1.8' }}>
        <div style={{ background: 'var(--surface)', padding: '3rem', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-color)' }}>
          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '2px solid var(--accent)', paddingBottom: '0.5rem', display: 'inline-block' }}>
              How to request account deletion
            </h2>
            <ol style={{ paddingLeft: '1.5rem', color: 'var(--text-muted)' }}>
              <li style={{ marginBottom: '0.5rem' }}>Email us from the same email address linked to your No Brokerage account.</li>
              <li style={{ marginBottom: '0.5rem' }}>Use subject line: <strong>Account Deletion Request</strong>.</li>
              <li style={{ marginBottom: '0.5rem' }}>Include your full name and registered phone number (if any).</li>
              <li style={{ marginBottom: '0.5rem' }}>We will verify your request and delete your account within <strong>7 business days</strong>.</li>
            </ol>
            <div style={{ background: 'var(--bg-main)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginTop: '1rem' }}>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                Email:{' '}
                <a href={`mailto:${supportEmail}?subject=Account%20Deletion%20Request`} style={{ color: 'var(--text-main)', fontWeight: 700 }}>
                  {supportEmail}
                </a>
              </p>
              <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)' }}>
                Phone: <strong>{phoneDisplay}</strong>
              </p>
            </div>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '2px solid var(--accent)', paddingBottom: '0.5rem', display: 'inline-block' }}>
              What data is deleted
            </h2>
            <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-muted)' }}>
              <li style={{ marginBottom: '0.5rem' }}>Account profile details (name, email, phone)</li>
              <li style={{ marginBottom: '0.5rem' }}>Login credentials and authentication data</li>
              <li style={{ marginBottom: '0.5rem' }}>Saved preferences and in-app account settings</li>
              <li style={{ marginBottom: '0.5rem' }}>Your property listings and related media you uploaded (where applicable)</li>
            </ul>
          </section>

          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '2px solid var(--accent)', paddingBottom: '0.5rem', display: 'inline-block' }}>
              What data may be retained
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>
              We may retain limited information only when required for legal, security, fraud-prevention, or accounting purposes
              (for example, records of completed transactions or support correspondence). Retained data is kept only as long as
              necessary and is not used for marketing.
            </p>
          </section>

          <section style={{ marginBottom: '1rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '2px solid var(--accent)', paddingBottom: '0.5rem', display: 'inline-block' }}>
              In-app option
            </h2>
            <p style={{ color: 'var(--text-muted)' }}>
              You can also request deletion from the No Brokerage mobile app under <strong>Account Settings → Delete Account</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccount;
