import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, DollarSign, Briefcase, Calendar, CheckCircle2, ChevronRight, X, Send, User, Phone, Mail, FileText } from 'lucide-react';
import { supabase } from '../../../controllers/services/supabase';
import { saveLead } from '../../../controllers/services/leadService';
import { useSiteSettings } from '../../../controllers/context/SiteSettingsContext';
import { sanitizePhoneInput } from '../../../controllers/utils/phoneInput';
import SplitText from '../../components/Motion/SplitText';
import ScrollReveal from '../../components/Motion/ScrollReveal';

const Careers = () => {
  const { supportEmail } = useSiteSettings();
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  
  // Application Form State
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [activeJobForApply, setActiveJobForApply] = useState(null);
  const [applicantForm, setApplicantForm] = useState({
    name: '',
    phone: '',
    email: '',
    experience: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    fetchCareers();
  }, []);

  const fetchCareers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('careers')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCareers(data || []);
    } catch (err) {
      console.error('Error fetching careers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenApplyModal = (job) => {
    setActiveJobForApply(job);
    setApplicantForm({ name: '', phone: '', email: '', experience: '', notes: '' });
    setSubmitSuccess(false);
    setApplyModalOpen(true);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (!applicantForm.name || !applicantForm.phone) {
      alert('Please provide your name and phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const leadPayload = {
        name: applicantForm.name,
        phone: applicantForm.phone,
        email: applicantForm.email,
        source: 'CAREER_PAGE',
        type: 'JOB_APPLICATION',
        notes: `Applied for: ${activeJobForApply?.title} (${activeJobForApply?.location}) | Experience: ${applicantForm.experience} | Notes: ${applicantForm.notes}`
      };

      const result = await saveLead(leadPayload);
      if (result.success) {
        setSubmitSuccess(true);
      } else {
        alert(result.error || 'Failed to submit application.');
      }
    } catch (err) {
      console.error('Application error:', err);
      alert('An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Recently';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="careers-page" style={{ background: 'var(--background)', minHeight: '100vh', paddingBottom: '5rem' }}>
      {/* Hero Banner Header (Matching Design) */}
      <div style={{
        position: 'relative',
        backgroundImage: 'linear-gradient(rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.85)), url(https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'white',
        padding: '5rem 1rem 4rem 1rem',
        textAlign: 'center'
      }}>
        <div className="container" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <SplitText text="CAREERS" style={{ fontSize: '3.2rem', fontWeight: '800', letterSpacing: '-0.02em', color: '#ffffff', marginBottom: '0.5rem' }} />
          
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1rem', color: 'rgba(255, 255, 255, 0.85)', fontWeight: '600', marginBottom: '1.2rem' }}>
            <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <span style={{ color: 'var(--accent)' }}>Careers</span>
          </div>

          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.9)', maxWidth: '650px', margin: '0 auto', lineHeight: '1.6' }}>
            Build your career with the fastest growing real estate marketplace in UP. Explore open opportunities below.
          </motion.p>
        </div>
      </div>

      {/* Main Careers List Section */}
      <div className="container" style={{ maxWidth: '1000px', margin: '3rem auto 0 auto', padding: '0 1.5rem' }}>
        <ScrollReveal direction="up">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>
                Current Openings ({careers.length})
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
                Help buyers and owners connect directly without brokerage fees.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass" style={{ height: '140px', borderRadius: 'var(--radius-lg)', animation: 'pulse 1.5s infinite' }} />
            ))}
          </div>
        ) : careers.length === 0 ? (
          <div className="glass" style={{ textAlign: 'center', padding: '4rem 2rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)' }}>
            <Briefcase size={54} color="var(--accent)" style={{ opacity: 0.5, marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: '700', color: 'var(--text-main)' }}>No Active Openings Right Now</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0.5rem auto 1.5rem auto' }}>
              We are constantly growing! Send your resume to <strong>{supportEmail}</strong> for future opportunities.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {careers.map((job) => (
              <ScrollReveal key={job.id} direction="up">
                <motion.div
                  className="glass"
                  whileHover={{ y: -3, boxShadow: '0 12px 30px rgba(0,0,0,0.08)' }}
                  style={{
                    padding: '2rem',
                    borderRadius: 'var(--radius-xl)',
                    border: '1px solid var(--border)',
                    position: 'relative',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ flex: 1, minWidth: '280px' }}>
                      <Link
                        to="#!"
                        onClick={(e) => { e.preventDefault(); setSelectedJob(selectedJob?.id === job.id ? null : job); }}
                        style={{ fontSize: '1.35rem', fontWeight: '700', color: '#1d4ed8', textDecoration: 'none', display: 'inline-block' }}
                      >
                        {job.title}
                      </Link>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', marginTop: '0.75rem', fontSize: '0.95rem', color: 'var(--text-main)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <MapPin size={16} color="var(--accent)" /> {job.location}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <DollarSign size={16} color="#16a34a" /> Salary: {job.salary_range}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
                          <Calendar size={15} /> Posted at: {formatDate(job.created_at)}
                        </span>
                      </div>

                      {job.department && (
                        <div style={{ marginTop: '0.75rem' }}>
                          <span style={{
                            backgroundColor: 'rgba(37, 99, 235, 0.08)',
                            color: '#2563eb',
                            fontSize: '0.8rem',
                            fontWeight: '700',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '50px'
                          }}>
                            {job.department} • {job.job_type || 'Full-time'}
                          </span>
                        </div>
                      )}

                      {/* Description Snippet */}
                      {job.description && (
                        <p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6' }}>
                          {job.description}
                        </p>
                      )}

                      {/* Requirements */}
                      {job.requirements && job.requirements.length > 0 && (
                        <div style={{ marginTop: '1rem' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Requirements:
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                            {job.requirements.map((req, idx) => (
                              <span key={idx} style={{
                                backgroundColor: 'var(--bg-secondary)',
                                border: '1px solid var(--border)',
                                fontSize: '0.85rem',
                                color: 'var(--text-main)',
                                padding: '0.3rem 0.8rem',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.35rem'
                              }}>
                                <CheckCircle2 size={13} color="#16a34a" /> {req}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Button */}
                    <div style={{ marginTop: '0.5rem' }}>
                      <button
                        onClick={() => handleOpenApplyModal(job)}
                        className="btn-primary"
                        style={{
                          padding: '0.75rem 1.75rem',
                          borderRadius: 'var(--radius-md)',
                          fontWeight: '700',
                          fontSize: '0.95rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          cursor: 'pointer',
                          boxShadow: '0 4px 14px rgba(220, 38, 38, 0.25)'
                        }}
                      >
                        Apply Now <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>

      {/* Job Application Modal */}
      <AnimatePresence>
        {applyModalOpen && (
          <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}>
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="glass"
              style={{
                width: '100%',
                maxWidth: '540px',
                borderRadius: 'var(--radius-xl)',
                backgroundColor: 'var(--card-bg, #ffffff)',
                border: '1px solid var(--border)',
                overflow: 'hidden',
                boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
              }}
            >
              {/* Header */}
              <div style={{
                padding: '1.25rem 1.5rem',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'linear-gradient(135deg, var(--primary) 0%, #0f172a 100%)',
                color: 'white'
              }}>
                <div>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent)', fontWeight: '700' }}>Job Application</span>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: '700', margin: 0 }}>{activeJobForApply?.title}</h3>
                </div>
                <button
                  onClick={() => setApplyModalOpen(false)}
                  style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', opacity: 0.8 }}
                >
                  <X size={20} />
                </button>
              </div>

              {submitSuccess ? (
                <div style={{ padding: '3rem 2rem', textAlign: 'center' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                    <CheckCircle2 size={36} />
                  </div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--text-main)' }}>Application Submitted!</h3>
                  <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '0.95rem' }}>
                    Thank you for applying for <strong>{activeJobForApply?.title}</strong>. Our HR team will reach out to you shortly.
                  </p>
                  <button
                    onClick={() => setApplyModalOpen(false)}
                    className="btn-primary"
                    style={{ marginTop: '1.5rem', padding: '0.6rem 2rem', borderRadius: 'var(--radius-md)' }}
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitApplication} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                  <div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                      <User size={14} /> Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={applicantForm.name}
                      onChange={(e) => setApplicantForm({ ...applicantForm, name: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border)',
                        backgroundColor: 'var(--background)',
                        color: 'var(--text-main)',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                        <Phone size={14} /> Phone Number *
                      </label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        required
                        placeholder="e.g. 9876543210"
                        value={applicantForm.phone}
                        onChange={(e) => setApplicantForm({ ...applicantForm, phone: sanitizePhoneInput(e.target.value) })}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--border)',
                          backgroundColor: 'var(--background)',
                          color: 'var(--text-main)',
                          fontSize: '0.95rem'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                        <Mail size={14} /> Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={applicantForm.email}
                        onChange={(e) => setApplicantForm({ ...applicantForm, email: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--border)',
                          backgroundColor: 'var(--background)',
                          color: 'var(--text-main)',
                          fontSize: '0.95rem'
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                      <Briefcase size={14} /> Total Experience (Years)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 3 years in Real Estate Sales"
                      value={applicantForm.experience}
                      onChange={(e) => setApplicantForm({ ...applicantForm, experience: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border)',
                        backgroundColor: 'var(--background)',
                        color: 'var(--text-main)',
                        fontSize: '0.95rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                      <FileText size={14} /> Additional Info / Resume Link
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Share Google Drive resume link or brief intro about yourself..."
                      value={applicantForm.notes}
                      onChange={(e) => setApplicantForm({ ...applicantForm, notes: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border)',
                        backgroundColor: 'var(--background)',
                        color: 'var(--text-main)',
                        fontSize: '0.95rem',
                        resize: 'none'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => setApplyModalOpen(false)}
                      style={{
                        padding: '0.75rem 1.25rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border)',
                        backgroundColor: 'transparent',
                        color: 'var(--text-main)',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary"
                      style={{
                        padding: '0.75rem 1.75rem',
                        borderRadius: 'var(--radius-md)',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        cursor: 'pointer'
                      }}
                    >
                      {submitting ? 'Submitting...' : 'Submit Application'} <Send size={16} />
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Careers;
