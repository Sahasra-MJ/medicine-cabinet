import { useEffect, useState } from 'react';
import { api } from '../api.js';

const day = (d) => new Date(d).toLocaleDateString('en-IN',
  { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function DoctorSummary({ members }) {
  const [meds, setMeds] = useState(null);
  const [who, setWho] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.list('').then(setMeds).catch((e) => setError(e.message));
  }, []);

  const person = members.find((m) => m._id === who);
  const rows = (meds || []).filter((m) => (m.member?._id || '') === who);
  const title = person ? `Medicines at home for ${person.name}` : 'Shared family medicines';

  return (
    <section className="summary">
      <div className="summary-controls">
        <label>Summary for
          <select value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="">Whole family (shared)</option>
            {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
          </select>
        </label>
        <button onClick={() => window.print()} disabled={!rows.length}>Print or save as PDF</button>
      </div>

      <div className="sheet">
        <h1>{title}</h1>
        <p className="hint">Prepared on {day(Date.now())}</p>
        {person && <p><strong>Allergies:</strong> {person.allergies?.join(', ') || 'None recorded'}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        {!meds && !error && <p>Loading…</p>}
        {meds && !rows.length && <p>No medicines are saved here yet.</p>}
        {rows.length > 0 && (
          <div className="scroll">
            <table>
              <thead>
                <tr><th>Medicine</th><th>Ingredient</th><th>Used for</th><th>Left</th><th>Per day</th><th>Expiry</th><th>Notes</th></tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m._id}>
                    <td><strong>{m.name}</strong></td>
                    <td>{m.ingredients.join(' + ') || 'Not recorded'}</td>
                    <td>{m.usedFor.join(', ')}</td>
                    <td>{m.quantity}</td>
                    <td>{m.dosesPerDay || 'As needed'}</td>
                    <td>{day(m.expiryDate)}{m.daysToExpiry < 0 && ' (expired)'}</td>
                    <td>{m.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="disclaimer">Entered by the family. This is a list, not medical advice or a prescription record. Confirm with a doctor or pharmacist.</p>
      </div>
    </section>
  );
}
