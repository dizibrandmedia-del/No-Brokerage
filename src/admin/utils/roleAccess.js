// Role → allowed admin route prefixes (page-level locks per PRD roles).
const ALL = '*';

const ROLE_ROUTES = {
  'Super Admin': ALL,
  Admin: ALL,
  Moderator: ['/', '/properties', '/leads', '/chats', '/reels', '/blogs', '/careers'],
  'Sales Executive': ['/', '/leads', '/chats', '/reports'],
  'Partner Manager': ['/', '/leads', '/partners', '/cities', '/partner-portal', '/reports'],
  'Operations Coordinator': ['/', '/leads', '/reports'],
  'Finance Executive': ['/', '/finance', '/reports', '/leads'],
  Partner: ['/partner-portal']
};

export const canAccessPath = (role, pathname) => {
  if (pathname.split('?')[0] === '/pricing') return role === 'Super Admin';
  const allowed = ROLE_ROUTES[role] || [];
  if (allowed === ALL) return true;
  const path = pathname.split('?')[0];
  return allowed.some((prefix) => {
    if (prefix === '/') return path === '/';
    return path === prefix || path.startsWith(`${prefix}/`);
  });
};

export const filterNavItems = (role, navItems) => {
  if (!role) return navItems;
  if (ROLE_ROUTES[role] === ALL) return navItems;
  return navItems.filter((item) => {
    if (item.isHeader) return true;
    return canAccessPath(role, item.to);
  }).filter((item, index, arr) => {
    if (!item.isHeader) return true;
    const next = arr.slice(index + 1);
    for (const n of next) {
      if (n.isHeader) break;
      if (!n.isHeader && canAccessPath(role, n.to)) return true;
    }
    return false;
  });
};

export const homePathForRole = (role) => {
  if (role === 'Partner') return '/partner-portal';
  if (role === 'Finance Executive') return '/finance';
  if (['Sales Executive', 'Partner Manager', 'Operations Coordinator'].includes(role)) return '/leads';
  return '/';
};
