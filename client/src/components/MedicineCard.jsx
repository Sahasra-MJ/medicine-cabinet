const bandText = (m) => {
  if (m.daysToExpiry < 0) return `Expired ${Math.abs(m.daysToExpiry)}d ago`;
  if (m.daysToExpiry === 0) return 'Expires today';
  return `${m.daysToExpiry} days left`;
};

import { ago } from '../time.js';

export default function MedicineCard({ med, lastDose, onUseDose, onDelete }) {
  return (
    <article className={`box ${med.status}`}>
      <div className="box-body">
        <span className="band">{bandText(med)}</span>
        <h3>{med.name}</h3>
        {med.member && <p className="owner">For {med.member.name}</p>}

        {med.ingredients.length > 0 && (
          <p className="ingredients">Contains {med.ingredients.join(' + ')}</p>
        )}
        {med.usedFor.length > 0 && (
          <ul className="tags" aria-label="Used for">
            {med.usedFor.map((t) => <li key={t}>{t}</li>)}
          </ul>
        )}

        {/* one blister per tablet, up to 20 */}
        <div className="blister" aria-hidden="true">
          {Array.from({ length: Math.min(med.quantity, 20) }, (_, i) => <i key={i} />)}
        </div>
        <p className="stock">
          {med.quantity} left
          {med.stockDaysLeft !== null && ` · lasts about ${med.stockDaysLeft} days`}
        </p>
        {lastDose && <p className="stock last-dose">Last dose {ago(lastDose.takenAt)}</p>}
        {med.runningLow && <p className="note warn">Running low. Time to refill.</p>}
        {med.wasteWarning && (
          <p className="note warn">You won't finish this before it expires.</p>
        )}
        {med.notes && <p className="notes">{med.notes}</p>}

        <div className="actions">
          <button onClick={() => onUseDose(med)} disabled={med.quantity <= 0}>
            Used one
          </button>
          <button className="ghost" onClick={() => onDelete(med)}>Remove</button>
        </div>
      </div>
    </article>
  );
}
