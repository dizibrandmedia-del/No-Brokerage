// src/views/components/LocationPickerModal/LocationPickerModal.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import { X, MapPin, Navigation, Check, Search, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { reverseGeocode, getCurrentGpsLocation, CITY_COORDINATES } from '../../../controllers/services/locationService';
import './LocationPickerModal.css';

const LocationPickerModal = ({
  isOpen,
  onClose,
  onConfirm,
  initialCity = 'Lucknow',
  initialLat = 26.8467,
  initialLng = 80.9462
}) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const searchDebounceRef = useRef(null);

  const [currentCoords, setCurrentCoords] = useState({
    lat: parseFloat(initialLat) || 26.8467,
    lng: parseFloat(initialLng) || 80.9462
  });

  const [resolvedLocation, setResolvedLocation] = useState({
    address: '',
    locality: '',
    city: initialCity,
    pincode: '',
    lat: currentCoords.lat,
    lng: currentCoords.lng
  });

  const [loadingAddress, setLoadingAddress] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchInputRef = useRef(null);

  // Load Leaflet CSS dynamically
  useEffect(() => {
    const cssId = 'leaflet-css';
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link');
      link.id = cssId;
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
  }, []);

  // Reverse Geocoding via locationService controller
  const performReverseGeocode = async (lat, lng) => {
    setLoadingAddress(true);
    try {
      const loc = await reverseGeocode(lat, lng, initialCity);
      setResolvedLocation(loc);
    } catch (err) {
      console.error('Geocoding error:', err);
    } finally {
      setLoadingAddress(false);
    }
  };

  // Forward geocoding search via Nominatim
  const searchLocation = useCallback(async (query) => {
    if (!query || query.trim().length < 3) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }
    setSearchLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=6&countrycodes=in`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await response.json();
      setSearchResults(data || []);
      setShowDropdown(true);
    } catch (err) {
      console.error('Search error:', err);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => searchLocation(value), 400);
  };

  const handleSelectResult = (result) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);

    setCurrentCoords({ lat, lng });
    setSearchQuery(result.display_name.split(',').slice(0, 2).join(','));
    setShowDropdown(false);
    setSearchResults([]);

    if (mapRef.current && markerRef.current) {
      mapRef.current.setView([lat, lng], 16);
      markerRef.current.setLatLng([lat, lng]);
    }

    performReverseGeocode(lat, lng);
  };

  // Initialize and handle Map lifecycle
  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    let defaultCenter = [currentCoords.lat, currentCoords.lng];
    if (initialCity && CITY_COORDINATES[initialCity.toLowerCase()]) {
      const c = CITY_COORDINATES[initialCity.toLowerCase()];
      defaultCenter = [c.lat, c.lng];
    }

    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: defaultCenter,
        zoom: 14,
        zoomControl: true
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      const redIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `<div style="background:#b91c1c; width:24px; height:24px; border-radius:50%; border:3px solid white; box-shadow:0 0 10px rgba(0,0,0,0.4);"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker(defaultCenter, {
        draggable: true,
        icon: redIcon
      }).addTo(map);

      markerRef.current = marker;
      mapRef.current = map;

      performReverseGeocode(defaultCenter[0], defaultCenter[1]);

      marker.on('dragend', () => {
        const position = marker.getLatLng();
        setCurrentCoords({ lat: position.lat, lng: position.lng });
        performReverseGeocode(position.lat, position.lng);
      });

      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        setCurrentCoords({ lat, lng });
        performReverseGeocode(lat, lng);
      });
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Cleanup search debounce on unmount
  useEffect(() => {
    return () => clearTimeout(searchDebounceRef.current);
  }, []);

  const handleUseGps = async () => {
    setLocatingGps(true);
    try {
      const coords = await getCurrentGpsLocation();
      setCurrentCoords(coords);

      if (mapRef.current && markerRef.current) {
        mapRef.current.setView([coords.lat, coords.lng], 16);
        markerRef.current.setLatLng([coords.lat, coords.lng]);
      }

      await performReverseGeocode(coords.lat, coords.lng);
    } catch (err) {
      console.error('GPS location error:', err);
    } finally {
      setLocatingGps(false);
    }
  };

  const handleConfirm = () => {
    onConfirm(resolvedLocation);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="location-picker-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => { if (e.target === e.currentTarget) { setShowDropdown(false); } }}
        >
          <motion.div
            className="location-picker-container"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          >
            {/* Header */}
            <div className="location-picker-header">
              <div className="location-picker-title">
                <MapPin size={22} className="text-accent" />
                <div>
                  <h3>Pin Property Location on Map</h3>
                  <p>Search an address or drag the pin to your exact location</p>
                </div>
              </div>
              <button className="location-picker-close" onClick={onClose} aria-label="Close Map Modal">
                <X size={20} />
              </button>
            </div>

            {/* Search Bar */}
            <div className="location-search-bar">
              <div className="location-search-input-wrap">
                <Search size={18} className="location-search-icon" />
                <input
                  ref={searchInputRef}
                  type="text"
                  className="location-search-input"
                  placeholder="Search for an area, street, landmark..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                  autoComplete="off"
                />
                {searchLoading && <Loader size={16} className="location-search-spinner" />}
                {searchQuery && !searchLoading && (
                  <button
                    className="location-search-clear"
                    onClick={() => { setSearchQuery(''); setSearchResults([]); setShowDropdown(false); searchInputRef.current?.focus(); }}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Search Dropdown */}
              <AnimatePresence>
                {showDropdown && searchResults.length > 0 && (
                  <motion.ul
                    className="location-search-dropdown"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                  >
                    {searchResults.map((result, idx) => {
                      const parts = result.display_name.split(', ');
                      const primaryName = parts.slice(0, 2).join(', ');
                      const secondaryName = parts.slice(2, 5).join(', ');
                      return (
                        <motion.li
                          key={result.place_id || idx}
                          className="location-search-result"
                          onClick={() => handleSelectResult(result)}
                          whileHover={{ backgroundColor: 'var(--surface, #f8fafc)' }}
                        >
                          <MapPin size={14} className="result-pin-icon" />
                          <div className="result-text">
                            <span className="result-primary">{primaryName}</span>
                            {secondaryName && <span className="result-secondary">{secondaryName}</span>}
                          </div>
                        </motion.li>
                      );
                    })}
                  </motion.ul>
                )}
                {showDropdown && !searchLoading && searchResults.length === 0 && searchQuery.length >= 3 && (
                  <motion.div
                    className="location-search-empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    No results found. Try a different search term.
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Map Body */}
            <div className="location-picker-map-wrap" onClick={() => setShowDropdown(false)}>
              <div ref={mapContainerRef} className="location-picker-map" />

              <button
                className="use-gps-floating-btn"
                onClick={handleUseGps}
                disabled={locatingGps}
              >
                <Navigation size={16} />
                {locatingGps ? 'Locating...' : 'Use My GPS Location'}
              </button>
            </div>

            {/* Footer Address Preview Bar */}
            <div className="location-picker-footer">
              <div className="location-preview-text">
                <label>Selected Address Preview:</label>
                {loadingAddress ? (
                  <p className="loading-addr">Fetching address details from map pin...</p>
                ) : (
                  <p className="addr-value">
                    {resolvedLocation.address || 'Click or drag the pin on the map to select address.'}
                  </p>
                )}
              </div>

              <div className="location-picker-actions">
                <button className="btn-cancel-picker" onClick={onClose}>
                  Cancel
                </button>
                <button
                  className="btn-confirm-picker"
                  onClick={handleConfirm}
                  disabled={loadingAddress}
                >
                  <Check size={18} /> Confirm Location & Auto-fill
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LocationPickerModal;
