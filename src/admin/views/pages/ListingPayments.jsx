import React,{useEffect,useState} from 'react';
import {supabase} from '../../services/supabase';

export default function ListingPayments(){
  const [rows,setRows]=useState(null);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  async function refresh(){
    const {data,error}=await supabase.from('web_listing_payments').select('id,seller,title:draft->>title,kind:draft->>property_type,amount,utr,proof,coupon,submitted_at').eq('state','pending').order('submitted_at').limit(100);
    const buyers=await supabase.from('web_buyer_orders').select('id,buyer,property_id,plan,amount,utr,proof,coupon,submitted_at').eq('state','pending').order('submitted_at').limit(100);
    if(error||buyers.error) setMessage((error||buyers.error).message);
    else setRows([...buyers.data.map(b=>({...b,title:b.plan,kind:'Buyer access',seller:b.buyer})),...data]);
  }
  useEffect(()=>{supabase.rpc('web_payment_admin').then(({data})=>{if(data)refresh();});},[]);
  async function review(row,approve){
    if(!window.confirm(approve && Number(row.amount)===0 ? 'Approve the full discount from coupon '+row.coupon+'?' : approve && row.buyer ? 'Verify bank receipt of ₹'+row.amount+' for UTR '+row.utr+' and unlock the property?' : approve?'Confirm receipt of ₹'+row.amount+' in the bank or verify the full coupon. Send this listing for review?':'Reject this payment request?'))return;
    setBusy(true);
    const {error}=await supabase.rpc(row.buyer?'web_buyer_review':'web_listing_review',{ticket:row.id,approve});
    setMessage(error?.message||'Review saved.');
    await refresh();
    setBusy(false);
  }
  async function proof(path){
    const {data,error}=await supabase.storage.from('web-listing-proofs').download(path);
    if(error) return setMessage(error.message);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(data);
    link.download='payment-proof.'+({ 'image/jpeg':'jpg','image/webp':'webp','image/png':'png'}[data.type]||'bin');
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  if(!rows)return message?<p>{message}</p>:null;
  return <details style={{marginBottom:20,padding:16,border:'1px solid #8885',borderRadius:14}}>
    <summary style={{cursor:'pointer',fontWeight:700}}>Buyer & listing payments ({rows.length} pending)</summary>
    <p role="status">{message}</p>

    <button type="button" className="btn btn-secondary" disabled={busy} onClick={refresh}>Refresh payments</button>
    {rows.map(r=><article key={r.id} style={{paddingBlock:14,borderBottom:'1px solid #8884',overflowWrap:'anywhere'}}>
      <strong>{r.title} · {r.kind} · ₹{r.amount}</strong>
      <p>{new Date(r.submitted_at).toLocaleString()} · {r.buyer?'Buyer':'Seller'} {r.seller}</p>
      <p>UTR {r.utr||'Not due'} · Coupon {r.coupon||'None'} {r.buyer&&' · Property '+r.property_id}</p>
      <div style={{display:'flex',flexWrap:'wrap',gap:10}}>
        {r.proof&&<button className="btn btn-secondary" onClick={()=>proof(r.proof)}>Download screenshot</button>}
        <button className="btn btn-primary" disabled={busy} onClick={()=>review(r,true)}>Verify & approve</button>
        <button className="btn btn-secondary" disabled={busy} onClick={()=>review(r,false)}>Reject</button>
      </div>
    </article>)}
  </details>;
}