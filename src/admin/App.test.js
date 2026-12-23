import { createClient } from '@supabase/supabase-js';
jest.mock('@supabase/supabase-js', () => ({ createClient: jest.fn() }));

test('admin uses the shared backend with separate browser storage', () => {
  window.history.replaceState({}, '', '/admin/login');
  process.env.REACT_APP_SUPABASE_URL = 'https://test.example.org';
  process.env.REACT_APP_SUPABASE_ANON_KEY = 'test-key';
  createClient.mockReturnValue({});
  const { supabase } = require('./services/supabase');
  expect(supabase).toBeDefined();
  expect(createClient).toHaveBeenCalledWith('https://test.example.org', 'test-key',
    { auth: { storageKey: 'nb-admin-test.example.org' } });
});
