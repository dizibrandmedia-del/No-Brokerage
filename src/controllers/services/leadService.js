import { supportEmail } from '../../routes';
// src/controllers/services/leadService.js
import { LEAD_STATUS } from '../../models/leadTypes';
import { supabase } from './supabase';

export const saveLead = async (leadData) => {
  try {
    const newLead = {
      name: leadData.name || 'Newsletter Subscriber',
      mobile: leadData.mobile || 'N/A',
      city: leadData.city || 'N/A',
      // The contact form sends its text as `message`; it used to be dropped.
      requirement: leadData.requirement || leadData.message || (leadData.email ? `Email: ${leadData.email}` : ''),
      source: leadData.source,
      type: leadData.type,
      status: LEAD_STATUS.NEW
    };
    
    if (leadData.email) newLead.email = leadData.email;
    if (leadData.locality) newLead.locality = leadData.locality;
    if (leadData.budget) newLead.budget = leadData.budget;
    if (leadData.preferred_timeline) newLead.preferred_timeline = leadData.preferred_timeline;
    if (leadData.category_id) newLead.category_id = leadData.category_id;
    if (leadData.city_id) newLead.city_id = leadData.city_id;
    if (leadData.campaign) newLead.campaign = leadData.campaign;
    if (leadData.consent_share_contact != null) {
      newLead.consent_share_contact = !!leadData.consent_share_contact;
    }
    
    // Attach the signed-in customer, so they can be told when our team
    // updates the request.
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;
    if (userId) newLead.user_id = userId;

    // Select back within the short public window so we can show Enquiry ID.
    let res = await supabase.from('leads').insert([newLead]).select('id, enquiry_code, status').single();

    // Fallback if a new column is missing on older environments
    if (res.error && leadData.email && res.error.message?.includes('email')) {
      delete newLead.email;
      res = await supabase.from('leads').insert([newLead]).select('id, enquiry_code, status').single();
    }

    if (res.error) throw res.error;
    return { success: true, lead: { ...newLead, ...res.data } };
  } catch (error) {
    console.error('Error saving lead to Supabase:', error);
    return { success: false, error };
  }
};

export const getLeads = async () => {
  try {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    // Map db created_at to createdAt expected by UI components
    return (data || []).map(item => ({
      ...item,
      createdAt: item.created_at
    }));
  } catch (error) {
    console.error('Error getting leads from Supabase:', error);
    return [];
  }
};

export const updateLeadStatus = async (leadId, newStatus) => {
  try {
    const { error } = await supabase
      .from('leads')
      .update({ status: newStatus })
      .eq('id', leadId);

    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Error updating lead status in Supabase:', error);
    return { success: false, error };
  }
};

export const DEFAULT_WHATSAPP_PHONE = '9214901596';

let activeContactInfo = {
  support_phone: DEFAULT_WHATSAPP_PHONE,
  support_email: supportEmail,
};

/** Keep WhatsApp/email helpers in sync with admin-managed site settings. */
export const setActiveContactInfo = (contactInfo = {}) => {
  const digits = String(contactInfo.support_phone || DEFAULT_WHATSAPP_PHONE).replace(/\D/g, '');
  const phone =
    digits.startsWith('91') && digits.length === 12
      ? digits.slice(2)
      : digits || DEFAULT_WHATSAPP_PHONE;

  activeContactInfo = {
    support_phone: phone,
    support_email: contactInfo.support_email || activeContactInfo.support_email,
  };
};

export const getActiveContactInfo = () => activeContactInfo;

export const generateWhatsAppLink = (message, phone) => {
  const fallback = activeContactInfo.support_phone || DEFAULT_WHATSAPP_PHONE;
  const digits = String(phone || fallback).replace(/\D/g, '');
  const normalized =
    digits.startsWith('91') && digits.length === 12 ? digits.slice(2) : digits || fallback;
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${normalized}?text=${encodedMessage}`;
};
