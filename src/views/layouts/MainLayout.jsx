// src/views/layouts/MainLayout.jsx
import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, Moon, Sun } from 'lucide-react';
import { useScroll } from '../../controllers/hooks/useScroll';
import { useLeadContext } from '../../controllers/context/LeadContext';
import { LEAD_SOURCES, LEAD_TYPES } from '../../models/leadTypes';
import { saveLead } from '../../controllers/services/leadService';
import Button from '../components/Button/Button';
import WhatsAppFloater from '../components/WhatsAppFloater/WhatsAppFloater';
import MobileStickyBar from '../components/MobileStickyBar/MobileStickyBar';
import LeadPopup from '../components/LeadPopup/LeadPopup';
import LoginPopup from '../components/LoginPopup/LoginPopup';
import AnimatedPage from '../components/Motion/AnimatedPage';
import CursorGlow from '../components/Motion/CursorGlow';
import { useAuth } from '../../controllers/context/AuthContext';
import { useSiteSettings } from '../../controllers/context/SiteSettingsContext';
import { generateWhatsAppLink } from '../../controllers/services/leadService';
import { AnimatePresence, motion } from 'framer-motion';
import './layouts.css';
import logoImg from '../../assets/logo.png';
import { ADMIN_PANEL_URL } from '../../controllers/utils/adminPanel';

