import { publicSupportEmail, isAdminPath, publicWebsite } from './routes';

test('admin pages load separately from the public website', () => {
  for (const path of ['/admin','/admin/login','/admin/properties/23']) expect(isAdminPath(path)).toBe(true);
  for (const path of ['/','/administrator','/services/admin']) expect(isAdminPath(path)).toBe(false);
});

test('old website settings resolve locally without updating stored data', () => {
  expect(publicWebsite('https://nobrokerages.online/')).toBe('https://nobrokerage.live');
  expect(publicWebsite('https://example.org')).toBe('https://example.org');
});

test('legacy support addresses resolve to the current inbox', () => {
  for (const email of [undefined, ' ', 'team@nobrokerage.live', 'team@nobrokerages.online']) {
    expect(publicSupportEmail(email)).toBe('nobrteam@nobrokerage.live');
  }
  expect(publicSupportEmail('help@example.org')).toBe('help@example.org');
});
