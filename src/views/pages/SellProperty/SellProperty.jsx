// src/views/pages/SellProperty/SellProperty.jsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  Building, CheckCircle, ArrowRight, ArrowLeft, MapPin, Flag, X, Plus, Pause,
  Home, Store, Sparkles, Trash2, Check, Layers, Briefcase
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../../controllers/services/supabase';
import { useAuth } from '../../../controllers/context/AuthContext';
import { mapDbPropertyToUi } from '../../../controllers/services/dbMapping';
import { CITY_COORDINATES } from '../../../controllers/services/locationService';
import { isAllowedPincode, LISTING_PINCODE_ERROR_MESSAGE } from '../../../controllers/utils/locationValidator';

import Button from '../../components/Button/Button';
import LocationPickerModal from '../../components/LocationPickerModal/LocationPickerModal';
import ListingCheckout, { SellerPayments } from './ListingCheckout';
import useCatalogue from '../Pricing/useCatalogue';
import './SellProperty.css';



function listingPlan(listingGroup,type, purpose) {
  const rent = purpose === 'For Rent';
  let name = rent ? 'Residential Rental' : 'House / Flat Sale';
  if (type.startsWith('Plot')) name = 'Plot / Land';
  if (type.startsWith('Warehouse')) name = 'Warehouse / Godown';
  if (/^(Shop|Office)/.test(type)) name = rent ? 'Commercial Rental' : 'Commercial Property';
  return listingGroup.items.find(plan => plan.name === name);
}

const STEPS = [
  'Property Type',
  'Property Details',
  'Location Details',
  'Pricing Details',
  'Select Amenities',
  'Property Photos',
  'Walkthrough Reel & Review'
];

