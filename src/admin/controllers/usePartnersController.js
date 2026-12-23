import { useEffect, useMemo, useState } from 'react';
import { partnerService } from '../services/partnerService';
import { partnerPortalService } from '../services/partnerPortalService';
import { supabase } from '../services/supabase';
import { useAuth } from './auth';

const emptyForm = {
  company_name: '',
  contact_person: '',
  mobile: '',
  email: '',
  business_address: '',
  commission_method: 'percentage',
  commission_value: '',
  commission_terms: '',
  agreement_reference: '',
  status: 'Active',
  notes: ''
};

export const usePartnersController = () => {
  const { user, adminProfile, logAction } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [partners, setPartners] = useState([]);
  const [cities, setCities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [coverageKeys, setCoverageKeys] = useState([]); // ["cityId:categoryId"]
  const [linkUserId, setLinkUserId] = useState('');
  const [linkPartnerId, setLinkPartnerId] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [pRes, cRes, catRes] = await Promise.all([
        partnerService.getPartners(),
        partnerService.getCities(),
        partnerService.getCategories()
      ]);
      if (pRes.error) throw pRes.error;
      if (cRes.error) throw cRes.error;
      if (catRes.error) throw catRes.error;
      setPartners(pRes.data || []);
      setCities(cRes.data || []);
      setCategories(catRes.data || []);
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to load partners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return partners;
    return partners.filter((p) =>
      [p.company_name, p.contact_person, p.mobile, p.email, p.status]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [partners, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setCoverageKeys([]);
    setShowModal(true);
  };

  const openEdit = (partner) => {
    setEditing(partner);
    setForm({
      company_name: partner.company_name || '',
      contact_person: partner.contact_person || '',
      mobile: partner.mobile || '',
      email: partner.email || '',
      business_address: partner.business_address || '',
      commission_method: partner.commission_method || 'percentage',
      commission_value: partner.commission_value ?? '',
      commission_terms: partner.commission_terms || '',
      agreement_reference: partner.agreement_reference || '',
      status: partner.status || 'Active',
      notes: partner.notes || ''
    });
    setCoverageKeys(
      (partner.coverage || []).map((c) => `${c.city?.id || c.city_id}:${c.category?.id || c.category_id}`)
    );
    setShowModal(true);
  };

  const toggleCoverage = (cityId, categoryId) => {
    const key = `${cityId}:${categoryId}`;
    setCoverageKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.company_name.trim()) {
      alert('Company name is required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        company_name: form.company_name.trim(),
        contact_person: form.contact_person.trim() || null,
        mobile: form.mobile.trim() || null,
        email: form.email.trim() || null,
        business_address: form.business_address.trim() || null,
        commission_method: form.commission_method || null,
        commission_value: form.commission_value === '' ? null : Number(form.commission_value),
        commission_terms: form.commission_terms.trim() || null,
        agreement_reference: form.agreement_reference.trim() || null,
        status: form.status,
        notes: form.notes.trim() || null
      };

      let partnerId = editing?.id;
      if (editing) {
        const { error } = await partnerService.updatePartner(editing.id, payload);
        if (error) throw error;
      } else {
        const { data, error } = await partnerService.createPartner({
          ...payload,
          created_by: user?.id || null
        });
        if (error) throw error;
        partnerId = data.id;
      }

      const coverageRows = coverageKeys.map((key) => {
        const [city_id, category_id] = key.split(':');
        return { city_id, category_id, is_active: true };
      });
      const covRes = await partnerService.setCoverage(partnerId, coverageRows);
      if (covRes.error) throw covRes.error;

      await logAction(
        user?.id,
        adminProfile?.full_name || 'System',
        editing ? 'Update Partner' : 'Create Partner',
        partnerId,
        `${editing ? 'Updated' : 'Created'} partner ${payload.company_name}`
      );

      setShowModal(false);
      await fetchAll();
    } catch (err) {
      alert(err.message || 'Could not save partner');
    } finally {
      setSaving(false);
    }
  };

  const uploadAgreement = async (partnerId, file) => {
    if (!file || !partnerId) return;
    setSaving(true);
    try {
      const path = `${partnerId}/${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
      const { error: upErr } = await supabase.storage.from('partner-documents').upload(path, file, { upsert: false });
      if (upErr) throw upErr;
      const { data: signed } = await supabase.storage.from('partner-documents').createSignedUrl(path, 60 * 60 * 24 * 365);
      const partner = partners.find((p) => p.id === partnerId);
      const docs = Array.isArray(partner?.documents) ? [...partner.documents] : [];
      docs.push({ name: file.name, path, url: signed?.signedUrl || null, uploaded_at: new Date().toISOString(), type: 'agreement' });
      const { error } = await partnerService.updatePartner(partnerId, { documents: docs, agreement_reference: partner?.agreement_reference || file.name });
      if (error) throw error;
      await logAction(user?.id, adminProfile?.full_name || 'System', 'Upload Agreement', partnerId, file.name);
      await fetchAll();
      alert('Agreement uploaded');
    } catch (err) {
      alert(err.message || 'Upload failed');
    } finally {
      setSaving(false);
    }
  };

  const linkPortalAccount = async (e) => {
    e.preventDefault();
    if (!linkUserId.trim() || !linkPartnerId) {
      alert('Auth user ID and partner are required');
      return;
    }
    setSaving(true);
    try {
      const { error } = await partnerPortalService.linkPartnerAccount({
        userId: linkUserId.trim(),
        partnerId: linkPartnerId
      });
      if (error) throw error;
      await logAction(
        user?.id,
        adminProfile?.full_name || 'System',
        'Link Partner Portal',
        linkPartnerId,
        `Linked auth user ${linkUserId}`
      );
      alert('Partner portal account linked');
      setLinkUserId('');
    } catch (err) {
      alert(err.message || 'Could not link partner account');
    } finally {
      setSaving(false);
    }
  };

  return {
    loading,
    saving,
    filtered,
    cities,
    categories,
    search,
    setSearch,
    showModal,
    setShowModal,
    editing,
    form,
    setForm,
    coverageKeys,
    openCreate,
    openEdit,
    toggleCoverage,
    handleSave,
    linkUserId,
    setLinkUserId,
    linkPartnerId,
    setLinkPartnerId,
    linkPortalAccount,
    uploadAgreement
  };
};
