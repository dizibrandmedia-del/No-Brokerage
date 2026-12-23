import React, { useEffect, useState } from 'react';
import { partnerPortalService } from '../../services/partnerPortalService';

const PartnerPortal = () => {
  const [loading, setLoading] = useState(true);
  const [account, setAccount] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [edit, setEdit] = useState({});

  const refresh = async () => {
    setLoading(true);
    const acc = await partnerPortalService.getMyPartnerAccount();
    setAccount(acc.data || null);
    if (acc.data) {
      const q = await partnerPortalService.getAssignedQuotations();
      setQuotes(q.data || []);
    } else {
      setQuotes([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const saveQuote = async (quoteId) => {
    setSavingId(quoteId);
    try {
      const payload = edit[quoteId] || {};
      const { error } = await partnerPortalService.updateMyQuotation(quoteId, {
        price: payload.price === '' || payload.price == null ? null : Number(payload.price),
        taxes: payload.taxes === '' || payload.taxes == null ? null : Number(payload.taxes),
        timeline: payload.timeline || null,
        scope: payload.scope || null,
        terms: payload.terms || null,
        status: 'Received'
      });
      if (error) throw error;
      await refresh();
    } catch (err) {
      alert(err.message || 'Could not update quotation');
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return <div className="page-body"><div className="skeleton" style={{ height: 280 }} /></div>;
  }

  if (!account) {
    return (
      <div className="page-body">
        <h1 className="page-title">Partner Portal</h1>
        <p className="page-subtitle">
          This login is not linked to a partner account. Ask Super Admin to link your user to a partner.
        </p>
      </div>
    );
  }

  return (
    <div className="page-body">
      <h1 className="page-title">{account.partner?.company_name || 'Partner Portal'}</h1>
      <p className="page-subtitle">
        You only see enquiries/quotations assigned to you. Internal CRM notes and commissions are hidden.
      </p>

      <div className="table-container">
        <table className="premium-table">
          <thead>
            <tr>
              <th>Enquiry</th>
              <th>Requirement</th>
              <th>Your quote</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {quotes.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                  No assigned quotation requests yet.
                </td>
              </tr>
            ) : quotes.map((q) => {
              const draft = edit[q.id] || {
                price: q.price ?? '',
                taxes: q.taxes ?? '',
                timeline: q.timeline || '',
                scope: q.scope || '',
                terms: q.terms || ''
              };
              return (
                <tr key={q.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{q.lead?.enquiry_code || '—'}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{q.lead?.city}</div>
                  </td>
                  <td style={{ fontSize: 12, maxWidth: 220 }}>{q.lead?.requirement || '—'}</td>
                  <td>
                    <div style={{ display: 'grid', gap: 4, minWidth: 160 }}>
                      <input
                        className="search-input"
                        style={{ paddingLeft: 8 }}
                        placeholder="Price"
                        value={draft.price}
                        onChange={(e) => setEdit((prev) => ({ ...prev, [q.id]: { ...draft, price: e.target.value } }))}
                      />
                      <input
                        className="search-input"
                        style={{ paddingLeft: 8 }}
                        placeholder="Timeline"
                        value={draft.timeline}
                        onChange={(e) => setEdit((prev) => ({ ...prev, [q.id]: { ...draft, timeline: e.target.value } }))}
                      />
                      <input
                        className="search-input"
                        style={{ paddingLeft: 8 }}
                        placeholder="Scope"
                        value={draft.scope}
                        onChange={(e) => setEdit((prev) => ({ ...prev, [q.id]: { ...draft, scope: e.target.value } }))}
                      />
                    </div>
                  </td>
                  <td>{q.status}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={savingId === q.id}
                      onClick={() => saveQuote(q.id)}
                    >
                      Submit quote
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PartnerPortal;
