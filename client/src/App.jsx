import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import Family from './components/Family.jsx';
import ShowAndTell from './components/ShowAndTell.jsx';
import AddForm from './components/AddForm.jsx';
import BuyChecker from './components/BuyChecker.jsx';
import AlertBanner from './components/AlertBanner.jsx';
import MedicineCard from './components/MedicineCard.jsx';
import Emergency from './components/Emergency.jsx';

const VIEWS = [
  { id: 'cabinet', label: 'Cabinet' },
  { id: 'add', label: 'Add' },
  { id: 'buy', label: 'Before you buy' },
  { id: 'family', label: 'Family' },
];
// Emergency is reached from the hero and the Family tab, so the tab bar stays short


const FILTERS = [
  { value: '', label: 'All' },
  { value: 'expired', label: 'Expired' },
  { value: 'expiring', label: 'Within 30 days' },
  { value: 'soon', label: 'Within 90 days' },
  { value: 'safe', label: 'In date' },
];

export default function App() {
  const [view, setView] = useState('cabinet');
  const [meds, setMeds] = useState([]);
  const [members, setMembers] = useState([]);
  const [alerts, setAlerts] = useState(null);
  const [doses, setDoses] = useState([]);
  const [status, setStatus] = useState('');
  const [symptom, setSymptom] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    try {
      const [list, al, mem, log] = await Promise.all([
        symptom.trim() ? api.search(symptom.trim()) : api.list(status),
        api.alerts(),
        api.members(),
        api.doses(),
      ]);
      setMeds(list);
      setAlerts(al);
      setMembers(mem);
      setDoses(log);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, symptom]);

  // small delay so typing a symptom doesn't fire a request per keystroke
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  async function useDose(med) {
    try {
      try {
        await api.useDose(med._id);
      } catch (err) {
        // too soon since the last dose of the same ingredient: let the person decide
        if (err.status !== 409) throw err;
        if (!window.confirm(`${err.data.warning.message}\n\nTake it anyway?`)) return;
        await api.useDose(med._id, true);
      }
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(med) {
    if (!window.confirm(`Remove ${med.name} from the cabinet?`)) return;
    try {
      await api.remove(med._id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  // doses arrive newest first, so the first hit per medicine is its latest
  const lastDoseOf = {};
  for (const d of doses) if (d.medicine && !lastDoseOf[d.medicine]) lastDoseOf[d.medicine] = d;

  const shopping = alerts
    ? [...new Set([...alerts.expired, ...alerts.expiringSoon, ...alerts.runningLow].map((m) => m.name))]
    : [];

  return (
    <>
      <nav className="navbar" aria-label="Main">
        <strong><span className="logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          </span>Medicine Cabinet</strong>
        <div>
          {VIEWS.map((v) => (
            <button
              key={v.id}
              aria-current={view === v.id ? 'page' : undefined}
              onClick={() => setView(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="page">
        {error && <p className="error" role="alert">{error}</p>}

        {/* hidden rather than unmounted, so a half-filled form survives tab switches */}
        <div className="narrow" hidden={view !== 'add'}>
          <AddForm
            members={members}
            onAdded={() => { load(); setView('cabinet'); }}
            onMemberAdded={load}
          />
        </div>
        <div className="narrow" hidden={view !== 'buy'}>
          <BuyChecker members={members} />
        </div>

        {view === 'family' && <Family members={members} doses={doses} onSaved={load} onEmergency={() => setView('emergency')} />}
        {view === 'emergency' && <Emergency members={members} onBack={() => setView('family')} />}

        <div hidden={view !== 'cabinet'}>
        <header className="hero">
          <div>
            <h1>Your family’s medicine shelf</h1>
            <p>See what is at home, what it is for, and when it expires.</p>
            <div className="hero-actions">
              <button onClick={() => setView('add')}>Add a medicine</button>
              <button className="hero-ghost" onClick={() => setView('emergency')}>Emergency card</button>
            </div>
          </div>
          {alerts && (
            <dl className="stats">
              <div className="bad"><dt>Expired</dt><dd>{alerts.expired.length}</dd></div>
              <div className="soon"><dt>Expiring in 30 days</dt><dd>{alerts.expiringSoon.length}</dd></div>
              <div><dt>Running low</dt><dd>{alerts.runningLow.length}</dd></div>
              <div><dt>Expired unused this year</dt><dd>₹{(alerts.wastedThisYear || 0).toLocaleString('en-IN')}</dd></div>
            </dl>
          )}
        </header>
        <ShowAndTell members={members} />
        <AlertBanner alerts={alerts} />
        {shopping.length > 0 && (
          <a className="share" target="_blank" rel="noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(`Medicines to check or restock:\n- ${shopping.join('\n- ')}`)}`}>
            Send shopping list on WhatsApp
          </a>
        )}

        <section aria-label="Your medicines">
          <div className="toolbar">
            <label className="search">
              <span>Find by symptom</span>
              <input
                value={symptom}
                onChange={(e) => setSymptom(e.target.value)}
                placeholder="headache"
              />
            </label>
            <div className="filters" role="group" aria-label="Filter by expiry">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  className={status === f.value && !symptom ? 'chip on' : 'chip'}
                  onClick={() => { setSymptom(''); setStatus(f.value); }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="empty">Loading your cabinet…</p>
          ) : meds.length === 0 ? (
            <p className="empty">
              {symptom
                ? `Nothing at home is tagged "${symptom}". Add tags when you save a medicine.`
                : 'Your cabinet is empty. Add your first medicine from the “Add” tab.'}
            </p>
          ) : (
            <div className="grid">
              {meds.map((m) => (
                <MedicineCard key={m._id} med={m} lastDose={lastDoseOf[m._id]} onUseDose={useDose} onDelete={remove} />
              ))}
            </div>
          )}
        </section>
        </div>
      </main>
    </>
  );
}
