import { useEffect, useState } from 'react';
import { api } from '../api.js';

const CACHE = 'mc-emergency-snapshot';
const CONTACTS = 'mc-emergency-contacts';

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: card still works */ }
};

export default function Emergency({ members, onBack }) {
  const [snap, setSnap] = useState(() => read(CACHE, null));
  const [offline, setOffline] = useState(false);
  const [contacts, setContacts] = useState(() => read(CONTACTS, []));
  const [draft, setDraft] = useState({ name: '', phone: '' });

  // always try fresh data; keep a copy on this device for when there is no signal
  useEffect(() => {
    let live = true;
    Promise.all([api.list(''), api.members()])
      .then(([meds, mems]) => {
        const next = { savedAt: Date.now(), members: mems, meds: meds.filter((m) => m.daysToExpiry >= 0) };
        write(CACHE, next);
        if (live) { setSnap(next); setOffline(false); }
      })
      .catch(() => live && setOffline(true));
    return () => { live = false; };
  }, [members]);

  function addContact(e) {
    e.preventDefault();
    const phone = draft.phone.replace(/[^\d+]/g, '');
    if (!draft.name.trim() || phone.length < 3) return;
    const next = [...contacts, { name: draft.name.trim(), phone }];
    setContacts(next);
    write(CONTACTS, next);
    setDraft({ name: '', phone: '' });
  }
  function removeContact(i) {
    const next = contacts.filter((_, k) => k !== i);
    setContacts(next);
    write(CONTACTS, next);
  }

  const people = snap
    ? [...snap.members.map((m) => ({ id: m._id, name: m.name, allergies: m.allergies || [] })),
       { id: null, name: 'Whole family', allergies: [] }]
    : [];
  const medsFor = (id) => (snap?.meds || []).filter((m) => (m.member?._id || null) === id);

  return (
    <section className="emergency narrow">
      <div className="emergency-head">
        <button className="ghost" onClick={onBack}>Back</button>
        <button className="ghost" onClick={() => window.print()}>Print</button>
      </div>

      <div className="sos-call">
        <h1>Emergency card</h1>
        <div className="sos-numbers">
          <a href="tel:112"><b>112</b><span>Emergency</span></a>
          <a href="tel:108"><b>108</b><span>Ambulance</span></a>
        </div>
      </div>

      {offline && <p className="note warn">No connection. Showing what was saved on this phone{snap ? ` at ${new Date(snap.savedAt).toLocaleString()}` : ''}.</p>}
      {!snap && !offline && <p className="empty">Loading…</p>}
      {!snap && offline && <p className="empty">Open this card once with a connection and it will be saved on this phone.</p>}

      {people.map((p) => {
        const meds = medsFor(p.id);
        if (p.id === null && !meds.length) return null;
        return (
          <article key={p.id || 'all'} className="panel person">
            <h2>{p.name}</h2>
            {p.id !== null && (
              p.allergies.length
                ? <p className="allergy-alert"><b>Allergic to:</b> {p.allergies.join(', ')}</p>
                : <p className="hint">No medicine allergies saved.</p>
            )}
            {meds.length > 0 ? (
              <ul className="kit">
                {meds.map((m) => (
                  <li key={m._id}>
                    <span>{m.name}{m.ingredients.length > 0 && <small>{m.ingredients.join(' + ')}</small>}</span>
                    <small>{m.quantity} left</small>
                  </li>
                ))}
              </ul>
            ) : <p className="hint">No medicines at home.</p>}
          </article>
        );
      })}

      <article className="panel">
        <h2>Who to call</h2>
        {contacts.length === 0 && <p className="hint">Add a doctor or a family member. Saved only on this phone.</p>}
        <ul className="kit">
          {contacts.map((c, i) => (
            <li key={i}>
              <a href={`tel:${c.phone}`}><strong>{c.name}</strong><small>{c.phone}</small></a>
              <button className="ghost" onClick={() => removeContact(i)} aria-label={`Remove ${c.name}`}>Remove</button>
            </li>
          ))}
        </ul>
        <form className="allergy" onSubmit={addContact}>
          <div className="row">
            <label>Name<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Dr. Meena" /></label>
            <label>Phone<input type="tel" value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} placeholder="98765 43210" /></label>
          </div>
          <button>Add</button>
        </form>
      </article>
      <p className="disclaimer">Entered by the family. Tell the doctor or ambulance crew about these allergies and medicines. This is not medical advice.</p>
    </section>
  );
}
