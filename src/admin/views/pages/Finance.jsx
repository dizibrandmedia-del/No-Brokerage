import React from 'react';
import { useFinanceController } from '../../controllers/useFinanceController';
import { X } from 'lucide-react';

const card = {
  background: 'var(--bg-secondary)',
  border: '1px solid var(--border-primary)',
  borderRadius: 'var(--radius-md)',
  padding: 16
};

const Finance = () => {
  const {
    loading,
    saving,
    filtered,
    expenses,
    summary,
    statusFilter,
    setStatusFilter,
    collectModal,
    setCollectModal,
    collectForm,
    setCollectForm,
    openCollect,
    submitCollect,
    expenseForm,
    setExpenseForm,
    addExpense,
    refresh
  } = useFinanceController();

  if (loading) {
    return (
      <div className="page-body">
        <div className="skeleton" style={{ height: 360, borderRadius: 'var(--radius-md)' }} />
      </div>
    );
  }

  return (
    <div className="page-body">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <h1 className="page-title">Commission & Finance</h1>
          <p className="page-subtitle">Manual collection tracking only — no payment gateway. Collected requires verified receipt.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={refresh}>Refresh</button>
      </div>

      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {[
          ['Commission Due', summary?.commission_due],
          ['Collected', summary?.commission_collected],
          ['Outstanding', summary?.commission_outstanding],
          ['OpEx', summary?.operating_expenses],
          ['Net Operating Profit', summary?.net_operating_profit]
        ].map(([label, value]) => (
          <div key={label} className="stat-card">
            <div className="stat-header"><span className="stat-title">{label}</span></div>
            <span className="stat-value">₹{Number(value || 0).toLocaleString('en-IN')}</span>
          </div>
        ))}
      </div>

      <div className="filters-bar" style={{ marginBottom: 12 }}>
        <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          {['Due', 'Partially Collected', 'Collected', 'Disputed', 'Written Off', 'Cancelled'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="table-container" style={{ marginBottom: 24 }}>
        <table className="premium-table">
          <thead>
            <tr>
              <th>Enquiry</th>
              <th>Partner</th>
              <th>Method</th>
              <th>Txn value</th>
              <th>Due</th>
              <th>Collected</th>
              <th>Outstanding</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan="9" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No ledger rows yet. Create from a confirmed project in CRM.</td></tr>
            ) : filtered.map((row) => (
              <tr key={row.id}>
                <td>
                  <div style={{ fontWeight: 700, fontSize: 12 }}>{row.lead?.enquiry_code || '—'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{row.lead?.name}</div>
                </td>
                <td>{row.partner?.company_name}</td>
                <td style={{ fontSize: 12 }}>{row.commission_method}{row.commission_rate != null ? ` · ${row.commission_rate}` : ''}</td>
                <td>₹{Number(row.transaction_value || 0).toLocaleString('en-IN')}</td>
                <td>₹{Number(row.amount_due || 0).toLocaleString('en-IN')}</td>
                <td>₹{Number(row.amount_collected || 0).toLocaleString('en-IN')}</td>
                <td>₹{Number(row.outstanding_balance || 0).toLocaleString('en-IN')}</td>
                <td><span className={`badge ${row.status === 'Collected' ? 'badge-approved' : 'badge-pending'}`}>{row.status}</span></td>
                <td style={{ textAlign: 'right' }}>
                  {row.status !== 'Collected' && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => openCollect(row)}>
                      Verify & collect
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16 }}>
        <div style={card}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Operating expenses</h3>
          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th></tr>
              </thead>
              <tbody>
                {expenses.map((ex) => (
                  <tr key={ex.id}>
                    <td>{ex.expense_date}</td>
                    <td>{ex.category}</td>
                    <td>{ex.description}</td>
                    <td>₹{Number(ex.amount || 0).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div style={card}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Add expense</h3>
          <form onSubmit={addExpense} style={{ display: 'grid', gap: 10 }}>
            <input className="search-input" style={{ paddingLeft: 12 }} type="date" value={expenseForm.expense_date}
              onChange={(e) => setExpenseForm((f) => ({ ...f, expense_date: e.target.value }))} />
            <select className="filter-select" value={expenseForm.category}
              onChange={(e) => setExpenseForm((f) => ({ ...f, category: e.target.value }))}>
              {['Marketing', 'Salaries', 'Tools', 'Travel', 'General'].map((c) => <option key={c}>{c}</option>)}
            </select>
            <input className="search-input" style={{ paddingLeft: 12 }} placeholder="Description" value={expenseForm.description}
              onChange={(e) => setExpenseForm((f) => ({ ...f, description: e.target.value }))} />
            <input className="search-input" style={{ paddingLeft: 12 }} type="number" required placeholder="Amount" value={expenseForm.amount}
              onChange={(e) => setExpenseForm((f) => ({ ...f, amount: e.target.value }))} />
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>Add expense</button>
          </form>
        </div>
      </div>

      {collectModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>Verify commission receipt</h3>
              <button type="button" onClick={() => setCollectModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={submitCollect}>
              <div className="modal-body" style={{ display: 'grid', gap: 10 }}>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Due: ₹{Number(collectModal.amount_due || 0).toLocaleString('en-IN')} · {collectModal.partner?.company_name}
                </p>
                <input className="search-input" style={{ paddingLeft: 12 }} type="number" required placeholder="Amount collected"
                  value={collectForm.amount_collected}
                  onChange={(e) => setCollectForm((f) => ({ ...f, amount_collected: e.target.value }))} />
                <input className="search-input" style={{ paddingLeft: 12 }} placeholder="Invoice / reference"
                  value={collectForm.invoice_reference}
                  onChange={(e) => setCollectForm((f) => ({ ...f, invoice_reference: e.target.value }))} />
                <input className="search-input" style={{ paddingLeft: 12 }} type="date"
                  value={collectForm.collection_date}
                  onChange={(e) => setCollectForm((f) => ({ ...f, collection_date: e.target.value }))} />
                <textarea className="search-input" style={{ paddingLeft: 12, minHeight: 70 }} placeholder="Verification notes"
                  value={collectForm.collection_notes}
                  onChange={(e) => setCollectForm((f) => ({ ...f, collection_notes: e.target.value }))} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCollectModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>Mark Collected</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Finance;
