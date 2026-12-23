import { supabase } from './supabase';

export const financeService = {
  async getLedger() {
    return await supabase
      .from('commission_ledger')
      .select(`
        *,
        partner:partners(id, company_name),
        category:service_categories(id, name),
        city:service_cities(id, name),
        lead:leads(id, enquiry_code, name, mobile, status)
      `)
      .order('created_at', { ascending: false });
  },

  async getLedgerAudit(ledgerId) {
    return await supabase
      .from('commission_ledger_audit')
      .select(`*, admin:admin_users(id, full_name)`)
      .eq('ledger_id', ledgerId)
      .order('created_at', { ascending: false });
  },

  async createLedgerEntry(payload) {
    return await supabase
      .from('commission_ledger')
      .insert([payload])
      .select('*')
      .single();
  },

  async updateLedger(id, payload) {
    const { data, error } = await supabase
      .from('commission_ledger')
      .update(payload)
      .eq('id', id)
      .select('*');
    if (!error && (!data || data.length === 0)) {
      return { data: null, error: new Error('Ledger was not updated.') };
    }
    return { data: data?.[0] || null, error };
  },

  async markCollected(id, { amount_collected, invoice_reference, collection_notes, collection_date }) {
    return await this.updateLedger(id, {
      amount_collected: Number(amount_collected),
      invoice_reference: invoice_reference || null,
      collection_notes: collection_notes || null,
      collection_date: collection_date || new Date().toISOString().slice(0, 10),
      status: 'Collected',
      collected_verified_at: new Date().toISOString(),
      collected_by: (await supabase.auth.getUser()).data.user?.id || null
    });
  },

  async createFromTransaction(transactionId) {
    return await supabase.rpc('create_commission_from_transaction', {
      p_transaction_id: transactionId
    });
  },

  async getExpenses() {
    return await supabase
      .from('operating_expenses')
      .select(`*, city:service_cities(id, name)`)
      .order('expense_date', { ascending: false });
  },

  async addExpense(payload) {
    return await supabase
      .from('operating_expenses')
      .insert([payload])
      .select('*')
      .single();
  },

  async getOwnerSummary() {
    return await supabase.from('owner_weekly_summary').select('*').maybeSingle();
  },

  async getCityCategoryReport() {
    const { data, error } = await supabase
      .from('commission_ledger')
      .select(`
        amount_due, amount_collected, outstanding_balance, transaction_value, status,
        city:service_cities(name),
        category:service_categories(name),
        partner:partners(company_name)
      `);
    return { data: data || [], error };
  }
};
