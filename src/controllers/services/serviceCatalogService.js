import { supabase } from './supabase';

export const getServiceCities = async () => {
  const { data, error } = await supabase
    .from('service_cities')
    .select('id, name, slug, is_active')
    .eq('is_active', true)
    .order('name');
  if (error) {
    console.error('getServiceCities', error);
    return [];
  }
  return data || [];
};

export const getAvailableCityServices = async (citySlugOrId) => {
  let query = supabase
    .from('available_city_services')
    .select('*')
    .order('sort_order');

  if (citySlugOrId) {
    const looksLikeUuid = String(citySlugOrId).includes('-') && String(citySlugOrId).length > 20;
    query = looksLikeUuid
      ? query.eq('city_id', citySlugOrId)
      : query.eq('city_slug', citySlugOrId);
  }

  const { data, error } = await query;
  if (error) {
    console.error('getAvailableCityServices', error);
    return [];
  }
  // PRD: show category only when approved partners are available
  return (data || []).filter((row) => Number(row.partner_count) > 0);
};

export const getAllServiceCategories = async () => {
  const { data, error } = await supabase
    .from('service_categories')
    .select('id, code, name, description, sort_order')
    .eq('is_active', true)
    .order('sort_order');
  if (error) {
    console.error('getAllServiceCategories', error);
    return [];
  }
  return data || [];
};
