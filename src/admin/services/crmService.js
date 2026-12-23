import { supabase } from './supabase';

export const crmService = {
  async getLeadDetail(leadId) {
    return await supabase
      .from('leads')
      .select(`
        *,
        category:service_categories(id, name, code),
        city_ref:service_cities(id, name),
        assignee:admin_users!leads_assigned_to_fkey(id, full_name, role),
        selected_partner:partners(id, company_name, mobile)
      `)
      .eq('id', leadId)
      .single();
  },

  async updateLead(leadId, payload) {
    const { data, error } = await supabase
      .from('leads')
      .update(payload)
      .eq('id', leadId)
      .select('*');
    if (!error && (!data || data.length === 0)) {
      return { data, error: new Error('Lead was not updated. Reload and try again.') };
    }
    return { data: data?.[0] || null, error };
  },

  async getActivities(leadId) {
    return await supabase
      .from('lead_activities')
      .select(`
        *,
        admin:admin_users(id, full_name)
      `)
      .eq('lead_id', leadId)
      .order('created_at', { ascending: false });
  },

  async addActivity(leadId, { activity_type = 'note', body, is_internal = true, admin_id }) {
    return await supabase
      .from('lead_activities')
      .insert([{
        lead_id: leadId,
        activity_type,
        body,
        is_internal,
        admin_id: admin_id || null
      }])
      .select('*')
      .single();
  },

  async getQuotations(leadId) {
    return await supabase
      .from('quotations')
      .select(`
        *,
        partner:partners(id, company_name, mobile)
      `)
      .eq('lead_id', leadId)
      .order('created_at', { ascending: false });
  },

  async requestQuotation(payload) {
    return await supabase
      .from('quotations')
      .insert([payload])
      .select(`*, partner:partners(id, company_name, mobile)`)
      .single();
  },

  async updateQuotation(id, payload) {
    return await supabase
      .from('quotations')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select(`*, partner:partners(id, company_name, mobile)`)
      .single();
  },

  async getProposals(leadId) {
    return await supabase
      .from('customer_proposals')
      .select(`
        *,
        partner:partners(id, company_name)
      `)
      .eq('lead_id', leadId)
      .order('created_at', { ascending: false });
  },

  async createProposal(payload) {
    return await supabase
      .from('customer_proposals')
      .insert([payload])
      .select('*')
      .single();
  },

  async updateProposal(id, payload) {
    return await supabase
      .from('customer_proposals')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*')
      .single();
  },

  async getTransaction(leadId) {
    return await supabase
      .from('service_transactions')
      .select(`
        *,
        partner:partners(id, company_name, mobile)
      `)
      .eq('lead_id', leadId)
      .maybeSingle();
  },

  async upsertTransaction(payload) {
    return await supabase
      .from('service_transactions')
      .upsert(payload, { onConflict: 'lead_id' })
      .select(`*, partner:partners(id, company_name, mobile)`)
      .single();
  },

  async getOwnerCrmStats() {
    const [{ data: leads }, { data: txns }, { data: partners }] = await Promise.all([
      supabase.from('leads').select('id, status, created_at, follow_up_at, priority'),
      supabase.from('service_transactions').select('id, work_status, agreed_value, booking_date'),
      supabase.from('partners').select('id, status')
    ]);
    return {
      leads: leads || [],
      transactions: txns || [],
      partners: partners || []
    };
  }
};
