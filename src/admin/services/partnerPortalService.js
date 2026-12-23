import { supabase } from './supabase';

export const partnerPortalService = {
  async getMyPartnerAccount() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: new Error('Not signed in') };
    return await supabase
      .from('partner_accounts')
      .select(`*, partner:partners(*)`)
      .eq('user_id', user.id)
      .eq('status', 'Active')
      .maybeSingle();
  },

  async getAssignedQuotations() {
    const account = await this.getMyPartnerAccount();
    if (account.error || !account.data) return { data: [], error: account.error };
    return await supabase
      .from('quotations')
      .select(`
        *,
        lead:leads(id, enquiry_code, city, locality, requirement, status, customer_visible_status, type)
      `)
      .eq('partner_id', account.data.partner_id)
      .order('created_at', { ascending: false });
  },

  async updateMyQuotation(id, payload) {
    return await supabase
      .from('quotations')
      .update({ ...payload, updated_at: new Date().toISOString(), received_at: new Date().toISOString() })
      .eq('id', id)
      .select('*')
      .single();
  },

  async linkPartnerAccount({ userId, partnerId }) {
    return await supabase
      .from('partner_accounts')
      .upsert({
        user_id: userId,
        partner_id: partnerId,
        status: 'Active',
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' })
      .select('*')
      .single();
  },

  async listPartnerAccounts() {
    return await supabase
      .from('partner_accounts')
      .select(`*, partner:partners(id, company_name), user_id`)
      .order('created_at', { ascending: false });
  }
};
