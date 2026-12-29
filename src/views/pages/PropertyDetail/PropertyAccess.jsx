import React,{useState} from 'react';
import {LockKeyhole,MapPin,Phone} from 'lucide-react';
import {Link} from 'react-router-dom';
import {QRCodeSVG} from 'qrcode.react';
import {supabase} from '../../../controllers/services/supabase';
import useCatalogue from '../Pricing/useCatalogue';


const upi='8005056531@ptyes';

export default function PropertyAccess({access,user,login,reload}){
  const [index,setIndex]=useState(0);
  const [checkout,setCheckout]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const {catalogue,error:priceError}=useCatalogue();
  const plans=catalogue?.find(g=>g.id==='buyers').items;
  const plan=plans?.[index];
  const [code,setCode]=useState('');
  const [quote,setQuote]=useState(null);
  const amount=quote??plan?.offer;
  async function apply(){
    setError('');
    setBusy(true);
    try{
      const {data,error}=await supabase.rpc('web_buyer_quote',{selected_plan:plan.name,code_input:code});
      if(error)throw error;
      setQuote(Number(data));
    }catch(e){setQuote(null);setError(e.message);}
    finally{setBusy(false);}
  }
  const uri=plan && 'upi://pay?'+new URLSearchParams({pa:upi,cu:'INR',am:amount.toFixed(2),tn:plan.name});
  async function run(task){
    if(busy)return;
    setBusy(true);
    setError('');
    try{
      const {error}=await task();
      if(error)throw error;
      reload();
    }catch(e){setError(e.message||'Please refresh to check status before retrying.');}
    finally{setBusy(false);}
  }
  function submit(e){
    e.preventDefault();
    const {proof,utr}=e.currentTarget.elements;
    const file=proof?.files[0];
    if(file&&(file.size>5242880||!['image/png','image/jpeg','image/webp'].includes(file.type))){
      setError('Select a PNG, JPEG or WebP up to 5 MB.');return;
    }
    run(async()=>{
      let receipt=null;
      if(file){
        receipt=user.id+'/'+crypto.randomUUID()+'.'+file.type.split('/')[1];
        const {error}=await supabase.storage.from('web-listing-proofs').upload(receipt,file);
        if(error)throw error;
      }
      return supabase.rpc('web_buyer_checkout',{pid:access.id,selected_plan:plan.name,expected:amount,code_input:code,reference:utr?.value.trim()||null,receipt});
    });
  }
  return <section className="access-panel">
    <div className="access-preview">
      <h2><LockKeyhole size={21}/> Property details locked</h2>
      <p><MapPin size={18}/> Location <span aria-hidden="true">██████ ███████</span></p>
      <p><Phone size={18}/> Owner contact <b>{access.prefix||''}<span aria-hidden="true">••••••••</span></b></p>
      <div className="access-lines" aria-hidden="true" />
    </div>
    <div className="access-steps">
      {!access.prefix ? <p>Contact unavailable. No payment required.</p> :
        !user ? <>
          <h3>See the full listing</h3>
          <p>Log in and unlock the description, exact location and owner’s number with a paid plan.</p>
          <button onClick={login}>Log in to continue</button>
        </> : access.pending ? <>
          <h3>Payment under review</h3>
          <p>Do not pay again. The selected property unlocks after admin verification.</p>
          {access.pending!==access.id&&<Link to={'/property/'+access.pending}>View selected property</Link>}
          <button onClick={reload}>Check status</button>
        </> : access.credits>0 ? <>
          <h3>{access.credits} credits available</h3>
          <p>Unlock once. Viewing this property again costs no extra credits.</p>
          <button disabled={busy} onClick={()=>run(()=>supabase.rpc('web_buyer_unlock',{pid:access.id}))}>Unlock for 1 credit</button>
        </> : !plans ? <p>{priceError||"Loading plans…"}</p> : !checkout ? <>
          <h3>Choose a buyer plan</h3>
          {access.last_state==='rejected'&&<p role="alert">Payment rejected. Check with support before paying again.</p>}
          <select aria-label="Buyer plan" value={index} disabled={busy} onChange={e=>{setIndex(Number(e.target.value));setQuote(null);setError('');}}>
            {plans.map((p,i)=><option value={i} key={p.name}>{p.name} · ₹{p.offer}</option>)}
          </select>
          <strong>{plan.detail}</strong>
          <p>After payment verification, 1 credit unlocks this property automatically. Viewing it again uses no extra credits.</p>
          <label>Coupon code (optional)
            <input placeholder="Enter coupon code" maxLength={40} value={code} disabled={busy}
              onChange={e=>{setCode(e.target.value.trim().toUpperCase());setQuote(null);setError('');}}/>
          </label>
          {code && quote===null && <button disabled={busy} onClick={apply}>{busy?'Checking…':'Apply coupon'}</button>}
          {quote!==null && <p role="status">{code} applied · You save ₹{(plan.offer-amount).toFixed(2)}</p>}
          <button disabled={busy||Boolean(code&&quote===null)} onClick={()=>setCheckout(true)}>{amount===0?'Continue with coupon':'Continue to pay ₹'+amount.toFixed(2)}</button>
        </> : <form onSubmit={submit}>
          <h3>{plan.name} · ₹{amount.toFixed(2)}</h3>
          {code&&<p>Coupon applied · {code}</p>}
          {amount>0 ? <>
          <QRCodeSVG value={uri} size={168} marginSize={4} level="M" title="UPI payment QR"/>
          <strong>{upi}</strong>
          <p>Check the recipient in your UPI app. Already paid? Submit the reference once.</p>
          <label>UTR (required)<input required name="utr" pattern="[A-Za-z0-9]{6,40}" maxLength={40} title="6–40 letters or digits"/></label>
          <label>Screenshot (optional, up to 5 MB)<input type="file" name="proof" accept="image/png,image/jpeg,image/webp"/></label>
          </> : <p>Your coupon covers the full price. Submit for admin verification without payment or UTR.</p>}
          <button disabled={busy}>{busy?'Submitting…':'Submit for verification'}</button>
          <button disabled={busy} type="button" onClick={()=>setCheckout(false)}>Change plan</button>
        </form>}
      {error&&<p role="alert">{error}</p>}
    </div>
  </section>;
}