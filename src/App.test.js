import { isAdminPath, publicWebsite } from './routes';

test('admin pages load separately from the public website', () => {
  for (const path of ['/admin','/admin/login','/admin/properties/23']) expect(isAdminPath(path)).toBe(true);
  for (const path of ['/','/administrator','/services/admin']) expect(isAdminPath(path)).toBe(false);
});

test('old website settings resolve locally without updating stored data', () => {
  expect(publicWebsite('https://nobrokerages.online/')).toBe('https://nobrokerage.live');
  expect(publicWebsite('https://example.org')).toBe('https://example.org');
});
