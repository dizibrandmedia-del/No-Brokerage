import React, {useEffect, useRef, useState} from 'react';
import {QRCodeSVG} from 'qrcode.react';
import {supabase} from '../../../controllers/services/supabase';
import '../Pricing/Pricing.css';

const upi = '8005056531@ptyes';
export default function ListingCheckout({plan, formData, busy, onClose, onSubmit}) {
  const dialog = useRef(null);
  const [code,setCode] = useState('');
  const [amount,setAmount] = useState(null);
  const [error,setError] = useState('');
  const [checking,setChecking] = useState(false);
  const [paid,setPaid] = useState(false);
  const kind = formData.property_type;
  const sale = formData.uploadPurpose === 'For Sale';
  useEffect(()=>{
    const node=dialog.current;
    node.showModal();
    return ()=>node.close();
  },[]);
  useEffect(()=>{
    let current=true;
    setChecking(true);
    supabase.rpc('web_listing_quote',{kind,sale,code_input:''}).then(({data,error})=>{
      if (!current) return;
      setChecking(false);
      if(error || Number(data)!==plan.offer) setError('Unable to confirm the listing fee. Please retry.');
      else setAmount(Number(data));
    });
    return ()=>{current=false;};
  },[kind,sale,plan.offer]);
  async function apply(){
    setChecking(true);
    setError('');
    const {data,error}=await supabase.rpc('web_listing_quote',{kind,sale,code_input:code});
    setChecking(false);
    if(error) setError(error.message);
    else setAmount(Number(data));
  }
  const uri='upi://pay?'+new URLSearchParams({pa:upi,cu:'INR',am:amount?.toFixed(2),tn:'Listing fee'});
  return <dialog className="price-review" ref={dialog} aria-labelledby="listing-pay-title" onCancel={e=>{e.preventDefault();if(!busy)onClose();}}>
    <div className="price-review-body">
      <button type="button" className="price-close" disabled={busy} onClick={onClose} aria-label="Back to listing">X</button>
      <small>{plan.name} · {plan.detail}</small>
      <h2 id="listing-pay-title">Pay or use a coupon</h2>
      <dl><div><dt>Listing fee</dt><dd>₹{plan.offer}</dd></div>
      {amount!==null && <div><dt>Amount due</dt><dd>₹{amount.toFixed(2)}</dd></div>}</dl>
      <label htmlFor="listing-code">Coupon code (optional)</label>
      <div className="price-code">
        <input id="listing-code" maxLength={40} disabled={checking||busy||paid} value={code} onChange={e=>{setCode(e.target.value.toUpperCase().trim());setAmount(null);setError('');}} />
        <button type="button" disabled={checking||busy||paid} onClick={apply}>{checking?'Checking…':code?'Apply':'Refresh'}</button>
      </div>
      <p role="alert">{error}</p>
      {amount!==null && !checking && <form onSubmit={e=>{
        e.preventDefault();
        const {utr,proof}=e.currentTarget.elements;
        const file=proof?.files[0];
        if(file && (file.size>5242880 || !['image/png','image/jpeg','image/webp'].includes(file.type))) return setError('Use PNG, JPEG or WebP up to 5 MB.');
        setError('');
        onSubmit({amount,code,reference:utr?.value.trim()||null,file});
      }}>
      {amount>0 ? <fieldset className="payment-proof" disabled={busy}>
        <legend>UPI payment</legend>
        <div style={{textAlign:'center'}}>
          <QRCodeSVG value={uri} size={176} level="M" marginSize={4} title="Listing fee QR" />
          <div>{upi}</div><strong>₹{amount.toFixed(2)}</strong>
          <p>Verify the recipient in your UPI app before paying. Already paid? Submit your UTR only once.</p>
        </div>
        <label>UTR (required)<input required name="utr" pattern="[A-Za-z0-9]{6,40}" title="6 to 40 letters or digits" maxLength={40} onChange={e=>setPaid(Boolean(e.target.value))} /></label>
        <label>Screenshot (optional, up to 5 MB)<input type="file" name="proof" accept="image/png,image/jpeg,image/webp" /></label>
      </fieldset> : <p>Coupon covers the full fee. No UPI payment is due.</p>}
      <p>Your listing will go to property review after admin verification.</p>
      <button type="submit" disabled={busy} className="price-action">{busy?'Submitting…':'Submit for verification'}</button>
      </form>}
      <button type="button" disabled={busy} className="price-action" onClick={onClose}>Back to listing</button>
    </div>
  </dialog>;
}

export function SellerPayments({seller}){
  const [rows,setRows]=useState([]);
  useEffect(()=>{
    supabase.from('web_listing_payments').select('id,title:draft->>title,amount,state').eq('seller',seller).order('submitted_at',{ascending:false}).limit(10).then(({data})=>setRows(data||[]));
  },[seller]);
  return rows.length ? <details style={{padding:16}} open><summary>Recent listing payments</summary>
    {rows.map(r=><p key={r.id}>{r.title} · ₹{r.amount} · {r.state}</p>)}</details> : null;
}