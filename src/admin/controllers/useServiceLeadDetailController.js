import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { crmService } from '../services/crmService';
import { partnerService } from '../services/partnerService';
import { financeService } from '../services/financeService';
import { staffNotificationService } from '../services/staffNotificationService';
import { useAuth } from './auth';

export const useServiceLeadDetailController = (leadId) => {
  const navigate = useNavigate();
  const { user, adminProfile, logAction } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [transaction, setTransaction] = useState(null);
  const [partners, setPartners] = useState([]);
  const [note, setNote] = useState('');
  const [quoteForm, setQuoteForm] = useState({
    partner_id: '',
    scope: '',
    price: '',
    taxes: '',
    timeline: '',
    terms: '',
    status: 'Requested'
  });

  const refresh = useCallback(async () => {
    if (!leadId) return;
    setLoading(true);
    try {
      const [leadRes, actRes, qRes, pRes, tRes, partnersRes] = await Promise.all([
        crmService.getLeadDetail(leadId),
        crmService.getActivities(leadId),
        crmService.getQuotations(leadId),
        crmService.getProposals(leadId),
        crmService.getTransaction(leadId),
        partnerService.getPartners()
      ]);
      if (leadRes.error) throw leadRes.error;
      setLead(leadRes.data);
      setActivities(actRes.data || []);
      setQuotations(qRes.data || []);
      setProposals(pRes.data || []);
      setTransaction(tRes.data || null);
      setPartners((partnersRes.data || []).filter((p) => p.status === 'Active'));
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to load enquiry');
      navigate('/leads');
    } finally {
      setLoading(false);
    }
  }, [leadId, navigate]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateLeadField = async (payload, auditMsg) => {
    setSaving(true);
    try {
      const { error } = await crmService.updateLead(leadId, payload);
      if (error) throw error;
      await logAction(user?.id, adminProfile?.full_name || 'System', 'Update CRM Lead', leadId, auditMsg);
      await refresh();
    } catch (err) {
      alert(err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const addNote = async () => {
    if (!note.trim()) return;
    setSaving(true);
    try {
      const { error } = await crmService.addActivity(leadId, {
        activity_type: 'note',
        body: note.trim(),
        is_internal: true,
        admin_id: user?.id
      });
      if (error) throw error;
      setNote('');
      await refresh();
    } catch (err) {
      alert(err.message || 'Could not add note');
    } finally {
      setSaving(false);
    }
  };

  const requestQuote = async (e) => {
    e.preventDefault();
    if (!quoteForm.partner_id) {
      alert('Select a partner');
      return;
    }
    setSaving(true);
    try {
      const { error } = await crmService.requestQuotation({
        lead_id: leadId,
        partner_id: quoteForm.partner_id,
        scope: quoteForm.scope || null,
        price: quoteForm.price === '' ? null : Number(quoteForm.price),
        taxes: quoteForm.taxes === '' ? null : Number(quoteForm.taxes),
        timeline: quoteForm.timeline || null,
        terms: quoteForm.terms || null,
        status: quoteForm.status || 'Requested',
        requested_by: user?.id,
        received_at: quoteForm.status === 'Received' ? new Date().toISOString() : null
      });
      if (error) throw error;
      await crmService.updateLead(leadId, { status: 'Quotation Requested' });
      await crmService.addActivity(leadId, {
        activity_type: 'quotation',
        body: 'Quotation requested from partner',
        admin_id: user?.id
      });
      await staffNotificationService.notifyAdmins({
        title: 'Quotation requested',
        body: `Quotation requested on ${lead?.enquiry_code || leadId}`,
        link: `/leads/${leadId}`
      });
      setQuoteForm({ partner_id: '', scope: '', price: '', taxes: '', timeline: '', terms: '', status: 'Requested' });
      await logAction(user?.id, adminProfile?.full_name || 'System', 'Request Quotation', leadId, 'Requested partner quotation');
      await refresh();
    } catch (err) {
      alert(err.message || 'Could not request quotation');
    } finally {
      setSaving(false);
    }
  };

  const markQuoteSelected = async (quotation) => {
    setSaving(true);
    try {
      await crmService.updateQuotation(quotation.id, { status: 'Selected' });
      await crmService.updateLead(leadId, {
        status: 'Quotation Received',
        selected_partner_id: quotation.partner_id
      });
      await refresh();
    } catch (err) {
      alert(err.message || 'Could not select quotation');
    } finally {
      setSaving(false);
    }
  };

  const createProposalFromQuote = async (quotation) => {
    setSaving(true);
    try {
      const partnerName = quotation.partner?.company_name || 'Service Provider';
      const { data, error } = await crmService.createProposal({
        lead_id: leadId,
        quotation_id: quotation.id,
        partner_id: quotation.partner_id,
        provider_name: partnerName,
        scope: quotation.scope,
        total_price: quotation.price,
        taxes: quotation.taxes || 0,
        timeline: quotation.timeline,
        terms: quotation.terms,
        responsibilities: 'Partner executes the work under the agreed scope. NoBrokerage coordinates the engagement.',
        status: 'Sent',
        sent_at: new Date().toISOString(),
        created_by: user?.id
      });
      if (error) throw error;
      await crmService.updateLead(leadId, {
        status: 'Proposal Sent',
        selected_partner_id: quotation.partner_id,
        customer_visible_status: 'Proposal shared'
      });
      await crmService.addActivity(leadId, {
        activity_type: 'proposal',
        body: `Proposal sent: ${partnerName}`,
        is_internal: false,
        admin_id: user?.id
      });
      await logAction(user?.id, adminProfile?.full_name || 'System', 'Send Proposal', leadId, `Proposal ${data.id}`);
      await refresh();
    } catch (err) {
      alert(err.message || 'Could not create proposal');
    } finally {
      setSaving(false);
    }
  };

  const confirmAndCreateProject = async () => {
    const partnerId = lead?.selected_partner_id || proposals[0]?.partner_id;
    if (!partnerId) {
      alert('Select a partner / proposal first');
      return;
    }
    setSaving(true);
    try {
      const proposal = proposals.find((p) => p.status === 'Sent' || p.status === 'Accepted') || proposals[0];
      const { data: txn, error } = await crmService.upsertTransaction({
        lead_id: leadId,
        partner_id: partnerId,
        proposal_id: proposal?.id || null,
        agreed_value: proposal?.total_price || null,
        scope: proposal?.scope || lead?.requirement,
        work_status: 'Scheduled',
        created_by: user?.id
      });
      if (error) throw error;
      if (proposal?.id) {
        await crmService.updateProposal(proposal.id, { status: 'Accepted' });
      }
      await crmService.updateLead(leadId, {
        status: 'Work Scheduled',
        customer_visible_status: 'Work scheduled'
      });
      if (txn?.id) {
        const { error: ledgerErr } = await financeService.createFromTransaction(txn.id);
        if (ledgerErr) {
          console.warn('Commission ledger create failed', ledgerErr);
        } else {
          await staffNotificationService.notifyAdmins({
            title: 'Commission due',
            body: `Commission ledger created for enquiry ${lead?.enquiry_code || leadId}`,
            link: '/finance'
          });
        }
      }
      await refresh();
    } catch (err) {
      alert(err.message || 'Could not create project');
    } finally {
      setSaving(false);
    }
  };

  const updateWorkStatus = async (work_status) => {
    if (!transaction) return;
    setSaving(true);
    try {
      const { error } = await crmService.upsertTransaction({
        lead_id: leadId,
        partner_id: transaction.partner_id,
        work_status,
        updated_at: new Date().toISOString()
      });
      if (error) throw error;
      const leadStatus =
        work_status === 'In Progress' ? 'In Progress' :
        work_status === 'Completed' ? 'Completed' :
        work_status === 'Cancelled' ? 'Cancelled' : 'Work Scheduled';
      await crmService.updateLead(leadId, {
        status: leadStatus,
        customer_visible_status: work_status
      });
      await refresh();
    } catch (err) {
      alert(err.message || 'Could not update work status');
    } finally {
      setSaving(false);
    }
  };

  return {
    loading,
    saving,
    lead,
    activities,
    quotations,
    proposals,
    transaction,
    partners,
    note,
    setNote,
    quoteForm,
    setQuoteForm,
    updateLeadField,
    addNote,
    requestQuote,
    markQuoteSelected,
    createProposalFromQuote,
    confirmAndCreateProject,
    updateWorkStatus,
    refresh
  };
};
