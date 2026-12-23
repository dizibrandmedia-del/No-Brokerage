// src/views/pages/ConstructionServices/ConstructionServices.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../../components/Button/Button';
import ScrollReveal from '../../components/Motion/ScrollReveal';
import SplitText from '../../components/Motion/SplitText';
import { useLeadContext } from '../../../controllers/context/LeadContext';
import { LEAD_SOURCES, LEAD_TYPES } from '../../../models/leadTypes';
import {
  getAllServiceCategories,
  getAvailableCityServices,
  getServiceCities
} from '../../../controllers/services/serviceCatalogService';
import { saveLead } from '../../../controllers/services/leadService';

const ConstructionServices = () => {
  const { openPopup } = useLeadContext();
  const [cities, setCities] = useState([]);
  const [selectedCityId, setSelectedCityId] = useState('');
  const [categories, setCategories] = useState([]);
  const [available, setAvailable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [enquiryCode, setEnquiryCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    locality: '',
    budget: '',
    preferred_timeline: '',
    requirement: '',
    consent_share_contact: false
  });

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [cityRows, allCats] = await Promise.all([
        getServiceCities(),
        getAllServiceCategories()
      ]);
      setCities(cityRows);
      setCategories(allCats);
      if (cityRows[0]) setSelectedCityId(cityRows[0].id);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!selectedCityId) return;
    (async () => {
      const rows = await getAvailableCityServices(selectedCityId);
      setAvailable(rows);
    })();
  }, [selectedCityId]);

  const selectedCity = useMemo(
    () => cities.find((c) => c.id === selectedCityId),
    [cities, selectedCityId]
  );

  // If no partners yet, still show the 8 categories so the menu exists; enquiry still works.
  const cards = available.length > 0
    ? available
    : categories.map((cat) => ({
        category_id: cat.id,
        category_name: cat.name,
        category_description: cat.description,
        partner_count: 0
      }));

  const openEnquiry = (category) => {
    setSelectedCategory(category);
    setEnquiryCode('');
    setForm({
      name: '',
      mobile: '',
      email: '',
      locality: '',
      budget: '',
      preferred_timeline: '',
      requirement: '',
      consent_share_contact: false
    });
    setEnquiryOpen(true);
  };

  const submitEnquiry = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await saveLead({
      name: form.name,
      mobile: form.mobile,
      email: form.email,
      city: selectedCity?.name || '',
      city_id: selectedCityId || null,
      locality: form.locality,
      budget: form.budget,
      preferred_timeline: form.preferred_timeline,
      requirement: form.requirement,
      category_id: selectedCategory?.category_id || null,
      consent_share_contact: form.consent_share_contact,
      source: LEAD_SOURCES.CONSTRUCTION_QUOTE,
      type: selectedCategory?.category_name || LEAD_TYPES.CONSTRUCTION
    });
    setSubmitting(false);
    if (!result.success) {
      alert('Could not submit enquiry. Please try again.');
      return;
    }
    setEnquiryCode(result.lead?.enquiry_code || result.lead?.id || 'Submitted');
  };

  return (
    <div>
      <div style={{ background: 'var(--primary)', color: 'white', padding: '5rem 0', textAlign: 'center' }}>
        <div className="container">
          <SplitText
            text="Construction & Home Services"
            className="hero-title"
            style={{ fontSize: '3rem', color: 'white', marginBottom: '1rem' }}
          />
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ fontSize: '1.25rem', color: 'rgba(255,255,255,0.8)', maxWidth: '640px', margin: '0 auto 2rem' }}
          >
            Eight partner-service categories across Ghazipur, Varanasi and Lucknow. Enquire once — NoBrokerage coordinates verified partners.
          </motion.p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.12)', padding: '0.75rem 1rem', borderRadius: 12 }}>
            <MapPin size={18} />
            <select
              value={selectedCityId}
              onChange={(e) => setSelectedCityId(e.target.value)}
              style={{ background: 'transparent', color: 'white', border: 'none', fontSize: '1rem', fontWeight: 600 }}
            >
              {cities.map((c) => (
                <option key={c.id} value={c.id} style={{ color: '#111' }}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="container section-padding">
        {loading ? (
          <p className="text-muted">Loading services...</p>
        ) : (
          <>
            {available.length === 0 && (
              <p style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
                Partner coverage is being onboarded for {selectedCity?.name || 'this city'}. You can still submit an enquiry — our team will coordinate.
              </p>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
              {cards.map((cat) => (
                <ScrollReveal key={cat.category_id}>
                  <div
                    style={{
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-xl)',
                      padding: '1.25rem',
                      height: '100%',
                      background: 'var(--bg-card, #fff)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem'
                    }}
                  >
                    <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>{cat.category_name}</h3>
                    <p className="text-muted" style={{ fontSize: '0.9rem', flex: 1 }}>
                      {cat.category_description || 'Verified partner services coordinated by NoBrokerage.'}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {Number(cat.partner_count) > 0 ? `${cat.partner_count} partner(s)` : 'Enquire to get matched'}
                      </span>
                      <Button variant="accent" onClick={() => openEnquiry(cat)}>Enquire</Button>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </>
        )}

        <div style={{ marginTop: '3rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>How it works</h2>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                'Select your city and service category',
                'Submit a short enquiry — get a unique Enquiry ID',
                'NoBrokerage qualifies and compares partner quotations',
                'You receive an approved proposal before booking'
              ].map((text) => (
                <li key={text} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <CheckCircle className="text-success" size={22} style={{ flexShrink: 0 }} />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: '1.5rem' }}>
              <Button
                variant="primary"
                onClick={() => openPopup('Get Construction Quote', LEAD_SOURCES.CONSTRUCTION_QUOTE, LEAD_TYPES.CONSTRUCTION)}
              >
                Quick general enquiry
              </Button>
            </div>
          </div>
        </div>
      </div>

      {enquiryOpen && (
        <div className="popup-overlay" style={{ zIndex: 1000 }}>
          <div className="popup-content" style={{ maxWidth: 480 }}>
            <button className="popup-close" onClick={() => setEnquiryOpen(false)}>×</button>
            <div className="popup-header">
              <h2 className="text-xl font-bold">{selectedCategory?.category_name || 'Service enquiry'}</h2>
              <p className="text-sm text-muted mt-2">
                {selectedCity?.name || 'City'} — short form. Our team will contact you.
              </p>
            </div>
            <div className="popup-body">
              {enquiryCode ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 bg-success text-white rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">✓</div>
                  <h3 className="text-lg font-bold">Enquiry received</h3>
                  <p className="text-muted mt-2">Your Enquiry ID</p>
                  <p style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: 8 }}>{enquiryCode}</p>
                  <Button className="mt-4" variant="primary" fullWidth onClick={() => setEnquiryOpen(false)}>Done</Button>
                </div>
              ) : (
                <form onSubmit={submitEnquiry}>
                  <label className="input-label">Full name</label>
                  <input className="input-field" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <label className="input-label">Mobile</label>
                  <input className="input-field" required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
                  <label className="input-label">Email (optional)</label>
                  <input className="input-field" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  <label className="input-label">Locality (optional)</label>
                  <input className="input-field" value={form.locality} onChange={(e) => setForm({ ...form, locality: e.target.value })} />
                  <label className="input-label">Budget (optional)</label>
                  <input className="input-field" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
                  <label className="input-label">Preferred timeline (optional)</label>
                  <input className="input-field" value={form.preferred_timeline} onChange={(e) => setForm({ ...form, preferred_timeline: e.target.value })} />
                  <label className="input-label">Requirement</label>
                  <textarea className="input-field" required rows={3} value={form.requirement} onChange={(e) => setForm({ ...form, requirement: e.target.value })} />
                  <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13, marginTop: 8 }}>
                    <input
                      type="checkbox"
                      checked={form.consent_share_contact}
                      onChange={(e) => setForm({ ...form, consent_share_contact: e.target.checked })}
                    />
                    I consent to NoBrokerage sharing my contact details with an assigned partner after proposal confirmation.
                  </label>
                  <Button type="submit" variant="primary" fullWidth className="mt-4" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit enquiry'}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConstructionServices;
