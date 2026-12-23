import { useEffect, useMemo, useState } from 'react';
import { financeService } from '../services/financeService';
import { useAuth } from './auth';

export const useFinanceController = () => {
  const { user, adminProfile, logAction } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ledger, setLedger] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [collectModal, setCollectModal] = useState(null);
  const [collectForm, setCollectForm] = useState({
    amount_collected: '',
    invoice_reference: '',
    collection_notes: '',
    collection_date: new Date().toISOString().slice(0, 10)
  });
  const [expenseForm, setExpenseForm] = useState({
    expense_date: new Date().toISOString().slice(0, 10),
    category: 'Marketing',
    description: '',
    amount: ''
  });

  const refresh = async () => {
    setLoading(true);
    try {
      const [lRes, eRes, sRes] = await Promise.all([
        financeService.getLedger(),
        financeService.getExpenses(),
        financeService.getOwnerSummary()
      ]);
      if (lRes.error) throw lRes.error;
      if (eRes.error) throw eRes.error;
      setLedger(lRes.data || []);
      setExpenses(eRes.data || []);
      setSummary(sRes.data || null);
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to load finance data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return ledger;
    return ledger.filter((r) => r.status === statusFilter);
  }, [ledger, statusFilter]);

  const openCollect = (row) => {
    setCollectModal(row);
    setCollectForm({
      amount_collected: row.amount_due || '',
      invoice_reference: row.invoice_reference || '',
      collection_notes: '',
      collection_date: new Date().toISOString().slice(0, 10)
    });
  };

  const submitCollect = async (e) => {
    e.preventDefault();
    if (!collectModal) return;
    setSaving(true);
    try {
      const { error } = await financeService.markCollected(collectModal.id, collectForm);
      if (error) throw error;
      await logAction(
        user?.id,
        adminProfile?.full_name || 'System',
        'Collect Commission',
        collectModal.id,
        `Verified collection ₹${collectForm.amount_collected} for ledger ${collectModal.id}`
      );
      setCollectModal(null);
      await refresh();
    } catch (err) {
      alert(err.message || 'Could not mark collected');
    } finally {
      setSaving(false);
    }
  };

  const addExpense = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { error } = await financeService.addExpense({
        ...expenseForm,
        amount: Number(expenseForm.amount || 0),
        created_by: user?.id
      });
      if (error) throw error;
      setExpenseForm({
        expense_date: new Date().toISOString().slice(0, 10),
        category: 'Marketing',
        description: '',
        amount: ''
      });
      await refresh();
    } catch (err) {
      alert(err.message || 'Could not add expense');
    } finally {
      setSaving(false);
    }
  };

  return {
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
  };
};
