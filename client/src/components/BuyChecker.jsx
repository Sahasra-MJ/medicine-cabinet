import { useState } from 'react';
import { api } from '../api.js';
import { allergyWarnings } from '../allergy.js';
import brands from '../../../server/data/ingredients.json';

export default function BuyChecker({ members }) {
  const [name, setName] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function run(e) {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!name.trim()) return setError('Type the medicine you are about to buy.');
    try {
      setResult(await api.check(name.trim()));
    } catch (err) {
      setError(err.message);
    }
  }

  const ing = result?.ingredients?.join(' + ');

  const warnings = allergyWarnings(members, result?.ingredients || [], brands);

  return (
    <form className="panel checker" onSubmit={run}>
      <h2>About to buy something?</h2>
      <label>Medicine name
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Crocin" />
      </label>
      <button type="submit">Check my cabinet</button>
      {error && <p className="error" role="alert">{error}</p>}

      {result && (
        <div className="result" aria-live="polite">
          {warnings.map((w) => <p key={w} className="verdict have" role="alert">Allergy warning: {w}</p>)}
          {(result.interactions || []).map((x) => (
            <p key={x.medicine + x.ingredients.join()} className={x.level === 'avoid' ? 'verdict have' : 'note warn'} role="alert">
              Does not mix well with {x.medicine} at home ({x.ingredients.join(' and ')}). {x.why}
            </p>
          ))}
          <p className="hint">Allergy check only knows the medicines and names saved here. No warning does not mean it is safe.</p>
          {result.matches.length > 0 ? (
            <>
              <p className="verdict have">You already have this at home.</p>
              <ul>
                {result.matches.map(({ medicine, sharedIngredients }) => (
                  <li key={medicine._id}>
                    <strong>{medicine.name}</strong>
                    {sharedIngredients.length > 0 && ` has the same ${sharedIngredients.join(' + ')}`}
                    {`, expires in ${medicine.daysToExpiry} days`}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="verdict none">
              {result.known ? `Nothing in your cabinet contains ${ing}.` : 'No medicine with that name at home.'}
            </p>
          )}
          {result.expiredMatches.length > 0 && (
            <p className="note warn">
              Expired and best thrown away: {result.expiredMatches.map((m) => m.medicine.name).join(', ')}.
            </p>
          )}
          {!result.known && (
            <p className="hint">This brand is not in the built-in list, so only the exact name was compared.</p>
          )}
        </div>
      )}
    </form>
  );
}
