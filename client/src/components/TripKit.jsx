import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { KITS, checkKit } from '../kits.js';

const TEXT = { have: 'At home', expired: 'Expired', missing: 'Missing' };

export default function TripKit() {
  const [kit, setKit] = useState('Travel');
  const [meds, setMeds] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.list('').then(setMeds).catch((e) => setError(e.message));
  }, []);

  return (
    <section className="panel narrow">
      <h2>Trip kit checker</h2>
      <div className="filters" role="group" aria-label="Choose a kit">
        {Object.keys(KITS).map((k) => (
          <button key={k} className={k === kit ? 'chip on' : 'chip'} aria-pressed={k === kit} onClick={() => setKit(k)}>{k}</button>
        ))}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!meds && !error && <p>Loading…</p>}
      {meds && (
        <ul className="kit">
          {checkKit(KITS[kit], meds).map((r) => (
            <li key={r.label}>
              <span><strong>{r.label}</strong><small>{r.found.join(', ')}</small></span>
              <b className={r.status}>{TEXT[r.status]}</b>
            </li>
          ))}
        </ul>
      )}
      <p className="hint">An example checklist, not medical advice. Ask a doctor or pharmacist what your family should carry.</p>
    </section>
  );
}
