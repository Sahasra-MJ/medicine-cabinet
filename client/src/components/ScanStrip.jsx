import { useState } from 'react';
import ingredients from '../../../server/data/ingredients.json';
import { parseExpiry, parseName } from '../ocr/parseStrip.js';

export default function ScanStrip({ onResult }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function scan(e) {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    setBusy(true);
    setMessage('Reading the strip… the first scan takes longer.');
    try {
      const { default: Tesseract } = await import('tesseract.js');
      const { data } = await Tesseract.recognize(file, 'eng');
      const found = {
        name: parseName(data.text, Object.keys(ingredients).filter((k) => !k.startsWith('_'))),
        expiryDate: parseExpiry(data.text),
      };
      onResult(found);
      const missing = [!found.name && 'name', !found.expiryDate && 'expiry date'].filter(Boolean);
      setMessage(missing.length
        ? `Couldn’t read the ${missing.join(' or ')}. Please type it in.`
        : 'Filled in. Check both against the strip before saving.');
    } catch {
      setMessage('Scan failed. Check your internet connection or type the details.');
    } finally {
      setBusy(false);
      input.value = ''; // lets the same photo be picked again
    }
  }

  return (
    <div>
      <label>Scan strip
        <input type="file" accept="image/*" onChange={scan} disabled={busy} />
      </label>
      <p className="hint" role="status">{message}</p>
    </div>
  );
}
