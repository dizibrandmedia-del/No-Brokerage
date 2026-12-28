// src/views/components/MobileStickyBar/MobileStickyBar.jsx
import React, { useState, useEffect } from 'react';
import { MessageCircle, Info, Download } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useLeadContext } from '../../../controllers/context/LeadContext';
import { LEAD_SOURCES, LEAD_TYPES } from '../../../models/leadTypes';
import { generateWhatsAppLink } from '../../../controllers/services/leadService';
import { useSiteSettings } from '../../../controllers/context/SiteSettingsContext';
import '../components.css';

const MobileStickyBar = () => {
  const { openPopup } = useLeadContext();
  const { whatsappPhone } = useSiteSettings();
  const [isVisible, setIsVisible] = useState(() => window.scrollY <= 8);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => setIsVisible(window.scrollY <= 8);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleWhatsApp = () => {
    const msg = "Hi, I'm looking for property options in Ghazipur / Varanasi / Lucknow.";
    window.open(generateWhatsAppLink(msg, whatsappPhone), '_blank');
  };

  const handleGetDetails = () => {
    openPopup('Get Verified Properties', LEAD_SOURCES.MOBILE_STICKY, LEAD_TYPES.BUYER);
  };

  const handleDownloadApp = () => {
    window.open('https://play.google.com/store/apps/details?id=com.nobrokerage.app', '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="mobile-sticky-bar"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: 'easeOut' }}
        >
          <div className="mobile-sticky-actions">
            <motion.button
              className="sticky-whatsapp"
              onClick={handleWhatsApp}
              whileTap={{ scale: 0.9 }}
              whileHover={{ y: -2 }}
            >
              <MessageCircle size={20} />
              <span>WhatsApp</span>
            </motion.button>
            <motion.button
              className="sticky-details"
              onClick={handleGetDetails}
              whileTap={{ scale: 0.9 }}
              whileHover={{ y: -2 }}
            >
              <Info size={20} />
              <span>Get Details</span>
            </motion.button>
            <motion.button
              className="sticky-app"
              aria-label="Download app on Google Play"
              onClick={handleDownloadApp}
              whileTap={{ scale: 0.9 }}
              whileHover={{ y: -2 }}
            >
              <Download size={20} />
              <span>App</span>
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MobileStickyBar;
