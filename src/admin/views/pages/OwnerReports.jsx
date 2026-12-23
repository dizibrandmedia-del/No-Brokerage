import React, { useEffect, useMemo, useState } from 'react';
import { financeService } from '../../services/financeService';

const OwnerReports = () => {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [s, r] = await Promise.all([
        financeService.getOwnerSummary(),
        financeService.getCityCategoryReport()
      ]);
      setSummary(s.data || null);
      setRows(r.data || []);
      setLoading(false);
    })();
  }, []);

  const byCity = useMemo(() => {
    const map = {};
    rows.forEach((row) => {
      const key = row.city?.name || 'Unassigned';
      if (!map[key]) map[key] = { due: 0, collected: 0, outstanding: 0, txn: 0 };
      map[key].due += Number(row.amount_due || 0);
      map[key].collected += Number(row.amount_collected || 0);
      map[key].outstanding += Number(row.outstanding_balance || 0);
      map[key].txn += Number(row.transaction_value || 0);
    });
    return Object.entries(map);
  }, [rows]);

  const byCategory = useMemo(() => {
    const map = {};
    rows.forEach((row) => {
      const key = row.category?.name || 'Unassigned';
      if (!map[key]) map[key] = { due: 0, collected: 0, outstanding: 0 };
      map[key].due += Number(row.amount_due || 0);
      map[key].collected += Number(row.amount_collected || 0);
      map[key].outstanding += Number(row.outstanding_balance || 0);
    });
    return Object.entries(map);
  }, [rows]);

  const byPartner = useMemo(() => {
    const map = {};
    rows.forEach((row) => {
      const key = row.partner?.company_name || 'Unknown';
      if (!map[key]) map[key] = { due: 0, collected: 0, txn: 0 };
      map[key].due += Number(row.amount_due || 0);
      map[key].collected += Number(row.amount_collected || 0);
      map[key].txn += Number(row.transaction_value || 0);
    });
    return Object.entries(map);
  }, [rows]);

  if (loading) {
    return <div className="page-body"><div className="skeleton" style={{ height: 300 }} /></div>;
  }

  return (
    <div className="page-body">
      <h1 className="page-title">Owner Weekly Report</h1>
      <p className="page-subtitle">Founder review snapshot — enquiries, projects, commission and net profit.</p>

      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          ['Total enquiries', summary?.total_enquiries],
          ['Open enquiries', summary?.open_enquiries],
          ['Overdue follow-ups', summary?.overdue_followups],
          ['Confirmed projects', summary?.confirmed_projects],
          ['Transaction value', summary?.transaction_value, true],
          ['Commission due', summary?.commission_due, true],
          ['Commission collected', summary?.commission_collected, true],
          ['Outstanding', summary?.commission_outstanding, true],
          ['Operating expenses', summary?.operating_expenses, true],
          ['Net operating profit', summary?.net_operating_profit, true]
        ].map(([label, value, money]) => (
          <div key={label} className="stat-card">
            <div className="stat-header"><span className="stat-title">{label}</span></div>
            <span className="stat-value">
              {money ? `₹${Number(value || 0).toLocaleString('en-IN')}` : (value ?? 0)}
            </span>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: 20, padding: 16, border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)' }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Simple forecast (next 30 days)</h3>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>Based on open pipeline — directional only.</p>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', fontSize: 13 }}>
          <div><strong>Projected collections:</strong> ₹{Math.round(Number(summary?.commission_outstanding || 0) * 0.55).toLocaleString('en-IN')}</div>
          <div><strong>Projected net:</strong> ₹{Math.round(Number(summary?.commission_outstanding || 0) * 0.55 - Number(summary?.operating_expenses || 0) / 3).toLocaleString('en-IN')}</div>
        </div>
      </div>

      {[
        ['City-wise', byCity, true],
        ['Category-wise', byCategory, false],
        ['Partner-wise', byPartner, true]
      ].map(([title, data, showTxn]) => (
        <div key={title} className="table-container" style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 10px' }}>{title}</h3>
          <table className="premium-table">
            <thead>
              <tr>
                <th>Name</th>
                {showTxn && <th>Txn value</th>}
                <th>Due</th>
                <th>Collected</th>
                {title !== 'Partner-wise' && <th>Outstanding</th>}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>No data yet</td></tr>
              ) : data.map(([name, vals]) => (
                <tr key={name}>
                  <td>{name}</td>
                  {showTxn && <td>₹{Number(vals.txn || 0).toLocaleString('en-IN')}</td>}
                  <td>₹{Number(vals.due || 0).toLocaleString('en-IN')}</td>
                  <td>₹{Number(vals.collected || 0).toLocaleString('en-IN')}</td>
                  {title !== 'Partner-wise' && <td>₹{Number(vals.outstanding || 0).toLocaleString('en-IN')}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
};

export default OwnerReports;
