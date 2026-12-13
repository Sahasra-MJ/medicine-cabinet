export default function AlertBanner({ alerts }) {
  if (!alerts) return null;
  const items = [];
  const names = (list) => list.map((m) => m.name).join(', ');

  if (alerts.expired.length) items.push({ tone: 'bad', text: `Throw away (expired): ${names(alerts.expired)}` });
  if (alerts.expiringSoon.length) items.push({ tone: 'bad', text: `Expiring within 30 days: ${names(alerts.expiringSoon)}` });
  if (alerts.runningLow.length) items.push({ tone: 'soon', text: `Running low: ${names(alerts.runningLow)}` });
  if (alerts.wasteWarnings.length) items.push({ tone: 'soon', text: `Will expire before you finish: ${names(alerts.wasteWarnings)}` });
  alerts.duplicates.forEach((d) =>
    items.push({ tone: 'soon', text: `Same ingredient (${d.ingredient}) in: ${d.medicines.join(', ')}. Avoid taking both.` })
  );

  (alerts.interactions || []).forEach((x) =>
    items.push({
      tone: x.level === 'avoid' ? 'bad' : 'soon',
      text: `${x.medicines.join(' + ')}: ${x.why} Ask a pharmacist before taking both.`,
    })
  );

  if (!items.length) return <p className="all-clear">Everything in your cabinet is in date.</p>;
  return (
    <ul className="alerts" aria-label="Cabinet alerts">
      {items.map((a, i) => <li key={i} className={a.tone}>{a.text}</li>)}
    </ul>
  );
}
