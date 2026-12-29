// src/views/pages/PropertyListing/PropertyListing.jsx
import React, { useState, useMemo, useEffect, useDeferredValue } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Map as MapIcon, List, SlidersHorizontal, MapPin, Search, Landmark } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PropertyCard from '../../components/PropertyCard/PropertyCard';
import PropertyMap from '../../components/PropertyMap/PropertyMap';
import ScrollReveal from '../../components/Motion/ScrollReveal';
import { supabase } from '../../../controllers/services/supabase';
import { mapDbPropertyToUi } from '../../../controllers/services/dbMapping';
import { SERVICE_AREA_PINCODES } from '../../../controllers/utils/locationValidator';
import { getSystemSetting } from '../../../controllers/services/systemSettingsService';
import './PropertyListing.css';

import { cities as CITIES, budgets, categories } from '../searchOptions';

const PropertyListing = ({ type = 'Buy' }) => {
  const [viewMode, setViewMode] = useState('list');
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [citiesList] = useState(CITIES);

  const [params] = useSearchParams();
  const city = params.get('city');
  const bhk = params.get('bhk');
  // Filter States
  const [filterCity, setFilterCity] = useState(CITIES.includes(city) ? city : '');
  const [filterLocality, setFilterLocality] = useState(params.get('locality') || '');
  const [filterBhk, setFilterBhk] = useState(['1', '2', '3', '4+'].includes(bhk) ? [bhk] : []);
  const category = Object.values(categories).find(name => name === params.get('category'));
  const [filterType, setFilterType] = useState(category ? [category] : []);
  const [filterBudget, setFilterBudget] = useState(params.get('budget') || '');
  const [availablePropertyTypes, setAvailablePropertyTypes] = useState([
    'Apartment', 'House / Villa', 'Plot / Land', 'Commercial', 'PG / Co-living', 'Warehouse / Godown', 'Penthouse'
  ]);

  useEffect(() => {
    const fetchPropertyTypes = async () => {
      const types = await getSystemSetting('property_types', null);
      if (types && Array.isArray(types) && types.length > 0) {
        setAvailablePropertyTypes(types);
      }
    };
    fetchPropertyTypes();
  }, []);

  // Use deferred values for text searches so input responsiveness is prioritized at 60 FPS
  const deferredLocality = useDeferredValue(filterLocality);
  const deferredCity = useDeferredValue(filterCity);

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('properties')
          .select('id,title,images,city,locality,location:city,price,bedrooms,area_sq_ft,property_type,status,is_for_sale,owner_id,furnishing,deposit,amenities');

        if (type === 'Buy') {
          query = query.eq('is_for_sale', true);
        } else {
          query = query.eq('is_for_sale', false);
        }

        query = query
          .eq('status', 'approved')
          .in('pincode', SERVICE_AREA_PINCODES)
          .order('is_featured', { ascending: false })
          .order('approved_at', { ascending: false, nullsFirst: false });

        const { data, error } = await query;
        if (error) {
          console.error('Error fetching properties from Supabase:', error);
        } else {
          const mapped = (data || []).map(row => ({...mapDbPropertyToUi(row), locality:row.locality || ''}));
          setProperties(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [type]);

  const toggleArrayFilter = (setter, state, value) => {
    if (state.includes(value)) {
      setter(state.filter((item) => item !== value));
    } else {
      setter([...state, value]);
    }
  };

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (deferredCity) {
        const cityLower = deferredCity.toLowerCase();
        const propCity = (p.city || '').toLowerCase();
        const propLoc = (p.location || '').toLowerCase();
        if (!propCity.includes(cityLower) && !propLoc.includes(cityLower)) return false;
      }

      if (
        deferredLocality &&
        !p.locality.toLowerCase().includes(deferredLocality.toLowerCase()) &&
        !p.name.toLowerCase().includes(deferredLocality.toLowerCase())
      )
        return false;

      if (filterBhk.length > 0) {
        const propBedrooms = String(p.bedrooms || 0);
        const matchesBhk =
          filterBhk.includes(propBedrooms) ||
          (filterBhk.includes('4+') && parseInt(propBedrooms) >= 4);
        if (!matchesBhk) return false;
      }

      if (filterType.length > 0) {
        const isMatch = filterType.some((selectedType) => {
          const dbType = (p.property_type || '').toLowerCase();
          if (selectedType === categories.Commercial) return /commercial|warehouse|office|shop|godown/.test(dbType);
          const keywords = selectedType.toLowerCase().split(/[\s/]+/);
          return keywords.some((kw) => kw.length > 1 && dbType.includes(kw));
        });
        if (!isMatch) return false;
      }

      if (filterBudget) {
        const price = parseFloat(p.rawPrice || 0);
        const range = budgets[type].find(([id]) => id === filterBudget);
        if (range && (price < range[2] || price > range[3])) return false;
      }

      return true;
    });
  }, [properties, deferredCity, deferredLocality, filterBhk, filterType, filterBudget, type]);

  return (
    <div className="listing-page bg-gray-50">
      <div className="listing-header-compact">
        <div className="container listing-header-inner">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="listing-title">Properties for {type}</h1>
            <p className="text-muted">
              {loading ? 'Loading properties...' : `Showing ${filteredProperties.length} verified results`}
            </p>
          </motion.div>

          <div className="view-toggle">
            <motion.button
              whileTap={{ scale: 0.92 }}
              className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={20} /> List
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.92 }}
              className={`view-toggle-btn ${viewMode === 'map' ? 'active' : ''}`}
              onClick={() => setViewMode('map')}
            >
              <MapIcon size={20} /> Map
            </motion.button>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1rem' }}>
        <div className="listing-layout">
          {/* Advanced Filter Sidebar */}
          <aside className="filter-sidebar glass">
            <div className="filter-sidebar-header">
              <h3
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  margin: 0,
                  fontSize: '1.25rem',
                  color: 'var(--text-main)',
                }}
              >
                <SlidersHorizontal size={20} /> Filters
              </h3>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="clear-filters-btn"
                onClick={() => {
                  setFilterCity('');
                  setFilterLocality('');
                  setFilterBhk([]);
                  setFilterType([]);
                  setFilterBudget('');
                }}
              >
                Clear All
              </motion.button>
            </div>

            <div className="filter-group">
              <label className="filter-label">City</label>
              <div className="filter-input-wrap">
                <MapPin size={18} className="filter-input-icon" />
                <select
                  className="filter-input with-icon"
                  value={filterCity}
                  onChange={(e) => setFilterCity(e.target.value)}
                >
                  <option value="">All Cities</option>
                  {citiesList.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Locality / Area</label>
              <div className="filter-input-wrap">
                <Search size={18} className="filter-input-icon" />
                <input
                  type="text"
                  className="filter-input with-icon"
                  placeholder="e.g. Bandra, Whitefield"
                  value={filterLocality}
                  onChange={(e) => setFilterLocality(e.target.value)}
                />
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Budget</label>
              <div className="filter-input-wrap">
                <Landmark size={18} className="filter-input-icon" />
                <select
                  className="filter-input with-icon"
                  value={filterBudget}
                  onChange={(e) => setFilterBudget(e.target.value)}
                >
                  <option value="">Any Budget</option>
                  {budgets[type].map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">BHK</label>
              <div className="pill-group">
                {['1', '2', '3', '4+'].map((bhk) => (
                  <motion.button
                    key={bhk}
                    whileTap={{ scale: 0.9 }}
                    className={`filter-pill ${filterBhk.includes(bhk) ? 'active' : ''}`}
                    onClick={() => toggleArrayFilter(setFilterBhk, filterBhk, bhk)}
                  >
                    {bhk} BHK
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Property Type</label>
              <div className="pill-group">
                {Array.from(new Set([...availablePropertyTypes, ...filterType])).map((ptype) => (
                  <motion.button
                    key={ptype}
                    whileTap={{ scale: 0.9 }}
                    className={`filter-pill ${filterType.includes(ptype) ? 'active' : ''}`}
                    onClick={() => toggleArrayFilter(setFilterType, filterType, ptype)}
                  >
                    {ptype}
                  </motion.button>
                ))}
              </div>
            </div>
          </aside>

          {/* Results Area */}
          <main className="listing-results">
            {loading ? (
              <div className="properties-listing-grid">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="skeleton-shimmer"
                    style={{ height: '360px', borderRadius: 'var(--radius-xl)' }}
                  />
                ))}
              </div>
            ) : viewMode === 'map' ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ width: '100%', height: '550px', borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}
              >
                <PropertyMap properties={filteredProperties} activeCity={filterCity} />
              </motion.div>
            ) : (
              <AnimatePresence mode="popLayout">
                <div className="properties-listing-grid">
                  {filteredProperties.length > 0 ? (
                    filteredProperties.map((property, idx) => (
                      <ScrollReveal key={property.id} direction="up" delay={Math.min(idx * 0.06, 0.3)}>
                        <PropertyCard property={property} />
                      </ScrollReveal>
                    ))
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="no-results-state glass"
                      style={{ padding: '3rem', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}
                    >
                      <h3>No properties match your exact filters.</h3>
                      <p>Try broadening your search criteria or clearing filters.</p>
                    </motion.div>
                  )}
                </div>
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default PropertyListing;
