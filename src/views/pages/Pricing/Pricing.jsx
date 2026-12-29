import React, { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, BadgePercent, Building2, Check, ChevronRight, ClipboardList,
  House, KeyRound, MapPin, Megaphone, MessageSquare, Users, X
} from 'lucide-react';
import { useAuth } from '../../../controllers/context/AuthContext';
import useCatalogue from './useCatalogue';
import './Pricing.css';

const icons = { listings: House, business: Building2, buyers: Users, credits: KeyRound,
  requirements: ClipboardList, promotions: Megaphone, leads: MessageSquare };
const money = amount => '₹' + amount.toLocaleString('en-IN');

function PlanReview({ group, plan, onClose }) {
  const { user, openLoginPopup, isLoginPopupOpen } = useAuth();
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    if (!isLoginPopupOpen) node.showModal();
    return () => node.close();
  }, [isLoginPopupOpen]);

  return (
    <dialog ref={dialog} className="price-review" aria-labelledby="review-title"
      onCancel={onClose} onClick={event => { if (event.target === dialog.current) onClose(); }}>
      <div className="price-review-body">
        <button className="price-close" aria-label="Close review" onClick={onClose}><X size={20} /></button>
        <small>{user ? 'Checkout preview' : 'Plan preview'} · {group.label}</small>
        <h2 id="review-title">{plan.name}</h2>
        <p>{plan.detail}</p>
        <dl>
          <div><dt>Original price</dt><dd><s>{money(plan.original)}</s></dd></div>
          <div><dt>Offer discount</dt><dd>−{money(plan.original - plan.offer)}</dd></div>
          <div><dt>Offer price</dt><dd>{money(plan.offer)}{plan.monthly && ' / month'}</dd></div>
        </dl>
        <p>{group.id==='listings'?'Apply a listing coupon on the final step of Post Property.':group.id==='buyers'?'Open a property to select a buyer plan and apply your coupon.':'Plan preview'}</p>
        {user ? (['buyers','listings'].includes(group.id) && <Link className="price-action" to={group.id==='buyers'?'/buy':'/sell'}>{group.id==='buyers'?'Browse properties':'Post property'}</Link>) :
          <button className="price-action" onClick={openLoginPopup}>Log in to review checkout <ArrowRight size={17} /></button>}
      </div>
    </dialog>
  );
}

export default function Pricing() {
  const [params, setParams] = useSearchParams();
  const property = params.get('property');
  const context = property ? { property } : {};
  const {catalogue,error} = useCatalogue();
  useEffect(() => { window.scrollTo(0, 0); }, []);
  if(!catalogue) return <div style={{padding:'130px 6%'}}>{error||'Loading prices…'}</div>;
  const group = catalogue.find(g => g.id === params.get('group')) || catalogue[0];
  const selected = group.items.find((_, index) => String(index) === params.get('plan'));
  const Icon = icons[group.id];

  return (
    <div className="pricing-page">
      <section className="price-hero">
        <div className="container">
          <div className="price-location"><MapPin size={16} /> Ghazipur · Varanasi · Lucknow</div>
          {property && <Link style={{ color: 'white', textDecoration: 'underline' }} to={'/property/' + encodeURIComponent(property)}>&larr; Back to property</Link>}
          <h1>Plans &amp; pricing</h1>
          <p>Compare listing fees, subscriptions and promotions. Preview prices before you log in.</p>
        </div>
      </section>
      <div className="container price-layout">
        <nav aria-label="Pricing categories" className="price-nav">
          {catalogue.map(g => {
            const Symbol = icons[g.id];
            return <button key={g.id} aria-pressed={g === group} onClick={() => setParams({ ...context, group: g.id }, { replace: true })}>
              <Symbol size={18} /> {g.label}<ChevronRight size={15} />
            </button>;
          })}
        </nav>
        <section className="price-results" aria-labelledby="price-heading">
          <h2 id="price-heading">{group.title}</h2>
          <p>{group.description}</p>
          <div className="price-grid">
            {group.items.map((plan, index) => (
              <article className="price-card" key={group.id + index}>
                <div className="price-top"><Icon size={22} /><span><BadgePercent size={15} /> {money(plan.original-plan.offer)} OFF</span></div>
                <h3>{plan.name}</h3>
                <p>{plan.detail}</p>
                <div className="price-amount">
                  <small>Offer price <s aria-label="Original price">{money(plan.original)}</s></small>
                  <strong>{money(plan.offer)}</strong>{plan.monthly && ' / month'}
                </div>
                {plan.features.length > 0 && <ul>{plan.features.map(feature =>
                  <li key={feature}><Check size={16} />{feature}</li>)}</ul>}
                <button className="price-action" onClick={() => setParams({ ...context, group: group.id, plan: String(index) }, { replace: true })}>
                  Review plan <ArrowRight size={17} />
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
      {selected && <PlanReview key={group.id + params.get('plan')} group={group} plan={selected}
        onClose={() => setParams({ ...context, group: group.id }, { replace: true })} />}
    </div>
  );
}

