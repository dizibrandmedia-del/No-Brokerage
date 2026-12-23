import React from 'react';
import { usePartnersController } from '../../controllers/usePartnersController';
import { Handshake, Plus, Search, X } from 'lucide-react';

const Partners = () => {
  const {
    loading,
    saving,
    filtered,
    cities,
    categories,
    search,
    setSearch,
    showModal,
    setShowModal,
    editing,
    form,
    setForm,
    coverageKeys,
    openCreate,
    openEdit,
    toggleCoverage,
    handleSave,
    linkUserId,
    setLinkUserId,
    linkPartnerId,
    setLinkPartnerId,
    linkPortalAccount,
    uploadAgreement
  } = usePartnersController();

  return (
    <div className="page-body">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="page-title">Partners / Vendors</h1>
          <p className="page-subtitle">Approved service partners by city and category. Used for quotation routing.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary" style={{ gap: '8px' }}>
          <Plus size={16} /> Add Partner
        </button>
      </div>

      <div className="filters-bar">
        <div className="search-input-wrapper" style={{ flex: 2 }}>
          <Search size={16} className="search-icon-fixed" />
          <input
            type="text"
            className="search-input"
            placeholder="Search partners by name, contact, mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="skeleton" style={{ height: '320px', borderRadius: 'var(--radius-md)' }} />
      ) : (
        <div className="table-container">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Contact</th>
                <th>Coverage</th>
                <th>Commission</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                    <Handshake size={28} style={{ marginBottom: 8, opacity: 0.5 }} />
                    <div>No partners yet. Add your first approved vendor.</div>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.company_name}</div>
                      {p.agreement_reference && (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Ref: {p.agreement_reference}</div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontSize: 13 }}>{p.contact_person || '—'}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{p.mobile || ''}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.email || ''}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 280 }}>
                        {(p.coverage || []).length === 0 && (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>No coverage</span>
                        )}
                        {(p.coverage || []).slice(0, 4).map((c) => (
                          <span
                            key={c.id}
                            style={{
                              fontSize: 10,
                              fontWeight: 600,
                              padding: '2px 6px',
                              borderRadius: 4,
                              background: 'rgba(99,102,241,0.1)',
                              color: 'var(--primary)'
                            }}
                          >
                            {(c.city?.name || '?')} · {(c.category?.name || '?').split(' ')[0]}
                          </span>
                        ))}
                        {(p.coverage || []).length > 4 && (
                          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>+{p.coverage.length - 4}</span>
                        )}
                      </div>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {p.commission_method || '—'}
                      {p.commission_value != null ? ` · ${p.commission_value}` : ''}
                    </td>
                    <td>
                      <span className={`badge ${p.status === 'Active' ? 'badge-approved' : 'badge-disabled'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                        <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', margin: 0 }}>
                          Upload agreement
                          <input type="file" accept=".pdf,.doc,.docx,image/*" style={{ display: 'none' }}
                            onChange={(e) => { const file = e.target.files?.[0]; if (file) uploadAgreement(p.id, file); e.target.value = ''; }} />
                        </label>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>Edit</button>
                      </div>
                      {(p.documents || []).length > 0 && (
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>{(p.documents || []).length} document(s)</div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <div style={{
        marginTop: 20,
        marginBottom: 8,
        padding: 16,
        border: '1px solid var(--border-primary)',
        borderRadius: 'var(--radius-md)',
        background: 'var(--bg-secondary)'
      }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Link partner portal login</h3>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
          Create an Auth user in Supabase, then paste their User UUID here to grant Partner Portal access.
        </p>
        <form onSubmit={linkPortalAccount} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            className="search-input"
            style={{ paddingLeft: 12, minWidth: 280 }}
            placeholder="Auth user UUID"
            value={linkUserId}
            onChange={(e) => setLinkUserId(e.target.value)}
          />
          <select
            className="filter-select"
            value={linkPartnerId}
            onChange={(e) => setLinkPartnerId(e.target.value)}
          >
            <option value="">Select partner</option>
            {filtered.map((p) => (
              <option key={p.id} value={p.id}>{p.company_name}</option>
            ))}
          </select>
          <button type="submit" className="btn btn-secondary btn-sm" disabled={saving}>Link account</button>
        </form>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: 720, maxHeight: '90vh', overflow: 'auto' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>{editing ? 'Edit Partner' : 'Add Partner'}</h3>
              <button type="button" onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body" style={{ display: 'grid', gap: 12, gridTemplateColumns: '1fr 1fr' }}>
                {[
                  ['company_name', 'Company name *', 'text', true],
                  ['contact_person', 'Contact person', 'text', false],
                  ['mobile', 'Mobile', 'text', false],
                  ['email', 'Email', 'email', false],
                  ['agreement_reference', 'Agreement reference', 'text', false],
                  ['commission_value', 'Commission value', 'number', false]
                ].map(([key, label, type, required]) => (
                  <div key={key}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                      {label}
                    </label>
                    <input
                      type={type}
                      required={required}
                      className="search-input"
                      style={{ paddingLeft: 12, width: '100%' }}
                      value={form[key]}
                      onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    />
                  </div>
                ))}

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    Commission method
                  </label>
                  <select
                    className="filter-select"
                    style={{ width: '100%' }}
                    value={form.commission_method}
                    onChange={(e) => setForm((f) => ({ ...f, commission_method: e.target.value }))}
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed_fee">Fixed referral fee</option>
                    <option value="margin">Agreed margin</option>
                    <option value="custom">Custom agreement</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    Status
                  </label>
                  <select
                    className="filter-select"
                    style={{ width: '100%' }}
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    Business address
                  </label>
                  <input
                    className="search-input"
                    style={{ paddingLeft: 12, width: '100%' }}
                    value={form.business_address}
                    onChange={(e) => setForm((f) => ({ ...f, business_address: e.target.value }))}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    Commission / notes
                  </label>
                  <textarea
                    className="search-input"
                    style={{ paddingLeft: 12, width: '100%', minHeight: 70 }}
                    value={form.commission_terms || form.notes}
                    onChange={(e) => setForm((f) => ({ ...f, commission_terms: e.target.value, notes: e.target.value }))}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                    City × Category coverage
                  </label>
                  <div style={{ maxHeight: 180, overflow: 'auto', border: '1px solid var(--border-primary)', borderRadius: 8, padding: 8 }}>
                    {cities.map((city) => (
                      <div key={city.id} style={{ marginBottom: 10 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>{city.name}</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {categories.map((cat) => {
                            const key = `${city.id}:${cat.id}`;
                            const checked = coverageKeys.includes(key);
                            return (
                              <label
                                key={key}
                                style={{
                                  fontSize: 11,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '4px 8px',
                                  borderRadius: 6,
                                  border: `1px solid ${checked ? 'var(--primary)' : 'var(--border-primary)'}`,
                                  background: checked ? 'rgba(99,102,241,0.08)' : 'transparent',
                                  cursor: 'pointer'
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleCoverage(city.id, cat.id)}
                                />
                                {cat.name.split('&')[0].trim()}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" disabled={saving} onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Partners;
