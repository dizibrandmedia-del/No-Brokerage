// src/views/pages/AdminDashboard/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getLeads, updateLeadStatus } from '../../../controllers/services/leadService';
import { LEAD_STATUS } from '../../../models/leadTypes';
import { supabase } from '../../../controllers/services/supabase';
import { ADMIN_PANEL_URL } from '../../../controllers/utils/adminPanel';

const AdminDashboard = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  // Leads hold names and phone numbers: this page is for administrators only.
  const [allowed, setAllowed] = useState(null);

  const fetchLeads = async () => {
    setLoading(true);
    const data = await getLeads();
    setLeads(data);
    setLoading(false);
  };

  // /admin on the website is a shortcut to the real admin panel.
  useEffect(() => {
    if (ADMIN_PANEL_URL) window.location.replace(ADMIN_PANEL_URL);
  }, []);

  useEffect(() => {
    if (ADMIN_PANEL_URL) return undefined;
    let cancelled = false;
    supabase.rpc('is_admin').then(({ data }) => {
      if (cancelled) return;
      const isAdmin = data === true;
      setAllowed(isAdmin);
      if (isAdmin) fetchLeads();
      else setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    const res = await updateLeadStatus(id, newStatus);
    if (res.success) {
      setLeads((prev) =>
        prev.map((lead) => (lead.id === id ? { ...lead, status: newStatus } : lead))
      );
    } else {
      alert('Failed to update status in Supabase.');
    }
  };

  if (ADMIN_PANEL_URL) {
    return (
      <div className="container section-padding" style={{ minHeight: '80vh', marginTop: '40px' }}>
        <p className="text-muted">
          Opening the admin panel… If nothing happens, <a href={ADMIN_PANEL_URL}>continue to the admin panel</a>.
        </p>
      </div>
    );
  }

  if (allowed === false) {
    return (
      <div className="container section-padding" style={{ minHeight: '80vh', marginTop: '40px' }}>
        <h1 className="text-2xl font-bold mb-6 text-primary">Not available</h1>
        <p className="text-muted">This page is only available to administrators. Leads are managed in the admin panel.</p>
      </div>
    );
  }

  return (
    <div className="container section-padding" style={{ minHeight: '80vh', marginTop: '40px' }}>
      <motion.h1
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-2xl font-bold mb-6 text-primary"
      >
        Admin Dashboard - Leads
      </motion.h1>

      {loading ? (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="skeleton-shimmer"
              style={{ height: '60px', borderRadius: 'var(--radius-md)' }}
            />
          ))}
        </div>
      ) : leads.length === 0 ? (
        <p className="text-muted">No leads generated yet. Visit the home page to trigger the popup.</p>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass"
          style={{ overflowX: 'auto', borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--primary)', color: 'white' }}>
                <th style={{ padding: '1rem' }}>Date</th>
                <th style={{ padding: '1rem' }}>Name</th>
                <th style={{ padding: '1rem' }}>Mobile</th>
                <th style={{ padding: '1rem' }}>City</th>
                <th style={{ padding: '1rem' }}>Requirement</th>
                <th style={{ padding: '1rem' }}>Source</th>
                <th style={{ padding: '1rem' }}>Type</th>
                <th style={{ padding: '1rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {leads.map((lead, idx) => (
                  <motion.tr
                    key={lead.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    style={{ borderBottom: '1px solid var(--border)' }}
                    whileHover={{ backgroundColor: 'rgba(0,0,0,0.02)' }}
                  >
                    <td style={{ padding: '1rem' }}>
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '1rem', fontWeight: '500' }}>{lead.name}</td>
                    <td style={{ padding: '1rem' }}>{lead.mobile}</td>
                    <td style={{ padding: '1rem' }}>{lead.city}</td>
                    <td style={{ padding: '1rem' }}>{lead.requirement || '-'}</td>
                    <td style={{ padding: '1rem' }}>
                      <span
                        style={{
                          fontSize: '0.8rem',
                          padding: '0.2rem 0.5rem',
                          background: 'var(--border)',
                          borderRadius: '4px',
                        }}
                      >
                        {lead.source}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span
                        style={{
                          fontSize: '0.8rem',
                          padding: '0.2rem 0.5rem',
                          background: 'rgba(185, 28, 28, 0.15)',
                          color: 'var(--accent)',
                          borderRadius: '4px',
                          fontWeight: '600',
                        }}
                      >
                        {lead.type}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                        style={{
                          padding: '0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border)',
                          background: 'var(--surface)',
                          color: 'var(--text-main)',
                        }}
                      >
                        {Object.values(LEAD_STATUS).map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboard;