const navItems = [
  { path: '/', label: 'Home' },
  { path: '/buy', label: 'Buy' },
  { path: '/sell', label: 'Sell' },
  { path: '/rent', label: 'Rent' },
  { path: '/reels', label: 'Reels' },
  { path: '/builders', label: 'Builders' },
  { path: '/construction', label: 'Home Services' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/careers', label: 'Careers' },
  { path: '/blogs', label: 'Blogs' },
];

const MainLayout = () => {
  const isScrolled = useScroll(50);
  const location = useLocation();
  const { openPopup, isPopupOpen } = useLeadContext();
  const { user, openLoginPopup } = useAuth();
  const { whatsappPhone, phoneDisplay, supportEmail, websiteUrl, phoneTel } = useSiteSettings();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('idle');

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const desktop = window.matchMedia('(min-width: 1000px)');
    const closeMenu = () => setIsMobileMenuOpen(false);
    const onKey = (event) => {
      if (event.key === 'Escape') closeMenu();
    };
    desktop.addEventListener('change', closeMenu);
    document.addEventListener('keydown', onKey);
    return () => {
      desktop.removeEventListener('change', closeMenu);
      document.removeEventListener('keydown', onKey);
    };
  }, [isMobileMenuOpen]);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) return;
    setNewsletterStatus('loading');
    const result = await saveLead({
      email: newsletterEmail,
      source: LEAD_SOURCES.NEWSLETTER,
      type: LEAD_TYPES.NEWSLETTER,
      name: 'Newsletter Subscriber',
    });
    if (result.success) {
      setNewsletterStatus('success');
      setNewsletterEmail('');
      setTimeout(() => setNewsletterStatus('idle'), 4000);
    } else {
      setNewsletterStatus('error');
      setTimeout(() => setNewsletterStatus('idle'), 4000);
    }
  };

  useEffect(() => {
    if (location.pathname === '/pricing' || location.pathname.startsWith('/property/')) return;
    const key = 'autoPopupShown:v2';
    if (isPopupOpen) {
      localStorage.setItem(key, 'true');
      return;
    }
    if (localStorage.getItem(key)) return;

    const timer = setTimeout(() => {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, 'true');
      openPopup('Get Verified Properties In Your City', LEAD_SOURCES.HOME_PAGE_AUTO, LEAD_TYPES.BUYER);
    }, 2500);

    return () => clearTimeout(timer);
  }, [openPopup, isPopupOpen, location.pathname]);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  return (
    <div className="main-layout">
      {/* Ambient Cursor Glow */}
      <CursorGlow />

      {/* Global Header */}
      <header className={`global-header ${isScrolled ? 'scrolled' : ''}`}>
        <div className="container header-container">
          <Link to="/" className="logo header-logo-container">
            <motion.img
              src={logoImg}
              alt="NoBrokerage Logo"
              className="logo-img header-logo-img"
              decoding="async"
              whileHover={{ scale: 1.05, rotate: -2 }}
              transition={{ type: 'spring', stiffness: 300 }}
            />
          </Link>

          <nav className="nav-links" style={{ position: 'relative' }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="nav-item"
                  style={{
                    position: 'relative',
                    color: isActive ? 'var(--accent)' : 'var(--text-main)',
                    fontWeight: isActive ? '700' : '500',
                  }}
                >
                  {item.label}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      style={{
                        position: 'absolute',
                        bottom: '-4px',
                        left: '10%',
                        right: '10%',
                        height: '3px',
                        borderRadius: '2px',
                        background: 'var(--accent)',
                        boxShadow: '0 2px 8px rgba(185, 28, 28, 0.5)',
                      }}
                      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
            {user && (
              <Link
                to="/chat"
                className="nav-item"
                style={{
                  position: 'relative',
                  color: location.pathname === '/chat' ? 'var(--accent)' : 'var(--text-main)',
                }}
              >
                Inbox
                {location.pathname === '/chat' && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    style={{
                      position: 'absolute',
                      bottom: '-4px',
                      left: '10%',
                      right: '10%',
                      height: '3px',
                      borderRadius: '2px',
                      background: 'var(--accent)',
                    }}
                    transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                  />
                )}
              </Link>
            )}
          </nav>

          <div className="header-actions">
            <motion.button
              className="theme-toggle"
              onClick={toggleTheme}
              whileTap={{ scale: 0.8, rotate: 180 }}
              whileHover={{ scale: 1.15 }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-main)',
                cursor: 'pointer',

                display: 'flex',
                alignItems: 'center',
              }}
            >
              {isDarkMode ? <Sun size={22} className="text-accent" /> : <Moon size={22} />}
            </motion.button>
            <Button
              variant="outline"
              magnetic
              onClick={() => window.open(generateWhatsAppLink('Hi NOBROKERAGE, I want to chat.', whatsappPhone), '_blank')}
            >
              Chat Now
            </Button>
            {user ? (
              <Link
                to="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  textDecoration: 'none',
                  color: 'inherit',
                }}
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'var(--accent)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    boxShadow: 'var(--shadow-gold)',
                  }}
                >
                  {(user.full_name || user.name || '').charAt(0).toUpperCase()}
                </motion.div>
              </Link>
            ) : (
              <Button variant="primary" magnetic onClick={openLoginPopup} className="desktop-only">
                Login
              </Button>
            )}
            <motion.button
              className="mobile-menu-toggle"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              whileTap={{ scale: 0.85 }}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </motion.button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              key="menu-backdrop"
              className="menu-backdrop"
              aria-hidden="true"
              onClick={() => setIsMobileMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          )}
          {isMobileMenuOpen && (
            <motion.nav
              key="menu-drawer"
              id="mobile-navigation"
              aria-label="Mobile navigation"
              className="mobile-nav"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
            >
              <div className="mobile-nav-heading">
                <img src={logoImg} alt="No Brokerage" width="64" height="64" />
                <button type="button" aria-label="Close menu" onClick={() => setIsMobileMenuOpen(false)}>
                  <X size={24} />
                </button>
              </div>
              <Link to="/" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
              <Link to="/buy" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Buy</Link>
              <Link to="/sell" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Sell</Link>
              <Link to="/rent" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Rent</Link>
              <Link to="/reels" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Reels</Link>
              {user && <Link to="/chat" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Inbox</Link>}
              <Link to="/builders" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Builders</Link>
              <Link to="/construction" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Construction</Link>
              <Link to="/pricing" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Pricing</Link>
              <Link to="/careers" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Careers</Link>
              <Link to="/blogs" className="mobile-nav-item" onClick={() => setIsMobileMenuOpen(false)}>Blogs</Link>
              {!user && (
                <div style={{ padding: '1rem', borderTop: '1px solid var(--border)' }}>
                  <Button
                    variant="primary"
                    style={{ width: '100%' }}
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openLoginPopup();
                    }}
                  >
                    Login / Signup
                  </Button>
                </div>
              )}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        <AnimatePresence mode="wait">
          <AnimatedPage key={location.pathname}>
            <Outlet />
          </AnimatedPage>
        </AnimatePresence>
      </main>

      {/* Global Footer */}
      <footer className="global-footer">
        <div className="footer-top-border"></div>
        <div className="container">
          <div className="footer-grid">
            {/* Brand Column */}
            <div className="footer-col brand-col">
              <Link to="/" className="logo footer-logo">
                <img src={logoImg} alt="NoBrokerage Logo" className="logo-img footer-logo-img" decoding="async" />
              </Link>
              <p className="footer-desc" style={{ marginBottom: '0.5rem', fontWeight: '600' }}>Buy • Sell • Rent • Build</p>
              <p className="footer-desc" style={{ fontSize: '0.88rem', color: 'var(--accent)' }}>Serving Ghazipur | Varanasi | Lucknow</p>
              <div className="social-links">
                <motion.a whileHover={{ y: -4, scale: 1.1 }} href="https://www.facebook.com/share/1M9ksKXpPs/" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Facebook"><svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M22.675 0h-21.35C.597 0 0 .597 0 1.325v21.351C0 23.403.597 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.597 1.323-1.324V1.325C24 .597 23.403 0 22.675 0z" /></svg></motion.a>
                <motion.a whileHover={{ y: -4, scale: 1.1 }} href="#!" className="social-icon" aria-label="Twitter"><svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723 10.054 10.054 0 01-3.127 1.184 4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06c0 2.39 1.69 4.38 3.946 4.83a4.902 4.902 0 01-2.224.084 4.928 4.928 0 004.6 3.419A9.9 9.9 0 010 19.54a13.94 13.94 0 007.548 2.212c9.057 0 14.01-7.506 14.01-14.01 0-.213-.005-.425-.014-.636A10.025 10.025 0 0024 4.59z" /></svg></motion.a>
                <motion.a whileHover={{ y: -4, scale: 1.1 }} href="https://www.instagram.com/nobrokerages?igsh=ZnhubnFtZW5jeXdl" target="_blank" rel="noopener noreferrer" className="social-icon" aria-label="Instagram"><svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" /></svg></motion.a>
                <motion.a whileHover={{ y: -4, scale: 1.1 }} href="#!" className="social-icon" aria-label="LinkedIn"><svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg></motion.a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="footer-col">
              <h4>Quick Links</h4>
              <div className="footer-links">
                <Link to="/about">About Us</Link>
                <Link to="/buy">Properties</Link>
                <Link to="/construction">Construction Services</Link>
                <Link to="/builders">Top Builders</Link>
                <Link to="/careers">Careers & Jobs</Link>
                <Link to="/pricing">Pricing</Link>
                <Link to="/blogs">Blogs & Articles</Link>
                <Link to="/contact">Contact Us</Link>
              </div>
            </div>

            {/* Legal Links */}
            <div className="footer-col">
              <h4>Legal & Policies</h4>
              <div className="footer-links">
                <Link to="/privacy">Privacy Policy</Link>
                <Link to="/terms">Terms & Conditions</Link>
                <Link to="/refund">Refund Policy</Link>
                <Link to="/disclaimer">Disclaimer</Link>
                {/* The admin panel is a separate site with its own login. */}
                {ADMIN_PANEL_URL && (
                  <a href={ADMIN_PANEL_URL} target="_blank" rel="noopener noreferrer">Admin Login</a>
                )}
              </div>
            </div>

            <div className="footer-col footer-contact">
              <h4>Contact Us</h4>
              <div className="contact-info-footer">
                <p>Email: <a href={`mailto:${supportEmail}`} style={{ color: 'inherit' }}>{supportEmail}</a></p>
                <p>Phone: <a href={`tel:${phoneTel}`} style={{ color: 'inherit' }}>{phoneDisplay}</a></p>
                <p>Web: <a href={websiteUrl} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>{websiteUrl.replace(/^https?:\/\//i, '')}</a></p>
              </div>
            </div>
          </div>
          <section className="footer-updates" aria-labelledby="footer-updates-title">
            <div>
              <h4 id="footer-updates-title">Stay Updated</h4>
              <p>Get the latest property deals and market updates by email.</p>
            </div>
            <div aria-live="polite">
              <form className="footer-updates-form" onSubmit={handleNewsletterSubmit}>
                <input
                  type="email"
                  aria-label="Email for property updates"
                  autoComplete="email"
                  placeholder="Enter your email"
                  className="footer-updates-input"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  required
                />
                <button type="submit" className="footer-updates-btn" disabled={newsletterStatus === 'loading'}>
                  {newsletterStatus === 'loading' ? 'Subscribing...' : 'Subscribe'}
                </button>
              </form>
              {newsletterStatus === 'success' && (
                <p style={{ color: '#22c55e', fontSize: '0.875rem', marginTop: '0.5rem', fontWeight: '500' }}>
                  ✓ Thank you for subscribing!
                </p>
              )}
              {newsletterStatus === 'error' && (
                <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.5rem', fontWeight: '500' }}>
                  Something went wrong. Please try again.
                </p>
              )}
            </div>
          </section>
          <div className="footer-bottom">
            <p>&copy; 2026 No Brokerage. All Rights Reserved.</p>
            <div className="footer-bottom-links">
              <span>Made with ❤️ in India</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Global Lead Generation Components */}
      <WhatsAppFloater />
      <MobileStickyBar />
      <LeadPopup />
      <LoginPopup />
    </div>
  );
};

export default MainLayout;
