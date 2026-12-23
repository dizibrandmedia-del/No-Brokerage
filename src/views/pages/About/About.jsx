// src/views/pages/About/About.jsx
import React from 'react';
import { Phone, Mail, MapPin, CheckCircle, Target, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import ScrollReveal from '../../components/Motion/ScrollReveal';
import SplitText from '../../components/Motion/SplitText';
import TiltCard from '../../components/Motion/TiltCard';
import { useSiteSettings } from '../../../controllers/context/SiteSettingsContext';

const About = () => {
  const { phoneDisplay, supportEmail, phoneTel } = useSiteSettings();
  const whyChooseUs = [
    { title: 'Hyperlocal Expertise', desc: 'Focused exclusively on Ghazipur, Varanasi, and Lucknow.' },
    { title: 'Verified Property Listings', desc: 'Every listing is reviewed before publication to improve authenticity.' },
    { title: 'Buy • Sell • Rent • Build', desc: 'Complete property solutions on one platform.' },
    { title: 'Trusted Builders & Professionals', desc: 'Connect with builders, contractors, architects, interior designers, and real estate professionals.' },
    { title: 'Fast & Easy Property Search', desc: 'Powerful filters and location-based search.' },
    { title: 'Secure & Transparent Platform', desc: 'Designed with customer trust and data privacy in mind.' },
    { title: 'Local Customer Support', desc: 'Dedicated assistance throughout your property journey.' },
    { title: 'Modern Digital Experience', desc: 'Mobile-friendly, fast, and easy to use.' },
  ];

  const services = [
    'Buy Property', 'Sell Property', 'Rent Property', 'Commercial Property',
    'Residential Property', 'Plots & Land', 'New Projects', 'Construction Services',
    'Interior Design', 'Home Loan Assistance', 'Property Valuation', 'Legal Documentation', 'Property Management'
  ];

  const coreValues = [
    { title: 'Trust', desc: 'Building long-term relationships through transparency.' },
    { title: 'Integrity', desc: 'Honest and ethical business practices.' },
    { title: 'Customer First', desc: 'Every decision starts with our customers.' },
    { title: 'Transparency', desc: 'Clear information without hidden surprises.' },
    { title: 'Innovation', desc: 'Using technology to simplify real estate.' },
    { title: 'Local Expertise', desc: 'Deep understanding of Ghazipur, Varanasi, and Lucknow.' },
  ];

  return (
    <div className="about-page" style={{ background: 'var(--background)', minHeight: '100vh' }}>
      {/* Hero Banner */}
      <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #0f172a 100%)', color: 'white', padding: '5rem 0 4rem 0', textAlign: 'center' }}>
        <div className="container">
          <SplitText text="ABOUT US" style={{ fontSize: '3rem', fontWeight: '700', marginBottom: '0.75rem', color: 'white' }} />
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ fontSize: '1.35rem', fontWeight: '600', color: 'var(--accent)', marginBottom: '1rem' }}>
            Your Trusted Local Real Estate Marketplace
          </motion.p>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.85)', maxWidth: '750px', margin: '0 auto', lineHeight: '1.7' }}>
            Welcome to No Brokerage, a hyperlocal real estate marketplace dedicated to <strong>Ghazipur, Varanasi, and Lucknow</strong>.
          </motion.p>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4 }} style={{ marginTop: '1.5rem', display: 'inline-block', background: 'rgba(255,255,255,0.15)', padding: '0.5rem 1.5rem', borderRadius: '50px', fontWeight: '700', fontSize: '1.1rem', letterSpacing: '0.05em' }}>
            Buy • Sell • Rent • Build
          </motion.div>
        </div>
      </div>

      <div className="container section-padding" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* Intro Story */}
        <ScrollReveal direction="up">
          <div className="glass" style={{ padding: '3rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', marginBottom: '3rem' }}>
            <p style={{ fontSize: '1.15rem', lineHeight: '1.8', color: 'var(--text-main)', margin: 0 }}>
              Our platform makes buying, selling, renting, and building properties simple, transparent, and convenient. We connect property owners, buyers, tenants, builders, agents, and service providers through one trusted digital platform.
            </p>
            <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--text-muted)', marginTop: '1.25rem' }}>
              Whether you are searching for your dream home, commercial property, plot, rental property, or construction services, No Brokerage provides a reliable experience backed by verified listings and dedicated local support.
            </p>
          </div>
        </ScrollReveal>

        {/* Our Mission & Our Vision Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
          <ScrollReveal direction="left">
            <TiltCard maxTilt={6} className="glass" style={{ padding: '2.5rem', borderRadius: 'var(--radius-xl)', height: '100%' }}>
              <div style={{ width: '48px', height: '48px', background: 'rgba(185,28,28,0.1)', color: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <Target size={24} />
              </div>
              <h2 style={{ color: 'var(--text-main)', fontSize: '1.6rem', fontWeight: '700', marginBottom: '1rem' }}>OUR MISSION</h2>
              <p style={{ fontSize: '1.05rem', lineHeight: '1.7', color: 'var(--text-muted)', margin: 0 }}>
                Our mission is to simplify real estate by providing a transparent, secure, and technology-driven marketplace where people can confidently buy, sell, rent, and build properties.
              </p>
              <p style={{ fontSize: '1.05rem', lineHeight: '1.7', color: 'var(--text-muted)', marginTop: '1rem' }}>
                We are committed to delivering trusted property listings, excellent customer support, and complete real estate solutions for Ghazipur, Varanasi, and Lucknow.
              </p>
            </TiltCard>
          </ScrollReveal>

          <ScrollReveal direction="right">
            <TiltCard maxTilt={6} className="glass" style={{ padding: '2.5rem', borderRadius: 'var(--radius-xl)', height: '100%' }}>
              <div style={{ width: '48px', height: '48px', background: 'rgba(185,28,28,0.1)', color: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <Eye size={24} />
              </div>
              <h2 style={{ color: 'var(--text-main)', fontSize: '1.6rem', fontWeight: '700', marginBottom: '1rem' }}>OUR VISION</h2>
              <p style={{ fontSize: '1.05rem', lineHeight: '1.7', color: 'var(--text-muted)', margin: 0 }}>
                To become the most trusted hyperlocal real estate marketplace in Eastern Uttar Pradesh by delivering exceptional customer experiences and making property transactions faster, safer, and more transparent.
              </p>
            </TiltCard>
          </ScrollReveal>
        </div>

        {/* Why Choose No Brokerage */}
        <ScrollReveal direction="up">
          <div className="glass" style={{ padding: '3rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', marginBottom: '3rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.8rem', fontWeight: '700', marginBottom: '1.75rem', textAlign: 'center' }}>WHY CHOOSE NO BROKERAGE</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
              {whyChooseUs.map((item, idx) => (
                <motion.div key={idx} whileHover={{ x: 6 }} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', background: 'var(--surface)', padding: '1.25rem 1.5rem', borderRadius: 'var(--radius-lg)' }}>
                  <CheckCircle size={22} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: '0.2rem' }} />
                  <div>
                    <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem', color: 'var(--text-main)', fontWeight: '600' }}>{item.title}</h4>
                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.5' }}>{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Our Services */}
        <ScrollReveal direction="up">
          <div className="glass" style={{ padding: '3rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', marginBottom: '3rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.8rem', fontWeight: '700', marginBottom: '1.75rem', textAlign: 'center' }}>OUR SERVICES</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', justifyContent: 'center' }}>
              {services.map((srv, idx) => (
                <motion.span key={idx} whileHover={{ scale: 1.08, color: 'var(--accent)' }} whileTap={{ scale: 0.95 }} style={{ background: 'var(--surface)', color: 'var(--text-main)', padding: '0.75rem 1.5rem', borderRadius: '50px', fontWeight: '600', fontSize: '0.98rem', border: '1px solid var(--border)', cursor: 'default' }}>
                  {srv}
                </motion.span>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Our Core Values */}
        <ScrollReveal direction="up">
          <div className="glass" style={{ padding: '3rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)', marginBottom: '3rem' }}>
            <h2 style={{ color: 'var(--text-main)', fontSize: '1.8rem', fontWeight: '700', marginBottom: '1.75rem', textAlign: 'center' }}>OUR CORE VALUES</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
              {coreValues.map((val, idx) => (
                <motion.div key={idx} whileHover={{ y: -4 }} style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', color: 'var(--accent)', fontWeight: '700' }}>{val.title}</h4>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6' }}>{val.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Contact Strip */}
        <ScrollReveal direction="up">
          <div className="glass" style={{ padding: '2.5rem', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '1.5rem' }}>Service Areas & Contact</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', background: 'rgba(185,28,28,0.1)', color: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <MapPin size={22} />
                </div>
                <div>
                  <h5 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-main)' }}>Service Areas</h5>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Ghazipur | Varanasi | Lucknow</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', background: 'rgba(185,28,28,0.1)', color: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Phone size={22} />
                </div>
                <div>
                  <h5 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-main)' }}>Phone / WhatsApp</h5>
                  <a href={`tel:${phoneTel}`} style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', textDecoration: 'none' }}>{phoneDisplay}</a>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', background: 'rgba(185,28,28,0.1)', color: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Mail size={22} />
                </div>
                <div>
                  <h5 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-main)' }}>Email</h5>
                  <a href={`mailto:${supportEmail}`} style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', textDecoration: 'none' }}>{supportEmail}</a>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};

export default About;
