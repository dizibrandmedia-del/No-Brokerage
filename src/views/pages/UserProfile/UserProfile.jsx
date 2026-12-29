// src/views/pages/UserProfile/UserProfile.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MessageSquare, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../../controllers/context/AuthContext';
import { supabase } from '../../../controllers/services/supabase';
import { getLeadStatusLabel, mapDbPropertyToUi } from '../../../controllers/services/dbMapping';
import PropertyCard from '../../components/PropertyCard/PropertyCard';
import ScrollReveal from '../../components/Motion/ScrollReveal';
import TiltCard from '../../components/Motion/TiltCard';
import './UserProfile.css';

const UserProfile = () => {
  const { user, logout, shortlistedProperties } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('shortlists');
  const [savedPropertiesList, setSavedPropertiesList] = useState([]);
  const [myEnquiries, setMyEnquiries] = useState([]);
  const [loadingShortlists, setLoadingShortlists] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);

  // Fetch shortlists from Supabase
  useEffect(() => {
    if (!user || activeTab !== 'shortlists') return;
    const fetchShortlists = async () => {
      setLoadingShortlists(true);
      try {
        const { data, error } = await supabase
          .from('favorites')
          .select('*, properties(id,title,images,city,location:city,price,bedrooms,area_sq_ft,property_type,status,is_for_sale,owner_id,furnishing,deposit,amenities)')
          .eq('user_id', user.id);

        if (error) {
          console.error('Error fetching favorites:', error);
        } else {
          const mapped = (data || [])
            .map((item) => (item.properties ? mapDbPropertyToUi(item.properties) : null))
            .filter(Boolean);
          setSavedPropertiesList(mapped);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingShortlists(false);
      }
    };
    fetchShortlists();
  }, [user, activeTab, shortlistedProperties]);

  // Fetch property + service enquiries from Supabase
  useEffect(() => {
    if (!user || activeTab !== 'enquiries') return;
    const fetchEnquiries = async () => {
      try {
        const [propRes, serviceRes, txnRes] = await Promise.all([
          supabase
            .from('enquiries')
            .select('*, properties(title)')
            .eq('buyer_id', user.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('leads')
            .select('id, enquiry_code, type, requirement, status, customer_visible_status, created_at, category:service_categories(name)')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('service_transactions')
            .select('lead_id, work_status, agreed_value, partner:partners(company_name)')
        ]);

        if (propRes.error) console.error('Error fetching enquiries:', propRes.error);
        if (serviceRes.error) console.error('Error fetching service leads:', serviceRes.error);

        const txnByLead = {};
        (txnRes.data || []).forEach((t) => {
          txnByLead[t.lead_id] = t;
        });

        const propertyItems = (propRes.data || []).map((enq) => ({
          kind: 'property',
          id: enq.id,
          title: `Enquiry for ${enq.properties?.title || 'Property'}`,
          message: enq.message,
          status: getLeadStatusLabel(enq.status),
          created_at: enq.created_at
        }));

        const serviceItems = (serviceRes.data || []).map((lead) => {
          const txn = txnByLead[lead.id];
          return {
            kind: 'service',
            id: lead.id,
            title: lead.enquiry_code
              ? `${lead.enquiry_code} · ${lead.category?.name || lead.type || 'Service'}`
              : (lead.category?.name || lead.type || 'Service enquiry'),
            message: lead.requirement,
            status: lead.customer_visible_status || lead.status,
            progress: txn
              ? `${txn.work_status}${txn.partner?.company_name ? ` · ${txn.partner.company_name}` : ''}`
              : null,
            created_at: lead.created_at
          };
        });

        setMyEnquiries(
          [...propertyItems, ...serviceItems].sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
          )
        );
      } catch (e) {
        console.error(e);
      }
    };
    fetchEnquiries();
  }, [user, activeTab]);

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="profile-page" style={{ marginTop: '80px' }}>
      <div className="container profile-layout">
        <aside className="profile-sidebar glass">
          <div className="profile-info">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="profile-avatar-large"
              style={{ boxShadow: 'var(--shadow-gold)' }}
            >
              {(user.full_name || '').charAt(0).toUpperCase()}
            </motion.div>
            <div className="profile-name">{user.full_name}</div>
            <div className="profile-mobile">{user.phone_number}</div>
            <div
              style={{
                fontSize: '0.8rem',
                background: 'rgba(185, 28, 28, 0.1)',
                color: 'var(--accent)',
                padding: '0.2rem 0.6rem',
                borderRadius: '20px',
                display: 'inline-block',
                marginTop: '0.5rem',
                fontWeight: 'bold',
                textTransform: 'capitalize',
              }}
            >
              {user.is_seller ? 'Buyer & Seller' : 'Buyer'} Account
            </div>
          </div>
          <nav>
            <motion.div
              whileTap={{ scale: 0.95 }}
              className={`profile-nav-item ${activeTab === 'shortlists' ? 'active' : ''}`}
              onClick={() => setActiveTab('shortlists')}
            >
              <Heart size={20} /> My Shortlists
            </motion.div>
            <motion.div
              whileTap={{ scale: 0.95 }}
              className={`profile-nav-item ${activeTab === 'enquiries' ? 'active' : ''}`}
              onClick={() => setActiveTab('enquiries')}
            >
              <MessageSquare size={20} /> My Enquiries
            </motion.div>
            <motion.div
              whileTap={{ scale: 0.95 }}
              className="profile-nav-item logout"
              onClick={handleLogout}
            >
              <LogOut size={20} /> Logout
            </motion.div>
          </nav>
        </aside>

        <main className="profile-content">
          <AnimatePresence mode="wait">
            {activeTab === 'shortlists' && (
              <motion.div
                key="shortlists-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <h2>My Shortlisted Properties</h2>
                {loadingShortlists ? (
                  <div
                    className="property-grid"
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}
                  >
                    {[1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className="skeleton-shimmer"
                        style={{ height: '340px', borderRadius: 'var(--radius-xl)' }}
                      />
                    ))}
                  </div>
                ) : savedPropertiesList.length > 0 ? (
                  <div
                    className="property-grid"
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}
                  >
                    {savedPropertiesList.map((property, idx) => (
                      <ScrollReveal key={property.id} direction="up" delay={idx * 0.08}>
                        <PropertyCard property={property} />
                      </ScrollReveal>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    <Heart size={48} style={{ opacity: 0.2, margin: '0 auto 1rem' }} />
                    <p>You haven't shortlisted any properties yet.</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'enquiries' && (
              <motion.div
                key="enquiries-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <h2>My Enquiries & Activities</h2>
                {myEnquiries.length > 0 ? (
                  <div className="enquiry-list" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {myEnquiries.map((enq, index) => (
                      <ScrollReveal key={index} direction="up" delay={index * 0.06}>
                        <TiltCard
                          maxTilt={4}
                          className="enquiry-card glass"
                          style={{
                            padding: '1.5rem',
                            borderRadius: 'var(--radius-lg)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <div
                              className="enquiry-type"
                              style={{
                                fontWeight: '700',
                                color: 'var(--accent)',
                                fontSize: '0.95rem',
                                marginBottom: '0.25rem',
                              }}
                            >
                              {enq.title}
                            </div>
                            <div className="enquiry-message" style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>
                              {enq.message}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                              Status:{' '}
                              <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>
                                {enq.status}
                              </span>
                            </div>
                            {enq.progress && (
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                                Progress: {enq.progress}
                              </div>
                            )}
                          </div>
                          <div className="enquiry-date" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {new Date(enq.created_at || enq.timestamp).toLocaleDateString()}
                          </div>
                        </TiltCard>
                      </ScrollReveal>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    <MessageSquare size={48} style={{ opacity: 0.2, margin: '0 auto 1rem' }} />
                    <p>You haven't made any enquiries yet.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default UserProfile;
