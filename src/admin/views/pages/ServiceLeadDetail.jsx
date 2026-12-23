import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SERVICE_LEAD_STATUSES } from '../../services/leadService';
import { useServiceLeadDetailController } from '../../controllers/useServiceLeadDetailController';

const sectionStyle = {
  background: 'var(--bg-secondary)',
  border: '1px solid var(--border-primary)',
  borderRadius: 'var(--radius-md)',
  padding: 16,
  marginBottom: 16
};

const ServiceLeadDetail = () => {
  const { id } = useParams();
  const {
    loading,
    saving,
    lead,
    activities,
    quotations,
    proposals,
    transaction,
    partners,
    note,
    setNote,
    quoteForm,
    setQuoteForm,
    updateLeadField,
    addNote,
    requestQuote,
    markQuoteSelected,
    createProposalFromQuote,
    confirmAndCreateProject,
    updateWorkStatus
  } = useServiceLeadDetailController(id);

  if (loading) {
    return (
      <div className="page-body">
        <div className="skeleton" style={{ height: 420, borderRadius: 'var(--radius-md)' }} />
      </div>
    );
  }

  if (!lead) return null;

  return (
    <div className="page-body">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <div>
          <Link to="/leads" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
            <ArrowLeft size={14} /> Back to leads
          </Link>
          <h1 className="page-title">{lead.enquiry_code || 'Service Enquiry'}</h1>
          <p className="page-subtitle">
            {lead.name} · {lead.mobile} · {lead.city_ref?.name || lead.city}
            {lead.category?.name ? ` · ${lead.category.name}` : lead.type ? ` · ${lead.type}` : ''}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {lead.escalated && (<span className="badge badge-rejected">Escalated</span>)}
          <select
            className="filter-select"
            value={lead.status || 'New'}
            disabled={saving}
            onChange={(e) => updateLeadField({ status: e.target.value }, `Status → ${e.target.value}`)}
          >
            {!SERVICE_LEAD_STATUSES.includes(lead.status) && <option value={lead.status}>{lead.status}</option>}
            {SERVICE_LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            className="filter-select"
            value={lead.priority || 'Normal'}
            disabled={saving}
            onChange={(e) => updateLeadField({ priority: e.target.value }, `Priority → ${e.target.value}`)}
          >
            {['Low', 'Normal', 'High', 'Urgent'].map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <button type="button" className="btn btn-secondary btn-sm" disabled={saving} onClick={() => {
              const phone = String(lead.mobile || '').replace(/\D/g, '');
              const msg = encodeURIComponent(`Hi ${lead.name}, this is NoBrokerage regarding enquiry ${lead.enquiry_code || ''}.`);
              window.open(`https://wa.me/91${phone.slice(-10)}?text=${msg}`, '_blank');
            }}>WhatsApp customer</button>
          <button type="button" className="btn btn-secondary btn-sm" disabled={saving || !lead.email} onClick={() => {
              const subject = encodeURIComponent(`NoBrokerage enquiry ${lead.enquiry_code || ''}`);
              const body = encodeURIComponent(`Hi ${lead.name},\n\nUpdate on your service enquiry (${lead.enquiry_code || ''}):\n${lead.customer_visible_status || lead.status}\n\n— NoBrokerage team`);
              window.open(`mailto:${lead.email}?subject=${subject}&body=${body}`, '_blank');
            }}>Email customer</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: 16 }}>
        <div>
          <div style={sectionStyle}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Requirement</h3>
            <p style={{ fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{lead.requirement || '—'}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12, fontSize: 12 }}>
              <div><strong>Source:</strong> {lead.source}</div>
              <div><strong>Campaign:</strong> {lead.campaign || '—'}</div>
              <div><strong>Budget:</strong> {lead.budget || '—'}</div>
              <div><strong>Timeline:</strong> {lead.preferred_timeline || '—'}</div>
            </div>
            <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Follow-up date</label>
                <input type="datetime-local" className="search-input" style={{ paddingLeft: 12, width: '100%' }}
                  value={lead.follow_up_at ? new Date(lead.follow_up_at).toISOString().slice(0, 16) : ''}
                  onChange={(e) => updateLeadField({ follow_up_at: e.target.value ? new Date(e.target.value).toISOString() : null }, 'Updated follow-up')} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>Estimated value (₹)</label>
                <input type="number" className="search-input" style={{ paddingLeft: 12, width: '100%' }} defaultValue={lead.estimated_value || ''}
                  onBlur={(e) => updateLeadField({ estimated_value: e.target.value === '' ? null : Number(e.target.value) }, 'Updated estimated value')} />
              </div>
            </div>
            <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary btn-sm" disabled={saving || lead.escalated}
                onClick={() => updateLeadField({ escalated: true, escalation_reason: 'Manual escalation by staff', escalated_at: new Date().toISOString() }, 'Manually escalated lead')}>
                Escalate to founder/manager
              </button>
              {lead.escalation_reason && (<span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Reason: {lead.escalation_reason}</span>)}
            </div>
          </div>

          <div style={sectionStyle}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Internal notes / activity</h3>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                className="search-input"
                style={{ flex: 1, paddingLeft: 12 }}
                placeholder="Add call note or follow-up..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <button type="button" className="btn btn-primary btn-sm" disabled={saving} onClick={addNote}>
                Add
              </button>
            </div>
            <div style={{ maxHeight: 260, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activities.length === 0 && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No activity yet.</div>}
              {activities.map((a) => (
                <div key={a.id} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-primary)', border: '1px solid var(--border-primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                    <span>{a.activity_type}{a.admin?.full_name ? ` · ${a.admin.full_name}` : ''}</span>
                    <span>{new Date(a.created_at).toLocaleString()}</span>
                  </div>
                  <div style={{ fontSize: 13 }}>
                    {a.body || `${a.old_status || ''} → ${a.new_status || ''}`}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={sectionStyle}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Quotations</h3>
            <form onSubmit={requestQuote} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
              <select
                className="filter-select"
                required
                value={quoteForm.partner_id}
                onChange={(e) => setQuoteForm((f) => ({ ...f, partner_id: e.target.value }))}
              >
                <option value="">Select partner</option>
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>{p.company_name}</option>
                ))}
              </select>
              <select
                className="filter-select"
                value={quoteForm.status}
                onChange={(e) => setQuoteForm((f) => ({ ...f, status: e.target.value }))}
              >
                {['Requested', 'Received', 'Revised'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input className="search-input" style={{ paddingLeft: 12 }} placeholder="Price" value={quoteForm.price}
                onChange={(e) => setQuoteForm((f) => ({ ...f, price: e.target.value }))} />
              <input className="search-input" style={{ paddingLeft: 12 }} placeholder="Taxes" value={quoteForm.taxes}
                onChange={(e) => setQuoteForm((f) => ({ ...f, taxes: e.target.value }))} />
              <input className="search-input" style={{ paddingLeft: 12, gridColumn: '1 / -1' }} placeholder="Scope"
                value={quoteForm.scope} onChange={(e) => setQuoteForm((f) => ({ ...f, scope: e.target.value }))} />
              <input className="search-input" style={{ paddingLeft: 12 }} placeholder="Timeline" value={quoteForm.timeline}
                onChange={(e) => setQuoteForm((f) => ({ ...f, timeline: e.target.value }))} />
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>Save quotation</button>
            </form>

            {quotations.map((q) => (
              <div key={q.id} style={{ padding: 10, marginBottom: 8, border: '1px solid var(--border-primary)', borderRadius: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <div>
                    <strong>{q.partner?.company_name || 'Partner'}</strong>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {q.status} · ₹{q.price ?? '—'} · {q.timeline || 'No timeline'}
                    </div>
                    <div style={{ fontSize: 12, marginTop: 4 }}>{q.scope}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn btn-secondary btn-sm" disabled={saving} onClick={() => markQuoteSelected(q)}>
                      Select
                    </button>
                    <button type="button" className="btn btn-primary btn-sm" disabled={saving} onClick={() => createProposalFromQuote(q)}>
                      Send proposal
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={sectionStyle}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Customer proposals</h3>
            {proposals.length === 0 && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No proposals yet.</div>}
            {proposals.map((p) => (
              <div key={p.id} style={{ padding: 10, marginBottom: 8, border: '1px solid var(--border-primary)', borderRadius: 8, fontSize: 12 }}>
                <div style={{ fontWeight: 700 }}>{p.provider_name}</div>
                <div>Status: {p.status}</div>
                <div>Total: ₹{p.total_price ?? '—'} (+ tax ₹{p.taxes ?? 0})</div>
                <div style={{ marginTop: 6 }}>{p.scope}</div>
                <div style={{ marginTop: 6, color: 'var(--text-secondary)' }}>{p.terms}</div>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginTop: 8 }}
              disabled={saving || proposals.length === 0}
              onClick={confirmAndCreateProject}
            >
              Customer confirmed → create project
            </button>
          </div>

          <div style={sectionStyle}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Project / transaction</h3>
            {!transaction ? (
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No project yet. Confirm after proposal acceptance.</div>
            ) : (
              <>
                <div style={{ fontSize: 13, marginBottom: 8 }}>
                  <div><strong>Partner:</strong> {transaction.partner?.company_name}</div>
                  <div><strong>Value:</strong> ₹{transaction.agreed_value ?? '—'}</div>
                  <div><strong>Status:</strong> {transaction.work_status}</div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {['Scheduled', 'In Progress', 'Completed', 'On Hold', 'Cancelled'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`btn btn-sm ${transaction.work_status === s ? 'btn-primary' : 'btn-secondary'}`}
                      disabled={saving}
                      onClick={() => updateWorkStatus(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div style={sectionStyle}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Customer-visible status</h3>
            <input
              className="search-input"
              style={{ paddingLeft: 12, width: '100%' }}
              value={lead.customer_visible_status || ''}
              placeholder="Shown in My Enquiries"
              onBlur={(e) => updateLeadField({ customer_visible_status: e.target.value || null }, 'Updated customer-visible status')}
              onChange={(e) => {
                // local optimistic via lead object replacement is heavy; use controlled through refresh on blur
                lead.customer_visible_status = e.target.value;
              }}
            />
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
              Customers never see internal notes, commissions, or vendor negotiation history.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceLeadDetail;
