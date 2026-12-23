// src/views/components/PropertyMap/PropertyMap.jsx
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';

// City center coordinates lookup
const cityCenters = {
  ghazipur: [25.5840, 83.5770],
  varanasi: [25.3176, 82.9739],
  lucknow: [26.8467, 80.9462],
};

const PropertyMap = ({ properties = [], activeCity = '' }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const navigate = useNavigate();


  useEffect(() => {
    // 1. Inject Leaflet CSS dynamically
    const cssId = 'leaflet-css';
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link');
      link.id = cssId;
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // 2. Determine initial map center
    let center = [26.8467, 80.9462]; // Default to Lucknow
    if (activeCity && cityCenters[activeCity.toLowerCase()]) {
      center = cityCenters[activeCity.toLowerCase()];
    } else if (properties.length > 0) {
      const firstValidProp = properties.find(p => p.latitude && p.longitude);
      if (firstValidProp) {
        center = [firstValidProp.latitude, firstValidProp.longitude];
      }
    }

    // 3. Initialize map if not created
    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        center: center,
        zoom: 12,
        zoomControl: true,
      });

      // Add OpenStreetMap tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapRef.current);
    } else {
      // Re-center map if active city or properties change
      mapRef.current.setView(center, 12);
    }

    // 4. Clear old markers
    markersRef.current.forEach(marker => {
      mapRef.current.removeLayer(marker);
    });
    markersRef.current = [];

    // 5. Add custom red pin markers
    const customMarkerIcon = L.divIcon({
      html: `
        <div style="width: 45px; height: 45px; display: flex; align-items: center; justify-content: center; position: relative;">
          <svg viewBox="0 0 24 24" width="45" height="45" fill="#D90429" style="position: absolute; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">
            <path d="M12 0C7.03 0 3 4.03 3 9c0 5.25 9 15 9 15s9-9.75 9-15c0-4.97-4.03-9-9-9z"/>
          </svg>
          <div style="width: 18px; height: 18px; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; z-index: 10; margin-bottom: 7px;">
            <svg viewBox="0 0 24 24" width="11" height="11" fill="#D90429">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
            </svg>
          </div>
        </div>
      `,
      className: 'custom-map-pin',
      iconSize: [45, 45],
      iconAnchor: [22.5, 45],
      popupAnchor: [0, -40]
    });

    properties.forEach(prop => {
      if (!prop.latitude || !prop.longitude) return;

      const marker = L.marker([prop.latitude, prop.longitude], { icon: customMarkerIcon }).addTo(mapRef.current);

      // Popup Content Card styling
      const popupHtml = `
        <div class="map-popup-card" style="font-family: 'Outfit', sans-serif; width: 220px; display: flex; flex-direction: column; gap: 0.5rem;">
          <div style="background-image: url('${prop.image}'); width: 100%; height: 110px; background-size: cover; background-position: center; border-radius: 6px;"></div>
          <div style="padding: 2px 0 0 0;">
            <div style="color: #D90429; font-weight: 700; font-size: 1.15rem; margin-bottom: 2px;">${prop.price}</div>
            <div style="font-weight: 700; font-size: 0.95rem; color: #0F172A; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${prop.name}</div>
            <div style="color: #64748B; font-size: 0.8rem; display: flex; align-items: center; gap: 4px; margin-bottom: 8px;">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${prop.location}</span>
            </div>
            <button id="popup-btn-${prop.id}" style="width: 100%; background: #0F172A; color: white; padding: 0.5rem; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; text-align: center; font-size: 0.85rem; transition: background 0.2s;">
              View Details
            </button>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        maxWidth: 250,
        className: 'leaflet-custom-popup',
      });

      // Bind details page navigate on popup button click
      marker.on('popupopen', () => {
        const btn = document.getElementById(`popup-btn-${prop.id}`);
        if (btn) {
          btn.onclick = () => {
            navigate(`/property/${prop.id}`);
          };
        }
      });

      markersRef.current.push(marker);
    });

    // Clean up map container on unmount
    return () => {
      // We don't destroy map here since react re-renders can clean up inside ref checks
    };
  }, [properties, activeCity, navigate]);

  // Handle map destruction on component unmount
  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div 
        ref={mapContainerRef} 
        style={{ 
          width: '100%', 
          height: '100%', 
          borderRadius: 'var(--radius-lg)', 
          border: '1px solid var(--border)',
          overflow: 'hidden',
          zIndex: 1
        }} 
      />
      {/* Custom Popup Style Overrides */}
      <style>{`
        .leaflet-popup-content-wrapper {
          padding: 8px !important;
          border-radius: 12px !important;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1) !important;
        }
        .leaflet-popup-content {
          margin: 0 !important;
          width: 220px !important;
        }
        .leaflet-popup-close-button {
          top: 6px !important;
          right: 6px !important;
          color: white !important;
          background: rgba(0,0,0,0.5) !important;
          border-radius: 50% !important;
          width: 20px !important;
          height: 20px !important;
          line-height: 20px !important;
          font-size: 14px !important;
        }
      `}</style>
    </div>
  );
};

export default PropertyMap;
