import { useState } from 'react';
import { api } from '../api.js';
import ScanStrip from './ScanStrip.jsx';

const empty = {
  name: '', usedFor: '', ingredients: '', quantity: '', dosesPerDay: '',
  pricePerTablet: '',
  expiryDate: '', member: '', notes: '',
};

export default function AddForm({ members, onAdded, onMemberAdded }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.create(form);
      setForm(empty);
      onAdded();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function addMember() {
    const name = window.prompt('Family member name (for example Mom)');
    if (!name || !name.trim()) return;
    try {
      await api.addMember({ name });
      onMemberAdded();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <h2>Add a medicine</h2>
      <ScanStrip onResult={(found) => setForm((f) => ({
        ...f,
        name: found.name || f.name,
        expiryDate: found.expiryDate || f.expiryDate,
      }))} />

      <label>Name
        <input value={form.name} onChange={set('name')} placeholder="Dolo 650" />
      </label>
      <label>What is it for?
        <input value={form.usedFor} onChange={set('usedFor')} placeholder="fever, headache" />
        <small>Separate with commas. You decide the tags.</small>
      </label>
      <label>Active ingredient
        <input value={form.ingredients} onChange={set('ingredients')} placeholder="Leave empty for known brands" />
        <small>Copy it from the strip if the brand is not recognised.</small>
      </label>

      <div className="row">
        <label>Tablets left
          <input type="number" min="0" value={form.quantity} onChange={set('quantity')} />
        </label>
        <label>Doses per day
          <input type="number" min="0" value={form.dosesPerDay} onChange={set('dosesPerDay')} />
          <small>0 if only when needed</small>
        </label>
      </div>

      <label>Price per tablet (₹)
        <input type="number" min="0" step="0.01" value={form.pricePerTablet} onChange={set('pricePerTablet')} />
        <small>Optional. Strip price divided by its tablets.</small>
      </label>

      <label>Expiry date
        <input type="date" value={form.expiryDate} onChange={set('expiryDate')} />
      </label>

      <label>Whose medicine?
        <select value={form.member} onChange={set('member')}>
          <option value="">Whole family</option>
          {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
        </select>
      </label>
      <button type="button" className="link" onClick={addMember}>Add a family member</button>

      <label>Notes
        <input value={form.notes} onChange={set('notes')} placeholder="After food" maxLength={300} />
      </label>

      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save medicine'}</button>
    </form>
  );
}
