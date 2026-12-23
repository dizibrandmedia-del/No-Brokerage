import { supabase } from './supabase';

export const staffNotificationService = {
  async getMine() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: [], error: null };
    return await supabase
      .from('staff_notifications')
      .select('*')
      .eq('admin_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
  },

  async markRead(id) {
    return await supabase
      .from('staff_notifications')
      .update({ is_read: true })
      .eq('id', id);
  },

  async markAllRead() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: null };
    return await supabase
      .from('staff_notifications')
      .update({ is_read: true })
      .eq('admin_id', user.id)
      .eq('is_read', false);
  },

  async notifyAdmins({ title, body, link }) {
    const { data: admins } = await supabase
      .from('admin_users')
      .select('id')
      .eq('status', 'Active');
    if (!admins?.length) return { error: null };
    return await supabase.from('staff_notifications').insert(
      admins.map((a) => ({ admin_id: a.id, title, body, link: link || null }))
    );
  }
};
