import { supabase } from './supabase';

export const partnerService = {
  async getCities() {
    return await supabase
      .from('service_cities')
      .select('*')
      .order('name');
  },

  async getCategories() {
    return await supabase
      .from('service_categories')
      .select('*')
      .order('sort_order');
  },

  async getPartners() {
    return await supabase
      .from('partners')
      .select(`
        *,
        coverage:partner_coverage(
          id, is_active,
          city:service_cities(id, name),
          category:service_categories(id, name, code)
        )
      `)
      .order('created_at', { ascending: false });
  },

  async createPartner(payload) {
    return await supabase
      .from('partners')
      .insert([payload])
      .select('*')
      .single();
  },

  async updatePartner(id, payload) {
    return await supabase
      .from('partners')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*')
      .single();
  },

  async setCoverage(partnerId, rows) {
    const { error: delErr } = await supabase
      .from('partner_coverage')
      .delete()
      .eq('partner_id', partnerId);
    if (delErr) return { data: null, error: delErr };
    if (!rows?.length) return { data: [], error: null };
    return await supabase
      .from('partner_coverage')
      .insert(rows.map((r) => ({ ...r, partner_id: partnerId })))
      .select('*');
  },

  async getActivePartnersFor(cityId, categoryId) {
    let query = supabase
      .from('partner_coverage')
      .select(`
        id,
        partner:partners!inner(id, company_name, contact_person, mobile, status)
      `)
      .eq('is_active', true)
      .eq('partner.status', 'Active');
    if (cityId) query = query.eq('city_id', cityId);
    if (categoryId) query = query.eq('category_id', categoryId);
    return await query;
  }
};
