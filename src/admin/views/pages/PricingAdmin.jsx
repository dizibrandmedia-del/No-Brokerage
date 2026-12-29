import React, {useEffect, useState} from 'react';
import {supabase} from '../../services/supabase';
import useCatalogue from '../../../views/pages/Pricing/useCatalogue';
import './PricingAdmin.css';

export default function PricingAdmin(){
  const {catalogue,error,setCatalogue}=useCatalogue();
  const [category,setCategory]=useState('listings');
  const [coupons,setCoupons]=useState([]);
  const [busy,setBusy]=useState(false);
  const [note,setNote]=useState('');
  const [tab,setTab]=useState('prices');
  const group=catalogue?.find(g=>g.id===category);

  async function loadCoupons(){
    const {data,error}=await supabase.from('web_listing_coupons').select('*').order('expires_at',{ascending:false});
    if(error)setNote(error.message);
    else setCoupons(data);
  }
  useEffect(()=>{ loadCoupons(); },[]);
  async function save(e,p){
    e.preventDefault();
    const form=new FormData(e.currentTarget);
    const original=Number(form.get('original'));
    const offer=Number(form.get('offer'));
    if(offer>original)return setNote('Offer price cannot exceed the original price.');
    setBusy(true);
    const {error}=await supabase.from('web_plan_prices').update({original,offer})
      .eq('category',category).eq('position_id',p.index).eq('original',p.original).eq('offer',p.offer).select().single();
    setBusy(false);
    if(error)return setNote('Price could not be saved. Refresh to check for changes.');
    setCatalogue(prev=>prev.map(g=>g.id!==category?g:{...g,items:g.items.map(i=>i.index===p.index?{...i,original,offer}:i)}));
    setNote(p.name+' saved at ₹'+offer.toLocaleString('en-IN')+'.');
  }
  async function create(e){
    e.preventDefault();
    const form=e.currentTarget;
    const data=new FormData(form);
    const expiry=new Date(data.get('expiry'));
    if(!(expiry>Date.now()))return setNote('Choose a future expiry date.');
    setBusy(true);
    const {error}=await supabase.from('web_listing_coupons').insert({
      code:data.get('code').trim().toUpperCase(),discount_percent:Number(data.get('percent')),expires_at:expiry.toISOString()
    });
    if(!error){form.reset();await loadCoupons();}
    setNote(error?.code==='23505'?'This code already exists.':error?.message||'Coupon created.');
    setBusy(false);
  }
  async function toggle(c){
    setBusy(true);
    const {error}=await supabase.from('web_listing_coupons').update({active:!c.active}).eq('code',c.code).select().single();
    if(!error)await loadCoupons();
    setNote(error?.message||c.code+(c.active?' paused.':' resumed.'));
    setBusy(false);
  }
  const switchTo=t=>{setTab(t);setNote('');};
  return <div className="page-body price-admin">
    <h1 className="page-title">Pricing &amp; Coupons</h1>
    <p className="page-subtitle">Manage website prices and discounts for property listings and buyer plans.</p>
    <div className="pa-tabs">{['prices','coupons'].map(t=><button key={t} aria-pressed={tab===t} disabled={busy} onClick={()=>switchTo(t)}>{t==='prices'?'Plan pricing':'Coupons'}</button>)}</div>
    <div role="status">{note}</div>
    {tab==='prices'?<section>
      <label>Category<select value={category} disabled={busy} onChange={e=>{setCategory(e.target.value);setNote('');}}>
        {catalogue?.map(g=><option key={g.id} value={g.id}>{g.label} ({g.items.length})</option>)}
      </select></label>
      <p>{error||(!group?'Loading prices…':'Changes apply to new checkouts. Existing orders keep their submitted amount.')}</p>
      {group?.items.map(p=><form className="pa-row" key={category+p.index} onSubmit={e=>save(e,p)}>
        <div><strong>{p.name}</strong><small>{p.detail}</small></div>
        <label>Original ₹<input required type="number" name="original" min="1" max="9999999" defaultValue={p.original}/></label>
        <label>Offer ₹<input required type="number" name="offer" min="1" max="9999999" defaultValue={p.offer}/></label>
        <button disabled={busy}>Save</button>
      </form>)}
    </section>:<section>
      <h3>Create shared coupon</h3>
      <p>Applies to website listings and buyer plans until expiry. A 100% coupon covers the entire fee.</p>
      <form className="pa-row pa-new" onSubmit={create}>
        <label>Coupon code<input name="code" required pattern="[A-Za-z0-9_\-]{3,40}" title="3–40 letters, numbers, underscores or hyphens" placeholder="Enter code"/></label>
        <label>Discount %<input name="percent" type="number" min="1" max="100" required/></label>
        <label>Expiry (local time)<input type="datetime-local" name="expiry" required/></label>
        <button disabled={busy}>Add coupon</button>
      </form>
      {!coupons.length&&<p>No coupons yet.</p>}
      {coupons.map(c=>{
        const expired=Date.parse(c.expires_at)<=Date.now();
        return <div className="pa-row pa-new" key={c.code}>
          <div><strong>{c.code}</strong><small>{expired?'Expired':c.active?'Active':'Paused'}</small></div>
          <strong>{c.discount_percent}% off</strong>
          <span>{new Date(c.expires_at).toLocaleString('en-IN')}</span>
          <button disabled={busy||expired} onClick={()=>toggle(c)}>{expired?'Expired':c.active?'Pause':'Resume'}</button>
        </div>;
      })}
    </section>}
  </div>;
}