import { useState } from 'react';
import { api } from '../api.js';
import DoctorSummary from './DoctorSummary.jsx';
import TripKit from './TripKit.jsx';
import { ago } from '../time.js';

const TABS = ['Allergies', 'Dose log', 'Doctor visit', 'Trip kit'];

function DoseLog({ doses }) {
  return (
    <section className="panel narrow">
      <h2>Dose log</h2>
      <p className="hint">Every “Used one” from the last 7 days. The app uses it to warn you when a dose is too soon.</p>
      {!doses.length && <p className="empty">Nothing logged yet. Tap “Used one” on a medicine.</p>}
      <ul className="kit">
        {doses.map((d) => (
          <li key={d._id}>
            <span>{d.medicineName}{d.member && <small>For {d.member.name}</small>}</span>
            <small title={new Date(d.takenAt).toLocaleString()}>{ago(d.takenAt)}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Allergies({ members, onSaved }) {
  const [message, setMessage] = useState('');

  async function save(e, member) {
    e.preventDefault();
    try {
      await api.updateMember(member._id, { allergies: e.target.elements.allergies.value });
      setMessage(`Saved for ${member.name}.`);
      onSaved();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <section className="panel narrow">
      <h2>Medicine allergies</h2>
      <p className="hint">Which medicine caused a rash, swelling or other reaction? Type its name, such as Combiflam. Separate several with commas.</p>
      {!members.length && <p>Add a family member from the “Add” tab first.</p>}
      {members.map((m) => (
        <form key={m._id} className="allergy" onSubmit={(e) => save(e, m)}>
          <label>{m.name}
            <input name="allergies" defaultValue={(m.allergies || []).join(', ')} />
          </label>
          <button>Save</button>
        </form>
      ))}
      <p className="hint" role="status">{message}</p>
    </section>
  );
}

export default function Family({ members, doses = [], onSaved, onEmergency }) {
  const [tab, setTab] = useState(TABS[0]);
  return (
    <>
      <div className="sos-bar">
        <button className="sos" onClick={onEmergency}>Open emergency card</button>
      </div>
      <div className="filters subtabs" role="group" aria-label="Family tools">
        {TABS.map((t) => (
          <button key={t} className={t === tab ? 'chip on' : 'chip'} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      {tab === 'Allergies' && <Allergies members={members} onSaved={onSaved} />}
      {tab === 'Dose log' && <DoseLog doses={doses} />}
      {tab === 'Doctor visit' && <DoctorSummary members={members} />}
      {tab === 'Trip kit' && <TripKit />}
    </>
  );
}
