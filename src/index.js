import { isAdminPath } from './routes';

if (isAdminPath(window.location.pathname)) {
  document.title = 'No Brokerage Admin';
  import('./admin/index');
} else {
  import('./website');
}
