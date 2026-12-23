// src/views/components/LeadPopup/LeadPopup.jsx
import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLeadContext } from '../../../controllers/context/LeadContext';
import { useSiteSettings } from '../../../controllers/context/SiteSettingsContext';
import { saveLead, generateWhatsAppLink } from '../../../controllers/services/leadService';
import { LEAD_SOURCES, LEAD_TYPES } from '../../../models/leadTypes';
import Input from '../Input/Input';
import Button from '../Button/Button';
import '../components.css';

const LeadPopup = () => {
  const { isPopupOpen, popupData, closePopup } = useLeadContext();
  const { whatsappPhone } = useSiteSettings();
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    city: '',
    plotSize: '',
    constructionType: 'Residential',
    budget: '',
    requirement: ''
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isPopupOpen) {
      setSubmitted(false);
      setFormData({
        name: '',
        mobile: '',
        city: '',
        plotSize: '',
        constructionType: 'Residential',
        budget: '',
        requirement: ''
      });
    }
  }, [isPopupOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const isBuilderJoin = popupData?.source === LEAD_SOURCES.BUILDER_JOIN || (popupData?.type === LEAD_TYPES.BUILDER && popupData?.title?.toLowerCase().includes('builder'));
  const isConstruction = popupData?.type === LEAD_TYPES.CONSTRUCTION || popupData?.source === LEAD_SOURCES.CONSTRUCTION_QUOTE;

  let popupTitle = popupData?.title || 'Get Details';
  if (isBuilderJoin && (popupTitle === 'Join as Builder' || popupTitle === 'Get Details')) {
    popupTitle = 'Become a Builder Partner';
  } else if (isConstruction && (popupTitle === 'Get Construction Quote' || popupTitle === 'Get Details')) {
    popupTitle = 'Get Free Construction Estimate';
  }

  let subtitleText = 'Fill the form to get instant access to verified properties.';
  let buttonText = 'Get Details';

  if (isBuilderJoin) {
    subtitleText = 'Fill the form to register your company and start receiving genuine customer enquiries.';
    buttonText = 'Join Now';
  } else if (isConstruction) {
    subtitleText = 'Fill in your details to receive a customized construction cost estimate from our experts.';
    buttonText = 'Get Free Estimate';
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const savePayload = {
      ...formData,
      source: popupData.source,
      type: popupData.type,
      requirement: isConstruction 
        ? `Plot Size: ${formData.plotSize || 'N/A'}, Type: ${formData.constructionType || 'Residential'}, Budget: ${formData.budget || 'N/A'}. ${formData.requirement}`
        : formData.requirement
    };

    await saveLead(savePayload);
    setSubmitted(true);
    
    // Redirect to WhatsApp after 2 seconds
    setTimeout(() => {
      let msg = `Hi NOBROKERAGE, my name is ${formData.name}. I am looking for properties in ${formData.city}.`;
      if (isBuilderJoin) {
        msg = `Hi NOBROKERAGE, my name is ${formData.name}. I want to register as a Builder partner in ${formData.city}.`;
      } else if (isConstruction) {
        msg = `Hi NOBROKERAGE, my name is ${formData.name}. I want a construction estimate for ${formData.plotSize || ''} sq.ft (${formData.constructionType}) in ${formData.city}.`;
      }
      window.open(generateWhatsAppLink(msg, whatsappPhone), '_blank');
      closePopup();
    }, 2000);
  };

  return (
    <AnimatePresence>
      {isPopupOpen && (
        <motion.div 
          className="popup-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div 
            className="popup-content"
            initial={{ scale: 0.88, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.88, y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          >
          <button className="popup-close" onClick={closePopup}>
            <X size={20} />
          </button>
          
          <div className="popup-header">
            <h2 className="text-xl font-bold">{popupTitle}</h2>
            {!submitted && <p className="text-sm text-muted mt-2">{subtitleText}</p>}
          </div>

          <div className="popup-body">
            {submitted ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-success text-white rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">✓</div>
                <h3 className="text-lg font-bold">Thank You!</h3>
                <p className="text-muted mt-2">Your details have been saved. Redirecting to WhatsApp...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <Input label="Full Name" name="name" value={formData.name} onChange={handleChange} required />
                <Input label="Mobile Number" name="mobile" type="tel" value={formData.mobile} onChange={handleChange} required />
                <Input label="City" name="city" value={formData.city} onChange={handleChange} required />
                
                {isConstruction ? (
                  <>
                    <Input label="Plot Size (Sq. Ft.)" name="plotSize" placeholder="e.g. 1200" value={formData.plotSize} onChange={handleChange} required />
                    
                    <div className="input-group">
                      <label className="input-label">Construction Type</label>
                      <select 
                        className="input-field" 
                        name="constructionType" 
                        value={formData.constructionType} 
                        onChange={handleChange}
                      >
                        <option value="Residential">Residential</option>
                        <option value="Commercial">Commercial</option>
                      </select>
                    </div>

                    <Input label="Budget (Optional)" name="budget" placeholder="e.g. ₹25 - 30 Lacs" value={formData.budget} onChange={handleChange} />
                    <Input label="Requirement / Additional Notes (Optional)" name="requirement" value={formData.requirement} onChange={handleChange} />
                  </>
                ) : (
                  <Input 
                    label={isBuilderJoin ? "Company / Project Details" : "Requirement (e.g. 3BHK Buy)"} 
                    name="requirement" 
                    value={formData.requirement} 
                    onChange={handleChange} 
                  />
                )}
                
                <Button type="submit" variant="primary" fullWidth className="mt-4">
                  {buttonText}
                </Button>
              </form>
            )}
          </div>
        </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LeadPopup;
