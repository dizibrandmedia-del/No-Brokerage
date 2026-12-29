import { useEffect, useState } from 'react';
import { supabase } from '../../../controllers/services/supabase';
import defaults from './catalogue.json';

export default function useCatalogue() {
  const [catalogue, setCatalogue] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let mounted = true;
    async function read() {
      const {data, error} = await supabase.from('web_plan_prices').select('*');
      if (!mounted) return;
      if (error) return setError('Could not load prices. Please refresh.');
      const groups = defaults.map(group => ({
        ...group,
        items: group.items.map((item, index) => {
          const price = data.find(p => p.category === group.id && p.position_id === index && p.plan_name === item.name);
          return price && {...item, original: price.original, offer: price.offer, index};
        })
      }));
      if (groups.some(g => g.items.includes(undefined))) return setError('Price list changed. Please refresh.');
      setCatalogue(groups);
    }
    read();
    return () => { mounted = false; };
  }, []);
  return {catalogue, error, setCatalogue};
}