import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  getAllServiceCategories,
  getAvailableCityServices,
  getServiceCities
} from '../../../controllers/services/serviceCatalogService';
import { useLeadContext } from '../../../controllers/context/LeadContext';
import { LEAD_SOURCES, LEAD_TYPES } from '../../../models/leadTypes';
import Button from '../../components/Button/Button';

const titleCase = (slug = '') =>
  slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

const ServiceLanding = () => {
  const { citySlug, categorySlug } = useParams();
  const { openPopup } = useLeadContext();
  const [city, setCity] = useState(null);
  const [category, setCategory] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const cities = await getServiceCities();
      const cats = await getAllServiceCategories();
      const matchedCity = cities.find((c) => c.slug === citySlug) || null;
      setCity(matchedCity);
      let matchedCategory = null;
      if (categorySlug) {
        matchedCategory = cats.find((c) => c.code === categorySlug || c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === categorySlug) || null;
      }
      setCategory(matchedCategory);
      if (matchedCity) {
        const rows = await getAvailableCityServices(matchedCity.id);
        setServices(matchedCategory ? rows.filter((r) => r.category_id === matchedCategory.id) : rows);
      } else setServices([]);
      const cityName = matchedCity?.name || titleCase(citySlug);
      const catName = matchedCategory?.name || (categorySlug ? titleCase(categorySlug) : 'Home Services');
      document.title = `${catName} in ${cityName} | NoBrokerage`;
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) { meta = document.createElement('meta'); meta.setAttribute('name', 'description'); document.head.appendChild(meta); }
      meta.setAttribute('content', `Find verified ${catName.toLowerCase()} in ${cityName} with NoBrokerage.`);
      setLoading(false);
    })();
  }, [citySlug, categorySlug]);

  const cityName = city?.name || titleCase(citySlug);
  const heading = category ? `${category.name} in ${cityName}` : `Construction & Home Services in ${cityName}`;

  return (
    <div>
      <div style={{ background: 'var(--primary)', color: 'white', padding: '4.5rem 0' }}>
        <div className="container">
          <p style={{ opacity: 0.85, marginBottom: '0.75rem' }}>
            <Link to="/construction" style={{ color: 'white' }}>Home Services</Link>{' / '}
            <Link to={`/services/${citySlug}`} style={{ color: 'white' }}>{cityName}</Link>
            {category ? ` / ${category.name}` : ''}
          </p>
          <h1 style={{ fontSize: '2.4rem', marginBottom: '1rem' }}>{heading}</h1>
          <p style={{ maxWidth: 640, color: 'rgba(255,255,255,0.85)', marginBottom: '1.5rem' }}>
            {category?.description || `Verified partner services in ${cityName}. Enquire once — NoBrokerage coordinates partners and quotations.`}
          </p>
          <Button variant="accent" onClick={() => openPopup(category ? `Enquire: ${category.name}` : `Services in ${cityName}`, LEAD_SOURCES.CONSTRUCTION_QUOTE, category?.name || LEAD_TYPES.CONSTRUCTION)}>
            Submit enquiry
          </Button>
        </div>
      </div>
      <div className="container section-padding">
        {loading ? <p className="text-muted">Loading...</p> : !city ? (
          <p>City not found or inactive. <Link to="/construction">Browse all services</Link></p>
        ) : (
          <>
            <h2 style={{ marginBottom: '1rem' }}>{category ? 'Available coverage' : `Services available in ${cityName}`}</h2>
            {services.length === 0 ? (
              <p className="text-muted">Partner coverage is being onboarded. You can still submit an enquiry.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                {services.map((s) => (
                  <div key={s.category_id} style={{ border: '1px solid var(--border-color)', borderRadius: 12, padding: '1rem' }}>
                    <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>{s.category_name}</h3>
                    <p className="text-muted" style={{ fontSize: '0.9rem', minHeight: 60 }}>{s.category_description}</p>
                    <Link to={`/services/${citySlug}/${s.category_code}`} style={{ fontWeight: 600, fontSize: 14 }}>
                      View {s.category_name.split('&')[0].trim()} in {cityName}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ServiceLanding;
