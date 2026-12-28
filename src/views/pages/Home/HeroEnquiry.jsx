import React, { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { saveLead, generateWhatsAppLink } from '../../../controllers/services/leadService';
import { sanitizePhoneInput } from '../../../controllers/utils/phoneInput';
import { LEAD_SOURCES, LEAD_TYPES } from '../../../models/leadTypes';
import { cities } from '../searchOptions';

export default function HeroEnquiry({ whatsappPhone }) {
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');
  const busy = status === 'sending';

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus('sending');
    const result = await saveLead({
      ...data, name: data.name.trim(), requirement: data.requirement.trim(),
      source: LEAD_SOURCES.HOME_PAGE_AUTO, type: LEAD_TYPES.BUYER
    });
    if (!result.success) {
      setStatus('error');
      return;
    }
    setMessage('Hi NoBrokerage, I am looking for properties in ' + data.city + '. ' + data.requirement);
    form.reset();
    setStatus('sent');
  }

  return (
    <aside className="hero-enquiry" aria-labelledby="enquiry-heading">
      <h2 id="enquiry-heading"><ShieldCheck size={23} /> Get verified properties</h2>
      <p>Tell us what you need and we'll get in touch.</p>
      <form onSubmit={submit} onChange={() => !busy && setStatus('')}>
        <label>Full name
          <input required name="name" autoComplete="name" pattern=".*\S.*" maxLength={100} placeholder="Your name" />
        </label>
        <label>Mobile number
          <input required type="tel" name="mobile" inputMode="numeric" autoComplete="tel-national"
            pattern="[0-9]{10}" placeholder="10-digit number" onInput={e => { e.target.value = sanitizePhoneInput(e.target.value); }} />
        </label>
        <label>City
          <select required name="city" defaultValue="">
            <option value="" disabled>Select city</option>
            {cities.map(city => <option key={city}>{city}</option>)}
          </select>
        </label>
        <label>Requirement
          <input name="requirement" maxLength={300} placeholder="e.g. 2 BHK for rent" />
        </label>
        <button type="submit" disabled={busy}>{busy ? 'Sending...' : 'Get Details'} <ArrowRight size={18} /></button>
      </form>
      {status === 'error' && <p role="alert">Could not send your enquiry. Please try again.</p>}
      {status === 'sent' && <p role="status">Enquiry sent. <a href={generateWhatsAppLink(message, whatsappPhone)} target="_blank" rel="noreferrer">Continue on WhatsApp</a></p>}
    </aside>
  );
}
