// src/controllers/services/locationService.js

/**
 * City Center Coordinates Lookup Table
 */
export const CITY_COORDINATES = {
  lucknow: { lat: 26.8467, lng: 80.9462 },
  varanasi: { lat: 25.3176, lng: 82.9739 },
  ghazipur: { lat: 25.5788, lng: 83.5770 },
  bansi: { lat: 27.1685, lng: 82.8711 },
  gorakhpur: { lat: 26.7606, lng: 83.3732 },
  prayagraj: { lat: 25.4358, lng: 81.8463 },
  kanpur: { lat: 26.4499, lng: 80.3319 },
  noida: { lat: 28.5355, lng: 77.3910 },
  'delhi ncr': { lat: 28.6139, lng: 77.2090 },
};

/**
 * Reverse geocodes latitude and longitude coordinates into structured address details
 * using the OpenStreetMap Nominatim API.
 * 
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @param {string} defaultCity - Fallback city name
 * @returns {Promise<Object>} Formatted address, locality, city, pincode, lat, lng
 */
export const reverseGeocode = async (lat, lng, defaultCity = 'Lucknow') => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } }
    );

    if (!response.ok) {
      throw new Error(`Reverse geocoding HTTP error: ${response.status}`);
    }

    const data = await response.json();

    if (data && data.address) {
      const a = data.address;
      const street = [a.house_number, a.road || a.pedestrian].filter(Boolean).join(' ');
      const localityName = a.suburb || a.neighbourhood || a.residential || a.road || '';
      const cityName = a.city || a.town || a.county || a.state_district || defaultCity;
      const pincode = a.postcode || '';

      const addressParts = [
        street,
        localityName,
        cityName,
        a.state,
        pincode
      ].filter(Boolean);

      const formattedAddress = addressParts.length > 0 ? addressParts.join(', ') : data.display_name;

      return {
        address: formattedAddress,
        locality: localityName,
        city: cityName,
        pincode: pincode,
        lat: parseFloat(lat),
        lng: parseFloat(lng)
      };
    }
  } catch (err) {
    console.error('Reverse geocoding error in locationService:', err);
  }

  return {
    address: '',
    locality: '',
    city: defaultCity,
    pincode: '',
    lat: parseFloat(lat),
    lng: parseFloat(lng)
  };
};

/**
 * Obtains the device's current GPS location coordinates via navigator.geolocation.
 * 
 * @returns {Promise<{lat: number, lng: number}>}
 */
export const getCurrentGpsLocation = () => {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      (error) => {
        reject(error);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  });
};
