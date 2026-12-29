// src/views/pages/PropertyDetail/PropertyDetail.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Bed, Maximize, Building, CheckCircle, Calendar, MessageCircle, ShieldCheck } from 'lucide-react';
import { supabase } from '../../../controllers/services/supabase';
import { mapDbPropertyToUi } from '../../../controllers/services/dbMapping';
import { useAuth } from '../../../controllers/context/AuthContext';
import { sanitizePhoneInput } from '../../../controllers/utils/phoneInput';
import Button from '../../components/Button/Button';
import ScrollReveal from '../../components/Motion/ScrollReveal';
import TiltCard from '../../components/Motion/TiltCard';
import { motion } from 'framer-motion';
import PropertyAccess from './PropertyAccess';
import './PropertyDetail.css';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, openLoginPopup } = useAuth();

  const [response,setResponse]=useState(null);
  const [revision,setRevision]=useState(0);
  const viewer=user?.id||'guest';
  const requestKey=id+':'+viewer+':'+revision;
  const property=response?.key===requestKey ? response.property : null;
  const [failed,setFailed]=useState(false);
  const reload=()=>setRevision(n=>n+1);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Form inputs
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    let active=true;
    setLoading(true);
    setFailed(false);
    setActiveImageIndex(0);
    supabase.rpc('web_property_preview',{pid:id}).then(({data,error})=>{
      if(!active)return;
      setFailed(Boolean(error));
      setResponse({key:requestKey,property:data?{...mapDbPropertyToUi(data),access:data}:null});
      setLoading(false);
    });
    return ()=>{active=false;};
  }, [id,requestKey]);

  useEffect(() => {
    if (user) {
      setVisitorName(user.full_name || '');
      setVisitorPhone(user.phone_number || '');
    }
  }, [user]);

  const handleEnquire = async (e) => {
    e.preventDefault();
    if (!user) {
      openLoginPopup();
      return;
    }

    if (user.id === property.owner_id) {
      alert("This is your own property!");
      return;
    }

    try {
      const { error } = await supabase
        .from('enquiries')
        .insert({
          property_id: property.id,
          buyer_id: user.id,
          seller_id: property.owner_id,
          status: 'pending',
          source: 'website',
          message: `Site visit scheduled by ${visitorName} (Phone: ${visitorPhone}).`,
        });

      if (error) {
        alert('Failed to submit enquiry: ' + error.message);
      } else {
        alert('Site visit enquiry submitted successfully! The owner will contact you.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleChatWithOwner = async (e) => {
    e.preventDefault();
    if (!user) {
      openLoginPopup();
      return;
    }

    if (user.id === property.owner_id) {
      alert("This is your own property!");
      return;
    }

    try {
      const { data: existingChat, error: findError } = await supabase
        .from('chats')
        .select('id')
        .eq('property_id', property.id)
        .eq('buyer_id', user.id)
        .eq('seller_id', property.owner_id)
        .maybeSingle();

      if (findError) {
        console.error(findError);
        return;
      }

      if (existingChat) {
        navigate(`/chat?id=${existingChat.id}`);
      } else {
        const { data: newChat, error: createError } = await supabase
          .from('chats')
          .insert({
            property_id: property.id,
            buyer_id: user.id,
            seller_id: property.owner_id,
          })
          .select('id')
          .single();

        if (createError) {
          alert('Could not start chat room: ' + createError.message);
        } else if (newChat) {
          navigate(`/chat?id=${newChat.id}`);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || response?.key!==requestKey) {
    return (
      <div className="container" style={{ marginTop: '100px', padding: '2rem' }}>
        <div className="skeleton-shimmer" style={{ height: '400px', borderRadius: 'var(--radius-2xl)', marginBottom: '2rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          <div className="skeleton-shimmer" style={{ height: '300px', borderRadius: 'var(--radius-xl)' }} />
          <div className="skeleton-shimmer" style={{ height: '300px', borderRadius: 'var(--radius-xl)' }} />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="container section-padding text-center" style={{ marginTop: '80px' }}>
        <h2>{failed ? 'Could not load property. Please refresh.' : 'Property Not Found'}</h2>
        <Button variant="primary" onClick={() => navigate('/buy')} style={{ marginTop: '1rem' }}>
          Back to Listings
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      className="property-detail-page"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      style={{ marginTop: '80px' }}
    >
      {/* Hero Gallery */}
      <motion.div className="property-gallery-wrapper" variants={itemVariants}>
        <div className="property-gallery">
          <div className="gallery-main" style={{ overflow: 'hidden', position: 'relative' }}>
            <motion.div
              key={activeImageIndex}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="gallery-img-inner"
              style={{ backgroundImage: `url(${property.gallery[activeImageIndex] || property.gallery[0]})` }}
            />
          </div>
          <div className="gallery-sidebar">
            {property.gallery.slice(0, 4).map((img, index) => (
              <motion.div
                key={index}
                className="gallery-item"
                onClick={() => setActiveImageIndex(index)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                style={{ cursor: 'pointer' }}
              >
                <div className="gallery-img-inner" style={{ backgroundImage: `url(${img})` }} />
                {index === 3 && property.gallery.length > 4 && (
                  <div className="gallery-overlay">+{property.gallery.length - 4} More</div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {!property.access.unlocked ? (
        <PropertyAccess key={requestKey} access={property.access} user={user} login={openLoginPopup} reload={reload} />
      ) : <div className="container" style={{ padding: '3rem 1rem' }}>
        <div className="property-content-grid">
          {/* Left Column: Details */}
          <div className="property-main-details">
            <motion.div className="property-header" variants={itemVariants}>
              <div className="status-badge glass">{property.status}</div>
              <h1 className="property-title">{property.name}</h1>
              <p className="property-location">
                <MapPin size={18} /> {property.location}
              </p>
              <div className="property-price-huge gradient-text">{property.price}</div>
            </motion.div>

            <motion.div className="property-quick-specs glass" variants={itemVariants}>
              <div className="spec-item">
                <Bed size={24} className="text-accent" />
                <div>
                  <div className="spec-value">{property.type.split(' ')[0]}</div>
                  <div className="spec-label">Bedrooms</div>
                </div>
              </div>
              <div className="spec-item">
                <Maximize size={24} className="text-accent" />
                <div>
                  <div className="spec-value">{property.area}</div>
                  <div className="spec-label">Area</div>
                </div>
              </div>
              <div className="spec-item">
                <Building size={24} className="text-accent" />
                <div>
                  <div className="spec-value">{property.builder}</div>
                  <div className="spec-label">Owner/Builder</div>
                </div>
              </div>
            </motion.div>

            <ScrollReveal direction="up">
              <div className="property-section">
                <h2>Description</h2>
                <p className="property-description">{property.description}</p>
              </div>
            </ScrollReveal>

            {property.amenities && property.amenities.length > 0 && (
              <ScrollReveal direction="up">
                <div className="property-section">
                  <h2>Amenities</h2>
                  <div className="amenities-grid">
                    {property.amenities.map((amenity, index) => (
                      <motion.div
                        key={index}
                        className="amenity-item"
                        whileHover={{ x: 4, color: 'var(--accent)' }}
                      >
                        <CheckCircle size={20} className="text-success" />
                        <span>{amenity}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            )}

            <ScrollReveal direction="up">
              <div className="property-section">
                <h2>Location Advantage</h2>
                <div className="map-view-placeholder" style={{ height: '300px', minHeight: '300px' }}>
                  <div className="map-overlay-content" style={{ padding: '2rem' }}>
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                    >
                      <MapPin
                        size={48}
                        color="#ef4444"
                        style={{ marginBottom: '1rem', filter: 'drop-shadow(0 10px 8px rgba(239, 68, 68, 0.3))' }}
                      />
                    </motion.div>
                    <h3 style={{ color: 'var(--text-main)', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                      {property.location}
                    </h3>
                    <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
                      Explore this area coordinates: {property.latitude}, {property.longitude}
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Sticky Lead Sidebar */}
          <div className="property-sidebar-container">
            <TiltCard maxTilt={5}>
              <motion.div
                className="property-sticky-sidebar glass"
                initial={{ x: 30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
              >
                {property.access.phone && <a className="owner-call" href={'tel:+91'+property.access.phone}>Call owner · +91 {property.access.phone}</a>}
                <h3>Interested in this property?</h3>
                <p className="text-muted" style={{ marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                  Fill your details and the owner will get back to you.
                </p>
                <form onSubmit={handleEnquire} className="property-lead-form">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Your Name</label>
                    <input
                      type="text"
                      className="input-field"
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Mobile Number</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      className="input-field"
                      value={visitorPhone}
                      onChange={(e) => setVisitorPhone(sanitizePhoneInput(e.target.value))}
                      required
                    />
                  </div>

                  <div className="form-actions">
                    <Button
                      type="submit"
                      variant="primary"
                      magnetic
                      fullWidth
                      style={{
                        padding: '1rem',
                        fontSize: '1.05rem',
                        display: 'flex',
                        gap: '0.5rem',
                        justifyContent: 'center',
                      }}
                    >
                      <Calendar size={20} /> Schedule Site Visit
                    </Button>
                    <Button
                      variant="outline"
                      magnetic
                      fullWidth
                      style={{
                        marginTop: '1rem',
                        padding: '1rem',
                        fontSize: '1.05rem',
                        display: 'flex',
                        gap: '0.5rem',
                        justifyContent: 'center',
                      }}
                      onClick={handleChatWithOwner}
                    >
                      <MessageCircle size={20} /> Chat with Owner
                    </Button>
                  </div>
                </form>
                <div className="zero-brokerage-banner mt-4">
                  <ShieldCheck size={20} className="shield-icon" /> Zero Brokerage Guarantee
                </div>
              </motion.div>
            </TiltCard>
          </div>
        </div>
      </div>}
    </motion.div>
  );
};

export default PropertyDetail;
