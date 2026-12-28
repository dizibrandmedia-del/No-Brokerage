import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowDown, ArrowUpRight, ShieldCheck, BadgeIndianRupee, Headphones } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { supabase } from '../../../controllers/services/supabase';
import { generateWhatsAppLink } from '../../../controllers/services/leadService';
import CounterNumber from '../../components/Motion/CounterNumber';
import HeroEnquiry from './HeroEnquiry';
import { cities } from '../searchOptions';

// Starting estimate supplied for the site, separate from measured browser visits.
const STARTING_ESTIMATE = 13568;

function getBrowserId() {
  try {
    const key = 'nb-home-visitor-v1';
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const id = window.crypto.randomUUID();
    localStorage.setItem(key, id);
    return id;
  } catch {
    return null;
  }
}

function TotalVisitors() {
  const [visitors, setVisitors] = useState(null);
  useEffect(() => {
    let active = true;
    let timer;
    let registered = false;
    async function updateVisitors() {
      clearTimeout(timer);
      // Local development and Vercel previews must not inflate production totals.
      const liveSite = ['nobrokerage.live', 'www.nobrokerage.live'].includes(window.location.hostname);
      const browserId = liveSite && !registered ? getBrowserId() : null;
      try {
        const { data, error } = await supabase.rpc('homepage_visitor_count', { browser_id: browserId });
        if (!active || error || !Number.isSafeInteger(data)) return;
        registered = true;
        setVisitors(data);
        timer = setTimeout(updateVisitors, 30000);
      } catch {
        // Keep the last successful total if the network goes offline.
      }
    }
    updateVisitors();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);
  return (
    <div className="hero-traffic">
      <span title="Starting estimate of 13,568 plus new browsers counted on this homepage">
        &#8776;{(STARTING_ESTIMATE + (visitors ?? 0)).toLocaleString('en-IN')} Total visitors
      </span>
    </div>
  );
}

export default function PropertyHero({ totals, onVerified, whatsappPhone }) {
  const reduceMotion = useReducedMotion();
  const stats = [[totals?.buyCount, 'For sale'], [totals?.rentCount, 'Rentals'], [totals?.pgCount, 'PG listings'], [cities.length, 'Cities']];
  return (
    <section className="hero-section" aria-labelledby="home-heading">
      <div className="hero-bg" />
      <div className="hero-overlay" />
      <div className="container hero-content">
        <div className="hero-summary">
          <nav className="hero-kicker" aria-label="Browse properties by city">
            {cities.map(name => <Link key={name} to={'/buy?city=' + encodeURIComponent(name)}>{name}</Link>)}
          </nav>
          <TotalVisitors />
          <h1 id="home-heading" className="hero-title">Find your dream property.<br /><em>Without brokerage.</em></h1>
          <p className="hero-intro">Buy or rent homes, plots and commercial spaces across three cities.</p>
          <div className="hero-ctas">
            <Link to="/buy">Explore Properties</Link><Link to="/sell">Post Property</Link>
          </div>
          <div className="hero-totals">
            {stats.map(([value,label]) => Number.isFinite(value) && <div key={label}>
              <strong>{reduceMotion ? value : <CounterNumber value={value} duration={1} />}</strong>{label}
            </div>)}
            <button aria-label="Scroll to property services" onClick={() => document.querySelector('.property-benefits')?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth' })}><ArrowDown size={20} /></button>
          </div>
        </div>
        <HeroEnquiry whatsappPhone={whatsappPhone} />
        <section className="property-benefits" aria-label="Property services">
          <div className="hero-help">
            <button onClick={onVerified}><ShieldCheck size={17} /> Get Verified List <ArrowUpRight size={14} /></button>
            <span><BadgeIndianRupee size={17} /> Zero brokerage</span>
            <span><MapPin size={17} /> Local expertise</span>
            <a href={generateWhatsAppLink('Hi NOBROKERAGE, I am looking for properties.', whatsappPhone)} target="_blank" rel="noreferrer"><Headphones size={17} /> WhatsApp support <ArrowUpRight size={14} /></a>
          </div>
        </section>
      </div>
    </section>
  );
}
