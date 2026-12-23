import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, CheckCircle, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import ScrollReveal from '../../components/Motion/ScrollReveal';
import SplitText from '../../components/Motion/SplitText';
import TiltCard from '../../components/Motion/TiltCard';
import { saveLead } from '../../../controllers/services/leadService';
import { getSystemSetting } from '../../../controllers/services/systemSettingsService';
import { useSiteSettings } from '../../../controllers/context/SiteSettingsContext';
import { LEAD_SOURCES, LEAD_TYPES } from '../../../models/leadTypes';

const defaultBranches = [
  { id: 1, city: 'Ghazipur', title: 'Branch 1 - Ghazipur', address: 'Baxupur Ghazipur Uttar Pradesh Near Allahabad Bank' },
  { id: 2, city: 'Varanasi', title: 'Branch 2 - Varanasi', address: 'Paharia Varanasi Uttarpradesh' },
  { id: 3, city: 'Lucknow', title: 'Branch 3 - Lucknow', address: 'Gomtinagar Extension Lucknow' }
];

const Contact = () => {
  const { phoneDisplay, supportEmail, phoneTel } = useSiteSettings();
  const [formData, setFormData] = useState({ name: '', mobile: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [branches, setBranches] = useState(defaultBranches);

  useEffect(() => {
    const fetchBranches = async () => {
      const branchData = await getSystemSetting('office_branches', null);
      if (branchData && Array.isArray(branchData) && branchData.length > 0) {
        setBranches(branchData);
      }
    };
    fetchBranches();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await saveLead({ ...formData, source: LEAD_SOURCES.HOME_PAGE_AUTO, type: LEAD_TYPES.BUYER });
    setSubmitted(true);
  };

  return (
    <div className="contact-page" style={{ background: 'var(--background)', minHeight: '100vh', paddingBottom: '5rem' }}>
      <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0f172a 100%)', color: 'white', padding: '5rem 0', textAlign: 'center' }}>
        <div className="container">
          <SplitText text="Contact Us" style={{ fontSize: '3rem', color: 'white', marginBottom: '1rem' }} />
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ fontSize: '1.25rem', color: 'rgba(255,255,255,0.85)' }}>
            We'd love to hear from you • Serving Ghazipur, Varanasi & Lucknow
          </motion.p>
        </div>
      </div>

      <div className="container section-padding" style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem' }}>
          
          <ScrollReveal direction="left">
            <div>
              <h2 style={{ marginBottom: '1.5rem', color: 'var(--text-main)', fontSize: '1.8rem', fontWeight: '700' }}>
                Corporate Office Branches
              </h2>
              
              {/* Dynamic Branch List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
                {branches.map((branch, idx) => (
                  <motion.div
                    key={branch.id || idx}
                    whileHover={{ x: 6 }}
                    style={{
                      display: 'flex',
                      gap: '1rem',
                      alignItems: 'flex-start',
                      padding: '1.25rem',
                      borderRadius: 'var(--radius-lg)',
                      backgroundColor: 'var(--bg-secondary, rgba(255,255,255,0.05))',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <div style={{ width: '44px', height: '44px', background: 'rgba(220, 38, 38, 0.1)', color: 'var(--accent)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <MapPin size={22} />
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 0.3rem 0', fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-main)' }}>
                        {branch.city ? `${branch.city} Branch` : branch.title}
                      </h4>
                      <p className="text-muted" style={{ margin: 0, fontSize: '0.92rem', lineHeight: '1.5' }}>
                        {branch.address}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Direct Support Contacts */}
              <h3 style={{ marginBottom: '1rem', fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)' }}>Support Contacts</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <motion.div whileHover={{ x: 6 }} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ width: '40px', height: '40px', background: 'rgba(220,38,38,0.1)', color: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Phone size={20} />
                  </div>
                  <div>
                    <h5 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Call Us</h5>
                    <a href={`tel:${phoneTel}`} style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: 'var(--text-main)', textDecoration: 'none' }}>{phoneDisplay}</a>
                  </div>
                </motion.div>
                <motion.div whileHover={{ x: 6 }} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ width: '40px', height: '40px', background: 'rgba(220,38,38,0.1)', color: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mail size={20} />
                  </div>
                  <div>
                    <h5 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Email Us</h5>
                    <a href={`mailto:${supportEmail}`} style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: 'var(--text-main)', textDecoration: 'none' }}>{supportEmail}</a>
                  </div>
                </motion.div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right">
            <TiltCard maxTilt={5} className="glass" style={{ padding: '2.5rem', borderRadius: 'var(--radius-xl)' }}>
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: '700' }}>Send a Message</h3>
              {submitted ? (
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ padding: '2rem', textAlign: 'center', background: '#f0fdf4', color: '#166534', borderRadius: 'var(--radius-md)' }}>
                  <CheckCircle size={32} style={{ margin: '0 auto 0.5rem' }} />
                  Thank you! Your message has been sent. We will get back to you shortly.
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <Input label="Your Name" name="name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                  <Input label="Mobile Number" name="mobile" type="tel" value={formData.mobile} onChange={e => setFormData({ ...formData, mobile: e.target.value })} required />
                  <div className="input-group">
                    <label className="input-label">Message</label>
                    <textarea
                      className="input-field"
                      rows="4"
                      value={formData.message}
                      onChange={e => setFormData({ ...formData, message: e.target.value })}
                      required
                    ></textarea>
                  </div>
                  <Button type="submit" variant="primary" magnetic fullWidth style={{ marginTop: '1rem' }}>
                    Submit Message
                  </Button>
                </form>
              )}
            </TiltCard>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
};

export default Contact;
