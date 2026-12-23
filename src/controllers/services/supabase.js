import { createClient } from '@supabase/supabase-js';
import { isAdminPath } from '../../routes';

const url = process.env.REACT_APP_SUPABASE_URL;
const key = process.env.REACT_APP_SUPABASE_ANON_KEY;
if (!url || !key) throw new Error('Missing Supabase URL or anon key');

export const supabase = createClient(url, key, isAdminPath(window.location.pathname)
  ? { auth: { storageKey: 'nb-admin-' + new URL(url).hostname } }
  : {});