const BRAND_MUSIC_TRACKS = [
  { title: 'Chill Lo-Fi Beat', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { title: 'Acoustic Guitar Strum', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { title: 'Smooth Jazz Saxophone', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { title: 'Modern Synthwave', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' }
];

const AMENITIES_LIST = [
  { name: 'Lift', icon: 'elevator' },
  { name: 'Parking', icon: 'parking' },
  { name: 'Gym', icon: 'gym' },
  { name: 'Swimming Pool', icon: 'pool' },
  { name: 'Security', icon: 'shield' },
  { name: 'Power Backup', icon: 'zap' },
  { name: 'Clubhouse', icon: 'home' },
  { name: 'Play Area', icon: 'child' },
  { name: 'Garden', icon: 'tree' },
  { name: 'AC', icon: 'wind' },
  { name: 'Wi-Fi', icon: 'wifi' },
  { name: 'Water Heater', icon: 'thermometer' }
];

/**
 * Uploads a base64 `data:` URL to the property-images bucket and returns its
 * public URL. Anything that is already a normal URL is returned unchanged.
 */
const uploadIfDataUrl = async (source, prefix) => {
  if (!source || !source.startsWith('data:')) return source;
  const blob = await (await fetch(source)).blob();
  const subtype = (blob.type.split('/')[1] || 'bin').split(';')[0];
  const extension = { jpeg: 'jpg', quicktime: 'mov', 'svg+xml': 'svg' }[subtype] || subtype;
  const path = `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${extension}`;
  const { error } = await supabase.storage
    .from('property-images')
    .upload(path, blob, { contentType: blob.type });
  if (error) throw error;
  return supabase.storage.from('property-images').getPublicUrl(path).data.publicUrl;
};

const REEL_MAX_SECONDS = 60;
const REEL_MAX_SIZE_MB = 60;

const REVIEW_STATUS_LABELS = {
  pending: 'IN REVIEW',
  approved: 'LIVE',
  rejected: 'NOT APPROVED',
  sold: 'SOLD',
  rented: 'RENTED',
};

const INITIAL_FORM_DATA = {
  // Step 1
  uploadPurpose: 'For Rent', // 'For Rent' or 'For Sale'
  property_type: 'PG on Rent',

  // Step 2
  title: '',
  description: '',
  // PG Specific
  property_for: 'Boys',
  available_from: '',
  total_rooms: 10,
  total_beds: 20,
  food_facility: 'Breakfast + Dinner',
  pg_type: 'Only Boys',
  bathroom_type: 'Attached',
  pg_sharing: 'Single sharing',
  // Generic / Residential / Commercial / Plot
  society_name: '',
  bedrooms: '2',
  bathrooms: '2',
  balconies: '1',
  furnishing: 'Semi-Furnished',
  area_sq_ft: '',
  floor_number: 'Ground',
  total_floors: '3',
  parking: 'Covered',
  facing: 'East',
  ownership_type: 'Freehold',
  property_age: '0-1 years',

  // Step 3
  address: '',
  locality: '',
  state: 'Uttar Pradesh',
  city: 'Lucknow',
  pincode: '',
  latitude: '26.8467',
  longitude: '80.9462',

  // Step 4
  price: '',
  deposit: '',
  maintenance: '',
  notice_period: '30 Days',
  included_in_rent: [],
  other_charges: '',

  // Step 5
  amenities: [],

  // Step 6
  images: [],
  newImageUrl: '',
  video_link: '',

  // Step 7
  video_url: '',
  thumbnail_url: '',
  reel_caption: '',
  music_url: '',
  music_title: '',
  hashtags: '',
};

const SellProperty = () => {
  const {catalogue,error:priceError}=useCatalogue();
  const { user, openLoginPopup } = useAuth();
  const navigate = useNavigate();

  // Wizard state
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [feePlan, setFeePlan] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [validationErrors, setValidationErrors] = useState({});

  // Properties list state
  const [properties, setProperties] = useState([]);
  const [loadingProperties, setLoadingProperties] = useState(true);

  // Walkthrough preview modal states
  const [previewReel, setPreviewReel] = useState(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [showReportsPanel, setShowReportsPanel] = useState(false);
  const [reelReports, setReelReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);

  // Video / Audio playback states inside preview modal
  const [isReelPlaying, setIsReelPlaying] = useState(true);
  const [audioPlayer, setAudioPlayer] = useState(null);
  const videoRef = useRef(null);
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const thumbnailInputRef = useRef(null);

  const handleImageFilesUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files || files.length === 0) return;

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, reader.result]
        }));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleVideoFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    e.target.value = '';

    // Same limits as the mobile app.
    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > REEL_MAX_SIZE_MB) {
      alert(`This video is ${Math.round(sizeMb)} MB. Reels can be up to ${REEL_MAX_SIZE_MB} MB.`);
      return;
    }
    const probe = document.createElement('video');
    probe.preload = 'metadata';
    const objectUrl = URL.createObjectURL(file);
    probe.onloadedmetadata = () => {
      URL.revokeObjectURL(objectUrl);
      if (probe.duration > REEL_MAX_SECONDS + 1) {
        alert(`This video is ${Math.round(probe.duration)} seconds long. Reels can be up to ${REEL_MAX_SECONDS} seconds.`);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          video_url: reader.result
        }));
      };
      reader.readAsDataURL(file);
    };
    probe.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      alert('This video format is not supported. Please choose another video.');
    };
    probe.src = objectUrl;
  };

  const handleThumbnailFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({
        ...prev,
        thumbnail_url: reader.result
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Fetch properties listed by current seller
  const fetchSellerProperties = async ({ silent = false } = {}) => {
    if (!user) return;
    if (!silent) setLoadingProperties(true);
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (error) console.error('Error fetching seller properties:', error);
      else {
        const mapped = (data || []).map(mapDbPropertyToUi);
        setProperties(mapped);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProperties(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSellerProperties();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // An admin may approve or reject a listing while this tab is in the
  // background: refresh the statuses when the seller comes back to it.
  useEffect(() => {
    if (!user) return undefined;
    const onFocus = () => fetchSellerProperties({ silent: true });
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Clean up audio players
  useEffect(() => {
    return () => {
      if (audioPlayer) {
        audioPlayer.pause();
      }
    };
  }, [audioPlayer]);

  // Fetch reports when reports panel is opened
  useEffect(() => {
    if (!previewReel || !showReportsPanel) return;

    const fetchReports = async () => {
      setLoadingReports(true);
      try {
        const { data, error } = await supabase
          .from('reel_reports')
          .select('*, users(full_name)')
          .eq('reel_id', previewReel.id)
          .order('created_at', { ascending: false });

        if (error) console.error('Error fetching reports:', error);
        else setReelReports(data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingReports(false);
      }
    };
    fetchReports();
  }, [previewReel, showReportsPanel]);

  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);

  const handleLocationConfirmed = (locationData) => {
    if (!isAllowedPincode(locationData.pincode)) {
      alert(LISTING_PINCODE_ERROR_MESSAGE);
      return;
    }
    setFormData(prev => ({
      ...prev,
      address: locationData.address || prev.address,
      locality: locationData.locality || prev.locality,
      city: locationData.city || prev.city,
      pincode: locationData.pincode || prev.pincode,
      latitude: String(locationData.lat),
      longitude: String(locationData.lng)
    }));
  };

  const updateForm = (field, value) => {
    setFormData(prev => {
      const nextState = { ...prev, [field]: value };
      if (field === 'city' && value) {
        const cityKey = value.toLowerCase();
        if (CITY_COORDINATES[cityKey]) {
          nextState.latitude = String(CITY_COORDINATES[cityKey].lat);
          nextState.longitude = String(CITY_COORDINATES[cityKey].lng);
        }
      }
      return nextState;
    });
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const setUploadPurpose = (purpose) => {
    let newType = formData.property_type;
    if (purpose === 'For Sale') {
      if (newType.includes('on Rent')) {
        newType = newType.replaceAll('on Rent', 'for Sale');
      }
    } else {
      if (newType.includes('for Sale')) {
        newType = newType.replaceAll('for Sale', 'on Rent');
      }
    }
    setFormData(prev => ({
      ...prev,
      uploadPurpose: purpose,
      property_type: newType
    }));
  };

  const toggleAmenity = (amenityName) => {
    setFormData(prev => {
      const exists = prev.amenities.includes(amenityName);
      const newAmenities = exists
        ? prev.amenities.filter(a => a !== amenityName)
        : [...prev.amenities, amenityName];
      return { ...prev, amenities: newAmenities };
    });
  };

  const toggleIncludedInRent = (item) => {
    setFormData(prev => {
      const exists = prev.included_in_rent.includes(item);
      const newItems = exists
        ? prev.included_in_rent.filter(i => i !== item)
        : [...prev.included_in_rent, item];
      return { ...prev, included_in_rent: newItems };
    });
  };

  const addImageUrl = () => {
    if (!formData.newImageUrl.trim()) return;
    const url = formData.newImageUrl.trim();
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, url],
      newImageUrl: ''
    }));
  };

  const removeImageUrl = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const validateStep = (step) => {
    const errors = {};
    const type = formData.property_type;
    const isPG = type.startsWith('PG');
    const isPlot = type.includes('Plot');
    const isResidential = type.includes('Flat') || type.includes('House') || type.includes('Room');

    if (step === 0) {
      if (!formData.property_type) {
        errors.property_type = 'Please select a property type';
      }
    } else if (step === 1) {
      if (!formData.title.trim()) errors.title = 'Title is required';
      if (!formData.description.trim()) errors.description = 'Description is required';

      if (isPG) {
        if (!formData.available_from) errors.available_from = 'Available date is required';
      }

      if (!isPlot && !isPG) {
        if (!formData.area_sq_ft) errors.area_sq_ft = 'Area is required';
        if (isResidential) {
          if (!formData.society_name.trim()) errors.society_name = 'Society name is required';
        }
      }

      if (isPlot) {
        if (!formData.area_sq_ft) errors.area_sq_ft = 'Plot area is required';
      }
    } else if (step === 2) {
      if (!formData.address.trim()) {
        errors.address = 'Address is required';
      } else if (formData.address.trim().length < 10) {
        errors.address = 'Detailed address (min 10 characters) is required';
      }
      if (!formData.city) errors.city = 'City is required';
      if (!formData.state) errors.state = 'State is required';
      if (!formData.pincode.trim()) {
        errors.pincode = 'Pincode is required';
      } else if (!/^\d{6}$/.test(formData.pincode.trim())) {
        errors.pincode = 'Pincode must be exactly 6 digits';
      } else if (!isAllowedPincode(formData.pincode)) {
        errors.pincode = LISTING_PINCODE_ERROR_MESSAGE;
      }
    } else if (step === 3) {
      if (!formData.price) errors.price = 'Price/Rent is required';
    } else if (step === 5) {
      let currentImages = [...formData.images];
      if (formData.newImageUrl.trim()) {
        currentImages.push(formData.newImageUrl.trim());
        setFormData(prev => ({
          ...prev,
          images: currentImages,
          newImageUrl: ''
        }));
      }
      if (currentImages.length === 0) {
        errors.images = 'Please add at least 1 image URL for your property';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (validateStep(currentStep)) {
      if (currentStep < STEPS.length - 1) {
        setCurrentStep(curr => curr + 1);
      } else {
        handleSubmit();
      }
    }
  };

  const handlePrev = () => {
    setValidationErrors({});
    setCurrentStep(curr => curr - 1);
  };

  const handleSubmit = async (payment) => {
    // A second click while the first save is running must not post twice.
    if (!user || isSubmitting) return;

    if (!isAllowedPincode(formData.pincode)) {
      alert(LISTING_PINCODE_ERROR_MESSAGE);
      return;
    }

    // Never publish a listing with a stock photo standing in for the property.
    const finalImages = formData.images.map((url) => url.trim()).filter(Boolean);
    if (finalImages.length === 0) {
      alert('Please add at least 1 image of your property.');
      return;
    }
    const priceValue = parseFloat(formData.price);
    if (!(priceValue > 0)) {
      alert('Please enter a valid price.');
      return;
    }

    if (!payment) {
      if(!catalogue) return alert(priceError||'Prices loading. Please try again.');
      setFeePlan(listingPlan(catalogue.find(g=>g.id==='listings'),formData.property_type, formData.uploadPurpose));
      return;
    }

    setIsSubmitting(true);
    try {
      // Files picked in the form are held as base64 data. Upload them to
      // storage and save their URLs, as the mobile app does: a row holding
      // base64 is huge, slows every listing query, and the app cannot show it.
      const uploadedImages = await Promise.all(
        finalImages.map((src) => uploadIfDataUrl(src, 'web'))
      );
      const reelVideoUrl = await uploadIfDataUrl(formData.video_url, 'reel');
      const reelThumbnailUrl = await uploadIfDataUrl(formData.thumbnail_url, 'cover');

      const type = formData.property_type;
      const isForSale = formData.uploadPurpose === 'For Sale';
      const isPG = type.startsWith('PG');
      const isPlot = type.includes('Plot');
      const isResidential = type.includes('Flat') || type.includes('House') || type.includes('Room');
      const isCommercial = type.includes('Shop') || type.includes('Office') || type.includes('Warehouse');

      const propertyData = {
        owner_id: user.id,
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: priceValue,
        location: formData.address,
        locality: formData.locality,
        city: formData.city,
        pincode: formData.pincode,
        latitude: parseFloat(formData.latitude) || null,
        longitude: parseFloat(formData.longitude) || null,
        images: uploadedImages,
        amenities: formData.amenities,
        video_link: formData.video_link || null,
        status: 'pending',
        property_type: type,
        is_for_sale: isForSale,
      };

      if (isPG) {
        propertyData.property_for = formData.property_for;
        propertyData.available_from = formData.available_from;
        propertyData.total_rooms = parseInt(formData.total_rooms) || 0;
        propertyData.total_beds = parseInt(formData.total_beds) || 0;
        propertyData.food_facility = formData.food_facility;
        propertyData.pg_type = formData.pg_type;
        propertyData.pg_sharing = formData.pg_sharing;
        propertyData.bathroom_type = formData.bathroom_type;
        propertyData.deposit = formData.deposit ? parseFloat(formData.deposit) : 0;
        propertyData.notice_period = formData.notice_period;
        propertyData.included_in_rent = formData.included_in_rent;
        propertyData.other_charges = formData.other_charges;
      } else if (isPlot) {
        propertyData.area_sq_ft = parseFloat(formData.area_sq_ft) || 0;
        propertyData.society_name = formData.society_name;
        propertyData.facing = formData.facing;
        propertyData.ownership_type = formData.ownership_type;
      } else {
        if (isResidential) {
          propertyData.bedrooms = parseInt(formData.bedrooms) || 0;
          propertyData.bathrooms = parseInt(formData.bathrooms) || 0;
          propertyData.society_name = formData.society_name;
          propertyData.balconies = formData.balconies;
        }
        if (isCommercial) {
          propertyData.bathrooms = parseInt(formData.bathrooms) || 0;
        }
        propertyData.area_sq_ft = parseFloat(formData.area_sq_ft) || 0;
        propertyData.furnishing = formData.furnishing;
        propertyData.property_age = formData.property_age;
        propertyData.floor_number = formData.floor_number;
        propertyData.total_floors = formData.total_floors;
        propertyData.parking = formData.parking;
        propertyData.facing = formData.facing;
        propertyData.maintenance = formData.maintenance ? parseFloat(formData.maintenance) : 0;
        propertyData.deposit = formData.deposit ? parseFloat(formData.deposit) : 0;
      }

      const video = formData.video_url || formData.thumbnail_url ? {
        video_url: reelVideoUrl || '', thumbnail_url: reelThumbnailUrl || uploadedImages[0],
        caption: formData.reel_caption || 'Check out ' + propertyData.title,
        music_url: formData.music_url || '', music_title: formData.music_title || '',
        hashtags: (formData.hashtags || '').split(',').map(h=>h.trim()).filter(Boolean)
      } : null;
      let receipt = null;
      if (payment.file) {
        receipt = user.id + '/' + crypto.randomUUID() + '.' + payment.file.type.split('/')[1];
        const {error} = await supabase.storage.from('web-listing-proofs').upload(receipt,payment.file);
        if (error) throw error;
      }
      const {error} = await supabase.rpc('web_listing_submit',{
        listing:propertyData,video,receipt,expected:payment.amount,code_input:payment.code,reference:payment.reference
      });
      if (error) throw error;
      alert('Submitted for verification. Check your payment status on the seller dashboard.');
      setFeePlan(null);
      setIsWizardOpen(false);
      setCurrentStep(0);
      setFormData(INITIAL_FORM_DATA);
      setValidationErrors({});
      fetchSellerProperties();
    } catch (e) {
      console.error(e);
      alert(e?.message ? `Could not submit. If already paid, do not pay again: ${e.message}` : 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLaunchWalkthrough = async (propertyId) => {
    try {
      const { data, error } = await supabase
        .from('property_reels')
        .select('*')
        .eq('property_id', propertyId)
        .maybeSingle();

      if (error) {
        console.error(error);
        return;
      }

      if (!data) {
        alert('No walkthrough reel uploaded for this property yet.');
        return;
      }

      setPreviewReel(data);
      setIsReelPlaying(true);
      setShowReportsPanel(false);
      setIsPreviewModalOpen(true);

      if (data.music_url) {
        const audio = new Audio(data.music_url);
        audio.loop = true;
        audio.play().catch(err => console.log('Audio autoplay blocked:', err));
        setAudioPlayer(audio);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const closePreviewModal = () => {
    setIsPreviewModalOpen(false);
    setPreviewReel(null);
    if (audioPlayer) {
      audioPlayer.pause();
      setAudioPlayer(null);
    }
  };

  const togglePreviewPlay = () => {
    if (isReelPlaying) {
      if (videoRef.current) videoRef.current.pause();
      if (audioPlayer) audioPlayer.pause();
      setIsReelPlaying(false);
    } else {
      if (videoRef.current) videoRef.current.play().catch(e => console.log(e));
      if (audioPlayer) audioPlayer.play().catch(e => console.log(e));
      setIsReelPlaying(true);
    }
  };

  const formatTimeAgo = (isoString) => {
    const diff = new Date() - new Date(isoString);
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  // Property types list mapping
  const baseTypes = [
    { base: 'PG on Rent', desc: 'Paying Guest accommodation', icon: BedIcon },
    { base: 'Room on Rent', desc: 'Single room for rent', icon: SingleBedIcon },
    { base: 'Flat / Apartment on Rent', desc: 'Entire flat or apartment', icon: BuildingIcon },
    { base: 'Plot on Rent', desc: 'Residential or commercial plot', icon: PlotIcon },
    { base: 'House / Villa', desc: 'Independent house or villa', icon: HomeIcon },
    { base: 'Shop / Commercial', desc: 'Shop, showroom or commercial space', icon: StoreIcon },
    { base: 'Office Space', desc: 'Office or co-working space', icon: OfficeIcon },
    { base: 'Warehouse / Godown', desc: 'Storage or warehouse space', icon: WarehouseIcon },
  ];

  const getCardTitle = (baseType) => {
    if (formData.uploadPurpose === 'For Sale') {
      if (baseType.includes('on Rent')) {
        return baseType.replaceAll('on Rent', 'for Sale');
      }
    }
    return baseType;
  };

  // --- UNAUTHENTICATED TEASER SCREEN ---
  if (!user) {
    return (
      <div className="seller-teaser-screen">
        <div className="teaser-card">
          <Building size={64} style={{ color: 'var(--accent)', marginBottom: '1.5rem' }} />
          <h2>List Your Property</h2>
          <p className="text-muted" style={{ fontSize: '1.1rem', marginTop: '0.5rem' }}>
            List your property for sale or rent. Review the listing fee and apply a coupon before submitting.
          </p>

          <div className="teaser-features-list">
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <CheckCircle size={20} style={{ color: '#10b981' }} />
              <strong>100% Zero Brokerage Fees</strong>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <CheckCircle size={20} style={{ color: '#10b981' }} />
              <strong>TikTok-style Walkthrough Reels</strong>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <CheckCircle size={20} style={{ color: '#10b981' }} />
              <strong>Real-Time Direct Chats with Buyers</strong>
            </div>
          </div>

          <Button variant="primary" size="large" onClick={openLoginPopup} style={{ width: '100%' }}>
            Login to Get Started
          </Button>
        </div>
      </div>
    );
  }

  // Helper flags for form steps
  const type = formData.property_type;
  const isPG = type.startsWith('PG');
  const isPlot = type.includes('Plot');
  const isResidential = type.includes('Flat') || type.includes('House') || type.includes('Room');
  const isCommercial = type.includes('Shop') || type.includes('Office') || type.includes('Warehouse');

  // --- WIZARD FORM ---
  if (isWizardOpen) {
    return (
      <div className="sell-property-page" style={{ marginTop: '80px' }}>
        <div className="split-layout-wrapper">
          {/* Left Visual Panel */}
          <div className="split-left" style={{ minHeight: 'calc(100vh - 80px)' }}>
            <div className="split-left-overlay"></div>
            <div className="split-left-image" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80')` }}></div>
            <div className="split-left-content">
              <span style={{ textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 'bold' }}>
                Step {currentStep + 1} of {STEPS.length}
              </span>
              <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginTop: '0.5rem' }}>{STEPS[currentStep]}</h1>
              <p style={{ marginTop: '1rem', color: 'rgba(255,255,255,0.8)' }}>
                {currentStep === 0 && 'Select whether you want to rent or sell, and choose your property classification card.'}
                {currentStep === 1 && 'Provide specific configuration details, room sharing, area, or society information.'}
                {currentStep === 2 && 'Where is your property located? Add pinning coordinates so buyers can locate you on the map.'}
                {currentStep === 3 && 'Set expected price/rent, security deposit, maintenance, and notice period policies.'}
                {currentStep === 4 && 'Highlight key facilities and amenities offered at your property.'}
                {currentStep === 5 && 'Add clear photo URLs to boost tenant and buyer response rates.'}
                {currentStep === 6 && 'Upload or add background music tracks for your short-form video walkthrough reel.'}
              </p>
            </div>
          </div>

          {/* Right Panel - Form */}
          <div className="split-right">
            {/* Step Tracker */}
            <div className="step-tracker">
              {STEPS.map((stepName, idx) => (
                <div key={stepName} className={`step-indicator ${idx === currentStep ? 'active' : ''} ${idx < currentStep ? 'completed' : ''}`} title={stepName}>
                  {idx < currentStep ? '✓' : idx + 1}
                </div>
              ))}
            </div>

            <form onSubmit={handleNext}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* STEP 1: PROPERTY TYPE & PURPOSE */}
                  {currentStep === 0 && (
                    <div className="step-content">
                      <h2 className="step-heading">I want to list</h2>
                      
                      {/* Rent vs Sale Segmented Toggle */}
                      <div className="segmented-toggle">
                        <button
                          type="button"
                          className={`segmented-btn ${formData.uploadPurpose === 'For Rent' ? 'active' : ''}`}
                          onClick={() => setUploadPurpose('For Rent')}
                        >
                          For Rent
                        </button>
                        <button
                          type="button"
                          className={`segmented-btn ${formData.uploadPurpose === 'For Sale' ? 'active' : ''}`}
                          onClick={() => setUploadPurpose('For Sale')}
                        >
                          For Sale
                        </button>
                      </div>

                      {/* Property Type Grid */}
                      <div className="type-cards-grid">
                        {baseTypes.map((item) => {
                          const cardTitle = getCardTitle(item.base);
                          const isSelected = formData.property_type === cardTitle;
                          const IconComp = item.icon;
                          return (
                            <div
                              key={item.base}
                              className={`type-card ${isSelected ? 'selected' : ''}`}
                              onClick={() => updateForm('property_type', cardTitle)}
                            >
                              <div className="type-card-icon">
                                <IconComp size={28} />
                              </div>
                              <div className="type-card-title">{cardTitle}</div>
                              <div className="type-card-desc">{item.desc}</div>
                            </div>
                          );
                        })}
                      </div>

                      {validationErrors.property_type && (
                        <span className="error-text">{validationErrors.property_type}</span>
                      )}

                      <div className="info-banner">
                        <CheckCircle size={20} className="info-banner-icon" />
                        <span>
                          {formData.uploadPurpose === 'For Rent'
                            ? 'You can add photos, set rent, and reach thousands of verified tenants.'
                            : 'You can add photos, set expected price, and reach thousands of verified buyers.'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: PROPERTY DETAILS */}
                  {currentStep === 1 && (
                    <div className="step-content">
                      <h2 className="step-heading">{isPG ? 'PG Details' : 'Property Details'}</h2>
                      
                      <div className="input-group">
                        <label className="input-label">{isPG ? 'PG Name *' : 'Property Title *'}</label>
                        <input
                          type="text"
                          className={`input-field ${validationErrors.title ? 'error' : ''}`}
                          value={formData.title}
                          onChange={e => updateForm('title', e.target.value)}
                          placeholder={isPG ? "e.g. Comfort PG, Green View PG" : "e.g. Modern 3BHK Apartment in Downtown"}
                        />
                        {validationErrors.title && <span className="error-text">{validationErrors.title}</span>}
                      </div>

                      {/* PG Specific Fields */}
                      {isPG ? (
                        <>
                          <div className="form-grid">
                            <div className="input-group">
                              <label className="input-label">Property For</label>
                              <select className="input-field" value={formData.property_for} onChange={e => updateForm('property_for', e.target.value)}>
                                <option value="Boys">Boys</option>
                                <option value="Girls">Girls</option>
                                <option value="Co-ed">Co-ed</option>
                              </select>
                            </div>
                            <div className="input-group">
                              <label className="input-label">Available From *</label>
                              <input
                                type="date"
                                className={`input-field ${validationErrors.available_from ? 'error' : ''}`}
                                value={formData.available_from}
                                onChange={e => updateForm('available_from', e.target.value)}
                              />
                              {validationErrors.available_from && <span className="error-text">{validationErrors.available_from}</span>}
                            </div>
                          </div>

                          <div className="form-grid">
                            <div className="input-group">
                              <label className="input-label">Total Rooms</label>
                              <div className="counter-input">
                                <button type="button" onClick={() => updateForm('total_rooms', Math.max(1, parseInt(formData.total_rooms || 1) - 1))}>-</button>
                                <span>{formData.total_rooms}</span>
                                <button type="button" onClick={() => updateForm('total_rooms', parseInt(formData.total_rooms || 1) + 1)}>+</button>
                              </div>
                            </div>
                            <div className="input-group">
                              <label className="input-label">Total Beds</label>
                              <div className="counter-input">
                                <button type="button" onClick={() => updateForm('total_beds', Math.max(1, parseInt(formData.total_beds || 1) - 1))}>-</button>
                                <span>{formData.total_beds}</span>
                                <button type="button" onClick={() => updateForm('total_beds', parseInt(formData.total_beds || 1) + 1)}>+</button>
                              </div>
                            </div>
                          </div>

                          <div className="form-grid">
                            <div className="input-group">
                              <label className="input-label">Food Facility</label>
                              <select className="input-field" value={formData.food_facility} onChange={e => updateForm('food_facility', e.target.value)}>
                                <option value="Breakfast + Dinner">Breakfast + Dinner</option>
                                <option value="All Meals">All Meals</option>
                                <option value="No Food">No Food</option>
                              </select>
                            </div>
                            <div className="input-group">
                              <label className="input-label">Bathroom Type</label>
                              <select className="input-field" value={formData.bathroom_type} onChange={e => updateForm('bathroom_type', e.target.value)}>
                                <option value="Attached">Attached</option>
                                <option value="Common">Common</option>
                                <option value="Mixed">Mixed</option>
                              </select>
                            </div>
                          </div>

                          <div className="input-group">
                            <label className="input-label">Room Sharing</label>
                            <select className="input-field" value={formData.pg_sharing} onChange={e => updateForm('pg_sharing', e.target.value)}>
                              <option value="Single sharing">Single sharing</option>
                              <option value="Double Sharing">Double Sharing</option>
                              <option value="3 Sharing">3 Sharing</option>
                              <option value="4 Sharing">4 Sharing</option>
                            </select>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Residential & Commercial & Plot Fields */}
                          {isResidential && (
                            <div className="input-group">
                              <label className="input-label">Society / Project Name *</label>
                              <input
                                type="text"
                                className={`input-field ${validationErrors.society_name ? 'error' : ''}`}
                                value={formData.society_name}
                                onChange={e => updateForm('society_name', e.target.value)}
                                placeholder="e.g. Godrej Woods"
                              />
                              {validationErrors.society_name && <span className="error-text">{validationErrors.society_name}</span>}
                            </div>
                          )}

                          {isResidential && (
                            <div className="form-grid">
                              <div className="input-group">
                                <label className="input-label">Bedrooms</label>
                                <select className="input-field" value={formData.bedrooms} onChange={e => updateForm('bedrooms', e.target.value)}>
                                  <option value="1">1 BHK</option>
                                  <option value="2">2 BHK</option>
                                  <option value="3">3 BHK</option>
                                  <option value="4">4 BHK</option>
                                  <option value="5">4+ BHK</option>
                                </select>
                              </div>
                              <div className="input-group">
                                <label className="input-label">Bathrooms</label>
                                <select className="input-field" value={formData.bathrooms} onChange={e => updateForm('bathrooms', e.target.value)}>
                                  <option value="1">1</option>
                                  <option value="2">2</option>
                                  <option value="3">3</option>
                                  <option value="4">3+</option>
                                </select>
                              </div>
                            </div>
                          )}

                          {isCommercial && (
                            <div className="input-group">
                              <label className="input-label">Washrooms</label>
                              <select className="input-field" value={formData.bathrooms} onChange={e => updateForm('bathrooms', e.target.value)}>
                                <option value="0">None</option>
                                <option value="1">1 Washroom</option>
                                <option value="2">2 Washrooms</option>
                                <option value="3">3+ Washrooms</option>
                              </select>
                            </div>
                          )}

                          {!isPlot && (
                            <div className="form-grid">
                              {isResidential && (
                                <div className="input-group">
                                  <label className="input-label">Balconies</label>
                                  <select className="input-field" value={formData.balconies} onChange={e => updateForm('balconies', e.target.value)}>
                                    <option value="0">0</option>
                                    <option value="1">1</option>
                                    <option value="2">2</option>
                                    <option value="3">3+</option>
                                  </select>
                                </div>
                              )}
                              <div className="input-group">
                                <label className="input-label">Furnishing</label>
                                <select className="input-field" value={formData.furnishing} onChange={e => updateForm('furnishing', e.target.value)}>
                                  <option value="Fully Furnished">Fully Furnished</option>
                                  <option value="Semi-Furnished">Semi-Furnished</option>
                                  <option value="Unfurnished">Unfurnished</option>
                                </select>
                              </div>
                            </div>
                          )}

                          <div className="form-grid">
                            <div className="input-group">
                              <label className="input-label">{isPlot ? 'Plot Area (Sq.Ft) *' : 'Area (Super Built-up Sq.Ft) *'}</label>
                              <input
                                type="number"
                                className={`input-field ${validationErrors.area_sq_ft ? 'error' : ''}`}
                                value={formData.area_sq_ft}
                                onChange={e => updateForm('area_sq_ft', e.target.value)}
                                placeholder="e.g. 1800"
                              />
                              {validationErrors.area_sq_ft && <span className="error-text">{validationErrors.area_sq_ft}</span>}
                            </div>

                            {isPlot && (
                              <div className="input-group">
                                <label className="input-label">Ownership Type</label>
                                <select className="input-field" value={formData.ownership_type} onChange={e => updateForm('ownership_type', e.target.value)}>
                                  <option value="Freehold">Freehold</option>
                                  <option value="Leasehold">Leasehold</option>
                                  <option value="Co-operative Society">Co-operative Society</option>
                                  <option value="Power of Attorney">Power of Attorney</option>
                                </select>
                              </div>
                            )}

                            {!isPlot && !type.includes('House') && (
                              <div className="input-group">
                                <label className="input-label">Floor Number</label>
                                <select className="input-field" value={formData.floor_number} onChange={e => updateForm('floor_number', e.target.value)}>
                                  <option value="Lower Basement">Lower Basement</option>
                                  <option value="Ground">Ground</option>
                                  <option value="1">1</option>
                                  <option value="2">2</option>
                                  <option value="3">3</option>
                                  <option value="4">4</option>
                                  <option value="5+">5+</option>
                                </select>
                              </div>
                            )}
                          </div>

                          {!isPlot && (
                            <div className="form-grid">
                              {!type.includes('House') && (
                                <div className="input-group">
                                  <label className="input-label">Total Floors</label>
                                  <select className="input-field" value={formData.total_floors} onChange={e => updateForm('total_floors', e.target.value)}>
                                    <option value="1">1</option>
                                    <option value="2">2</option>
                                    <option value="3">3</option>
                                    <option value="4">4</option>
                                    <option value="5">5</option>
                                    <option value="10">10</option>
                                    <option value="15+">15+</option>
                                  </select>
                                </div>
                              )}
                              <div className="input-group">
                                <label className="input-label">Parking</label>
                                <select className="input-field" value={formData.parking} onChange={e => updateForm('parking', e.target.value)}>
                                  <option value="None">None</option>
                                  <option value="Covered">Covered</option>
                                  <option value="Open">Open</option>
                                  <option value="Both">Both</option>
                                </select>
                              </div>
                            </div>
                          )}

                          <div className="input-group">
                            <label className="input-label">Facing Direction</label>
                            <select className="input-field" value={formData.facing} onChange={e => updateForm('facing', e.target.value)}>
                              <option value="North">North</option>
                              <option value="South">South</option>
                              <option value="East">East</option>
                              <option value="West">West</option>
                              <option value="North-East">North-East</option>
                              <option value="North-West">North-West</option>
                              <option value="South-East">South-East</option>
                              <option value="South-West">South-West</option>
                            </select>
                          </div>
                        </>
                      )}

                      <div className="input-group">
                        <label className="input-label">Property Description *</label>
                        <textarea
                          className={`input-field ${validationErrors.description ? 'error' : ''}`}
                          style={{ minHeight: '90px' }}
                          value={formData.description}
                          onChange={e => updateForm('description', e.target.value)}
                          placeholder="Describe rules, surrounding area, nearby landmark features, etc."
                        />
                        {validationErrors.description && <span className="error-text">{validationErrors.description}</span>}
                      </div>
                    </div>
                  )}

                  {/* STEP 3: LOCATION & COORDINATES */}
                  {currentStep === 2 && (
                    <div className="step-content">
                      <h2 className="step-heading">Location Details</h2>
                      
                      <div className="form-grid">
                        <div className="input-group">
                          <label className="input-label">State *</label>
                          <select className="input-field" value={formData.state} onChange={e => updateForm('state', e.target.value)}>
                            <option value="Uttar Pradesh">Uttar Pradesh</option>
                          </select>
                        </div>
                        <div className="input-group">
                          <label className="input-label">City * (Service Active Area)</label>
                          <select className={`input-field ${validationErrors.city ? 'error' : ''}`} value={formData.city} onChange={e => updateForm('city', e.target.value)}>
                            <option value="Lucknow">Lucknow</option>
                            <option value="Varanasi">Varanasi</option>
                            <option value="Ghazipur">Ghazipur</option>
                          </select>
                          {validationErrors.city && <span className="error-text">{validationErrors.city}</span>}
                        </div>
                      </div>

                      <div className="input-group">
                        <label className="input-label">Locality / Landmark</label>
                        <input
                          type="text"
                          className="input-field"
                          value={formData.locality}
                          onChange={e => updateForm('locality', e.target.value)}
                          placeholder="e.g. Near City Mall, Gomti Nagar"
                        />
                      </div>

                      <div className="input-group">
                        <label className="input-label">Detailed Address * (House / Street / Area)</label>
                        <textarea
                          className={`input-field ${validationErrors.address ? 'error' : ''}`}
                          style={{ minHeight: '70px' }}
                          value={formData.address}
                          onChange={e => updateForm('address', e.target.value)}
                          placeholder="Enter complete building & street address (min 10 characters)..."
                        />
                        {validationErrors.address && <span className="error-text">{validationErrors.address}</span>}
                      </div>

                      <div className="form-grid">
                        <div className="input-group">
                          <label className="input-label">Pincode *</label>
                          <input
                            type="text"
                            className={`input-field ${validationErrors.pincode ? 'error' : ''}`}
                            value={formData.pincode}
                            onChange={e => updateForm('pincode', e.target.value)}
                            placeholder="6 digit pincode e.g. 226001"
                          />
                          {validationErrors.pincode && <span className="error-text">{validationErrors.pincode}</span>}
                        </div>
                      </div>

                      <div style={{ marginTop: '1.25rem', padding: '1.25rem', background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                          <div>
                            <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '1rem', color: 'var(--text-main)', fontWeight: '600' }}>
                              📍 Pin Property Location on Map
                            </h4>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              Pin location on the map to auto-fill address, locality, city, and pincode.
                            </p>
                          </div>
                          <button 
                            type="button" 
                            style={{ padding: '0.65rem 1.25rem', fontSize: '0.9rem', cursor: 'pointer', borderRadius: 'var(--radius-lg)', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'var(--primary)', color: 'white', border: 'none', fontWeight: '600', boxShadow: '0 4px 12px rgba(185, 28, 28, 0.2)' }} 
                            onClick={() => setIsMapPickerOpen(true)}
                          >
                            <MapPin size={18} /> Select Location on Map
                          </button>
                        </div>

                        {(formData.address || formData.locality) && (
                          <div style={{ padding: '0.6rem 0.85rem', background: 'rgba(22, 101, 52, 0.08)', color: '#166534', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Check size={16} /> Location Set: {formData.locality ? `${formData.locality}, ` : ''}{formData.city} {formData.pincode ? `(${formData.pincode})` : ''}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Location Picker Modal */}
                  <LocationPickerModal
                    isOpen={isMapPickerOpen}
                    onClose={() => setIsMapPickerOpen(false)}
                    onConfirm={handleLocationConfirmed}
                    initialCity={formData.city}
                    initialLat={formData.latitude}
                    initialLng={formData.longitude}
                  />

                  {/* STEP 4: PRICING DETAILS */}
                  {currentStep === 3 && (
                    <div className="step-content">
                      <h2 className="step-heading">{isPG ? 'Rent & Pricing Details' : 'Pricing Details'}</h2>

                      <div className="form-grid">
                        <div className="input-group">
                          <label className="input-label">{isPG ? 'Rent per Bed (INR) *' : 'Expected Price (INR) *'}</label>
                          <input
                            type="number"
                            className={`input-field ${validationErrors.price ? 'error' : ''}`}
                            value={formData.price}
                            onChange={e => updateForm('price', e.target.value)}
                            placeholder={isPG ? "e.g. 6500" : "e.g. 4500000"}
                          />
                          {validationErrors.price && <span className="error-text">{validationErrors.price}</span>}
                        </div>
                        <div className="input-group">
                          <label className="input-label">Security Deposit (INR) - Optional</label>
                          <input
                            type="number"
                            className="input-field"
                            value={formData.deposit}
                            onChange={e => updateForm('deposit', e.target.value)}
                            placeholder="e.g. 13000"
                          />
                        </div>
                      </div>

                      <div className="form-grid">
                        <div className="input-group">
                          <label className="input-label">Maintenance Charges (INR) - Optional</label>
                          <input
                            type="number"
                            className="input-field"
                            value={formData.maintenance}
                            onChange={e => updateForm('maintenance', e.target.value)}
                            placeholder="e.g. 500"
                          />
                        </div>
                        <div className="input-group">
                          <label className="input-label">Notice Period</label>
                          <select className="input-field" value={formData.notice_period} onChange={e => updateForm('notice_period', e.target.value)}>
                            <option value="No Notice">No Notice</option>
                            <option value="15 Days">15 Days</option>
                            <option value="30 Days">30 Days</option>
                            <option value="2 Months">2 Months</option>
                          </select>
                        </div>
                      </div>

                      {isPG && (
                        <div className="input-group" style={{ marginTop: '1rem' }}>
                          <label className="input-label">Included in Rent</label>
                          <div className="checkbox-chips-grid">
                            {['Electricity', 'Wi-Fi', 'Water', 'Food', 'Housekeeping'].map(item => {
                              const isChecked = formData.included_in_rent.includes(item);
                              return (
                                <button
                                  type="button"
                                  key={item}
                                  className={`chip-button ${isChecked ? 'active' : ''}`}
                                  onClick={() => toggleIncludedInRent(item)}
                                >
                                  {isChecked ? '✓ ' : '+ '}{item}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="input-group">
                        <label className="input-label">Other Charges / Terms (Optional)</label>
                        <input
                          type="text"
                          className="input-field"
                          value={formData.other_charges}
                          onChange={e => updateForm('other_charges', e.target.value)}
                          placeholder="e.g. Parking fee, AC charges extra..."
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 5: AMENITIES */}
                  {currentStep === 4 && (
                    <div className="step-content">
                      <h2 className="step-heading">Select Amenities</h2>
                      <p className="subtitle">Select all facilities and features available at your property</p>

                      <div className="amenities-selection-grid">
                        {AMENITIES_LIST.map((item) => {
                          const isSelected = formData.amenities.includes(item.name);
                          return (
                            <div
                              key={item.name}
                              className={`amenity-chip-card ${isSelected ? 'selected' : ''}`}
                              onClick={() => toggleAmenity(item.name)}
                            >
                              <Sparkles size={20} className="amenity-icon" />
                              <span>{item.name}</span>
                              {isSelected && <Check size={16} className="amenity-check" />}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STEP 6: PHOTOS & VIDEO LINK */}
                  {currentStep === 5 && (
                    <div className="step-content">
                      <h2 className="step-heading">Property Photos</h2>
                      <p className="subtitle">Upload photos of your property directly from your device gallery or camera.</p>

                      {/* File Uploader Button */}
                      <input 
                        type="file" 
                        ref={imageInputRef} 
                        accept="image/*" 
                        multiple 
                        style={{ display: 'none' }} 
                        onChange={handleImageFilesUpload} 
                      />
                      
                      <div 
                        style={{ 
                          padding: '2.5rem 1.5rem', 
                          background: 'var(--surface)', 
                          border: '2px dashed var(--border-color)', 
                          borderRadius: 'var(--radius-xl)', 
                          textAlign: 'center', 
                          marginBottom: '1.5rem', 
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }} 
                        onClick={() => imageInputRef.current?.click()}
                      >
                        <div style={{ width: '56px', height: '56px', background: 'rgba(185,28,28,0.1)', color: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                          <Plus size={28} />
                        </div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: '600', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                          📷 Upload Photos from Gallery / Camera
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
                          Select multiple images (JPG, PNG, WEBP)
                        </p>
                      </div>

                      {/* Optional URL Paste Fallback */}
                      <div className="image-input-box" style={{ marginBottom: '1.5rem' }}>
                        <input
                          type="url"
                          className="input-field"
                          value={formData.newImageUrl}
                          onChange={e => updateForm('newImageUrl', e.target.value)}
                          placeholder="Or paste photo web URL (Optional)..."
                        />
                        <button type="button" className="add-img-btn" onClick={addImageUrl}>
                          <Plus size={18} /> Add URL
                        </button>
                      </div>

                      {validationErrors.images && <span className="error-text">{validationErrors.images}</span>}

                      {/* Image Gallery Grid */}
                      <div className="photos-gallery-grid">
                        {formData.images.map((imgUrl, index) => (
                          <div className="photo-preview-card" key={index}>
                            <img src={imgUrl} alt={`Property ${index + 1}`} />
                            <button
                              type="button"
                              className="remove-photo-btn"
                              onClick={() => removeImageUrl(index)}
                              title="Delete Photo"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="input-group" style={{ marginTop: '2rem' }}>
                        <label className="input-label">Property Video Link (YouTube / Vimeo / Drive) - Optional</label>
                        <input
                          type="url"
                          className="input-field"
                          value={formData.video_link}
                          onChange={e => updateForm('video_link', e.target.value)}
                          placeholder="e.g. https://youtube.com/watch?v=..."
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 7: WALKTHROUGH REEL & REVIEW */}
                  {currentStep === 6 && (
                    <div className="step-content">
                      <h2 className="step-heading">Walkthrough Reel & Review</h2>
                      <p className="subtitle">Upload a short vertical walkthrough video to boost visibility by 5x on the Reels feed!</p>

                      {/* Video File Uploader */}
                      <div className="input-group">
                        <label className="input-label">Walkthrough Video (.MP4, .MOV)</label>
                        <input 
                          type="file" 
                          ref={videoInputRef} 
                          accept="video/*" 
                          style={{ display: 'none' }} 
                          onChange={handleVideoFileUpload} 
                        />
                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                          <button 
                            type="button" 
                            style={{ padding: '0.75rem 1.25rem', cursor: 'pointer', borderRadius: 'var(--radius-lg)', background: 'var(--primary)', color: 'white', border: 'none', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }} 
                            onClick={() => videoInputRef.current?.click()}
                          >
                            📹 Upload Video from Gallery / Camera
                          </button>
                          {formData.video_url && (
                            <span style={{ fontSize: '0.88rem', color: '#166534', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                              <Check size={16} /> Video File Attached
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="form-grid">
                        <div className="input-group">
                          <label className="input-label">Reel Cover / Thumbnail</label>
                          <input 
                            type="file" 
                            ref={thumbnailInputRef} 
                            accept="image/*" 
                            style={{ display: 'none' }} 
                            onChange={handleThumbnailFileUpload} 
                          />
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <button 
                              type="button" 
                              style={{ padding: '0.65rem 1rem', cursor: 'pointer', borderRadius: 'var(--radius-lg)', background: 'var(--surface)', border: '1px solid var(--border-color)', color: 'var(--text-main)', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }} 
                              onClick={() => thumbnailInputRef.current?.click()}
                            >
                              🖼️ Select Thumbnail Image
                            </button>
                            {formData.thumbnail_url && (
                              <span style={{ fontSize: '0.85rem', color: '#166534', fontWeight: '600' }}>✓ Cover Selected</span>
                            )}
                          </div>
                        </div>
                        <div className="input-group">
                          <label className="input-label">Reel Caption</label>
                          <input
                            type="text"
                            className="input-field"
                            value={formData.reel_caption}
                            onChange={e => updateForm('reel_caption', e.target.value)}
                            placeholder="e.g. Beautiful sea breeze in this classic flat!"
                          />
                        </div>
                      </div>

                      <div className="form-grid">
                        <div className="input-group">
                          <label className="input-label">Background Music Track</label>
                          <select 
                            className="input-field" 
                            value={formData.music_url} 
                            onChange={e => {
                              const track = BRAND_MUSIC_TRACKS.find(t => t.url === e.target.value);
                              updateForm('music_url', e.target.value);
                              updateForm('music_title', track ? track.title : '');
                            }}
                          >
                            <option value="">Select background music</option>
                            {BRAND_MUSIC_TRACKS.map(track => (
                              <option key={track.url} value={track.url}>{track.title}</option>
                            ))}
                          </select>
                        </div>

                        <div className="input-group">
                          <label className="input-label">Hashtags (Comma separated)</label>
                          <input
                            type="text"
                            className="input-field"
                            value={formData.hashtags}
                            onChange={e => updateForm('hashtags', e.target.value)}
                            placeholder="e.g. #LucknowHomes, #NoBrokerage, #2BHK"
                          />
                        </div>
                      </div>

                      <div className="review-summary-box">
                        <h3>Summary Review</h3>
                        <div className="review-row">
                          <span>Listing Type:</span> <strong>{formData.uploadPurpose} - {formData.property_type}</strong>
                        </div>
                        <div className="review-row">
                          <span>Title:</span> <strong>{formData.title || 'N/A'}</strong>
                        </div>
                        <div className="review-row">
                          <span>Location:</span> <strong>{formData.address ? `${formData.address}, ${formData.city}` : 'N/A'}</strong>
                        </div>
                        <div className="review-row">
                          <span>Price / Rent:</span> <strong>₹{formData.price || '0'}</strong>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Navigation Action Buttons */}
              <div className="wizard-actions">
                {currentStep > 0 ? (
                  <Button type="button" variant="outline" icon={ArrowLeft} onClick={handlePrev}>
                    Back
                  </Button>
                ) : (
                  <Button type="button" variant="outline" onClick={() => setIsWizardOpen(false)}>
                    Cancel
                  </Button>
                )}
                
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  {currentStep === STEPS.length - 1 ? (isSubmitting ? 'Publishing…' : 'Pay or use coupon') : 'Next Step'} 
                  {currentStep !== STEPS.length - 1 && <ArrowRight size={18} style={{ display: 'inline', marginLeft: '0.25rem' }} />}
                </Button>
              </div>
            </form>
            {feePlan && <ListingCheckout plan={feePlan} formData={formData} busy={isSubmitting} onSubmit={handleSubmit}
              onClose={() => setFeePlan(null)} />}
          </div>
        </div>
      </div>
    );
  }

  // --- SELLER DASHBOARD ---
  return (
    <div className="seller-dashboard-wrapper">
      <SellerPayments seller={user.id} />
      <div className="seller-dashboard-header">
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: '800', color: 'var(--text-main)' }}>Seller Portal</h1>
          <p className="text-muted" style={{ marginTop: '0.25rem' }}>Welcome back, {user.full_name}. Manage your property listings below.</p>
        </div>
        <Button variant="accent" icon={Plus} onClick={() => setIsWizardOpen(true)}>
          Post New Property
        </Button>
      </div>

      {loadingProperties ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '200px', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ width: '30px', height: '30px', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <p className="text-muted">Loading your properties...</p>
        </div>
      ) : properties.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)' }}>
          <Building size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.5 }} />
          <h3>No properties listed yet!</h3>
          <p className="text-muted" style={{ marginTop: '0.5rem' }}>Click "Post New Property" to publish your first verified property deal.</p>
        </div>
      ) : (
        <div className="seller-properties-grid">
          {properties.map(prop => (
            <div className="seller-property-card" key={prop.id}>
              <div className="seller-property-img-wrap" style={{ backgroundImage: `url(${prop.image})` }}>
                <span className={`seller-property-status-badge ${prop.reviewStatus}`}>
                  {REVIEW_STATUS_LABELS[prop.reviewStatus] || prop.reviewStatus}
                </span>
              </div>
              <div className="seller-property-body">
                <div className="seller-property-price">{prop.price}</div>
                <h3 className="seller-property-title">{prop.name}</h3>
                <div className="seller-property-location">
                  <MapPin size={14} /> {prop.location}
                </div>

                {prop.reviewStatus === 'rejected' && (
                  <div className="seller-property-review-note">
                    <strong>Not approved:</strong> {prop.rejectionReason}
                    {prop.rejectionRemarks && <span> — {prop.rejectionRemarks}</span>}
                  </div>
                )}
                {prop.reviewStatus === 'pending' && (
                  <div className="seller-property-review-note pending">
                    Awaiting review by our team. It is not visible to buyers yet.
                  </div>
                )}

                <div className="seller-property-actions">
                  <Button variant="primary" fullWidth onClick={() => handleLaunchWalkthrough(prop.id)}>
                    Walkthrough Reel
                  </Button>
                  <Button variant="outline" fullWidth onClick={() => navigate(`/property/${prop.id}`)}>
                    View Details
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* WALKTHROUGH PREVIEW MODAL */}
      {isPreviewModalOpen && previewReel && (
        <div className="walkthrough-viewer-modal" onClick={closePreviewModal}>
          <div className="walkthrough-viewer-content" onClick={e => e.stopPropagation()}>
            
            {/* Header controls overlay */}
            <div className="walkthrough-header-actions">
              <button 
                className="walkthrough-action-icon" 
                onClick={() => setShowReportsPanel(!showReportsPanel)} 
                title="View reports/complaints"
                style={showReportsPanel ? { color: 'var(--accent)', background: 'white' } : {}}
              >
                <Flag size={18} />
              </button>
              <button className="walkthrough-action-icon" onClick={closePreviewModal} title="Close Preview">
                <X size={18} />
              </button>
            </div>

            {/* Media playback */}
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} onClick={togglePreviewPlay}>
              {previewReel.video_url ? (
                <video 
                  src={previewReel.video_url} 
                  ref={videoRef}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  loop 
                  playsInline
                  autoPlay
                  muted // Muted to only let background music play
                />
              ) : (
                <img src={previewReel.thumbnail_url} alt="Cover Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              )}

              {/* Play state indicator */}
              {!isReelPlaying && (
                <div style={{ position: 'absolute', background: 'rgba(0,0,0,0.5)', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', pointerEvents: 'none' }}>
                  <Pause size={24} fill="white" />
                </div>
              )}
            </div>

            {/* Slide-out complaints/reports panel */}
            {showReportsPanel && (
              <div className="reports-sidebar">
                <div className="reports-sidebar-header">
                  <h3>Walkthrough Reports</h3>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setShowReportsPanel(false)}>
                    <X size={18} />
                  </button>
                </div>
                
                <div className="reports-list">
                  {loadingReports ? (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading reports...</div>
                  ) : reelReports.length === 0 ? (
                    <div className="verified-badge">
                      <CheckCircle size={18} /> No reports yet!
                    </div>
                  ) : (
                    reelReports.map(report => (
                      <div className="report-item" key={report.id}>
                        <div className="report-reporter">@{report.users?.full_name || 'Anonymous'}</div>
                        <div className="report-reason">"{report.reason}"</div>
                        <div className="report-time">{formatTimeAgo(report.created_at)}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
            
          </div>
        </div>
      )}

    </div>
  );
};

// Helper SVG components for Property Cards
function BedIcon(props) {
  return <Building {...props} />;
}
function SingleBedIcon(props) {
  return <Home {...props} />;
}
function BuildingIcon(props) {
  return <Building {...props} />;
}
function PlotIcon(props) {
  return <Layers {...props} />;
}
function HomeIcon(props) {
  return <Home {...props} />;
}
function StoreIcon(props) {
  return <Store {...props} />;
}
function OfficeIcon(props) {
  return <Briefcase {...props} />;
}
function WarehouseIcon(props) {
  return <Building {...props} />;
}

export default SellProperty;
