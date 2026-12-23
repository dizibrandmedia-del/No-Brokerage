import React, { useEffect, useState } from 'react';
import { partnerService } from '../../services/partnerService';
import { supabase } from '../../services/supabase';
import { useAuth } from '../../controllers/auth';

const ServiceCities = () => {
  const { user, adminProfile, logAction } = useAuth();
  const [cities, setCities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

  const refresh = async () => {
    setLoading(true);
    const [c, cat, avail] = await Promise.all([
      partnerService.getCities(),
      partnerService.getCategories(),
      supabase.from('city_category_availability').select('*')
    ]);
    setCities(c.data || []);
    setCategories(cat.data || []);
    setAvailability(avail.data || []);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, []);

  const addCity = async (e) => {
    e.preventDefault();
    const cleanSlug = (slug || name).trim().toLowerCase().replace(/\s+/g, '-');
    const { data, error } = await supabase
      .from('service_cities')
      .insert([{ name: name.trim(), slug: cleanSlug, is_active: true }])
      .select('*')
      .single();
    if (error) { alert(error.message); return; }
    if (categories.length) {
      await supabase.from('city_category_availability').insert(
        categories.map((cat) => ({ city_id: data.id, category_id: cat.id, is_enabled: true }))
      );
    }
    await logAction(user?.id, adminProfile?.full_name || 'System', 'Add City', data.id, `Added city ${data.name}`);
    setName(''); setSlug(''); refresh();
  };

  const toggleCity = async (city) => {
    const { error } = await supabase.from('service_cities').update({ is_active: !city.is_active, updated_at: new Date().toISOString() }).eq('id', city.id);
    if (error) alert(error.message); else refresh();
  };

  const toggleAvailability = async (cityId, categoryId, currentlyEnabled) => {
    const existing = availability.find((a) => a.city_id === cityId && a.category_id === categoryId);
    if (existing) {
      await supabase.from('city_category_availability').update({ is_enabled: !currentlyEnabled }).eq('id', existing.id);
    } else {
      await supabase.from('city_category_availability').insert([{ city_id: cityId, category_id: categoryId, is_enabled: true }]);
    }
    refresh();
  };

  const isEnabled = (cityId, categoryId) => {
    const row = availability.find((a) => a.city_id === cityId && a.category_id === categoryId);
    return row ? row.is_enabled : false;
  };

  if (loading) return <div className="page-body"><div className="skeleton" style={{ height: 280 }} /></div>;

  return (
    <div className="page-body">
      <h1 className="page-title">Service Cities</h1>
      <p className="page-subtitle">Activate cities and category availability. Public SEO pages use active coverage.</p>
      <form onSubmit={addCity} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        <input className="search-input" style={{ paddingLeft: 12 }} placeholder="City name" required value={name} onChange={(e) => setName(e.target.value)} />
        <input className="search-input" style={{ paddingLeft: 12 }} placeholder="slug (optional)" value={slug} onChange={(e) => setSlug(e.target.value)} />
        <button type="submit" className="btn btn-primary btn-sm">Add city</button>
      </form>
      <div className="table-container">
        <table className="premium-table">
          <thead><tr><th>City</th><th>Slug</th><th>Status</th><th>Categories enabled</th><th></th></tr></thead>
          <tbody>
            {cities.map((city) => (
              <tr key={city.id}>
                <td style={{ fontWeight: 700 }}>{city.name}</td>
                <td><a href={`https://nobrokerage.live/services/${city.slug}`} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>/services/{city.slug}</a></td>
                <td><span className={`badge ${city.is_active ? 'badge-approved' : 'badge-disabled'}`}>{city.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxWidth: 420 }}>
                    {categories.map((cat) => {
                      const on = isEnabled(city.id, cat.id);
                      return (
                        <button key={cat.id} type="button" className={`btn btn-sm ${on ? 'btn-primary' : 'btn-secondary'}`} onClick={() => toggleAvailability(city.id, cat.id, on)} style={{ fontSize: 10 }}>
                          {cat.name.split('&')[0].trim()}
                        </button>
                      );
                    })}
                  </div>
                </td>
                <td><button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleCity(city)}>{city.is_active ? 'Deactivate' : 'Activate'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ServiceCities;
