import { useState } from 'react';
import { api } from '../api.js';
import brands from '../../../server/data/ingredients.json';
import { describeStrip } from '../ocr/describeStrip.js';

function speak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = 'en-IN';
  voice.rate = 0.9;
  window.speechSynthesis.speak(voice);
}

export default function ShowAndTell({ members }) {
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);

  async function look(e) {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    setBusy(true);
    setAnswer('');
    try {
      const { default: Tesseract } = await import('tesseract.js');
      const [{ data }, meds] = await Promise.all([Tesseract.recognize(file, 'eng'), api.list('')]);
      const text = describeStrip(data.text, meds, members, brands);
      setAnswer(text);
      speak(text);
    } catch {
      setAnswer('Something went wrong. Check the connection and try again.');
    } finally {
      setBusy(false);
      input.value = '';
    }
  }

  return (
    <section className="tell">
      <label className="tell-button">
        {busy ? 'Looking…' : 'Show me a strip'}
        <input type="file" accept="image/*" capture="environment" onChange={look} disabled={busy} />
      </label>
      <div role="status">{answer && <p>{answer}</p>}</div>
      {answer && <button className="ghost" onClick={() => speak(answer)}>Say it again</button>}
    </section>
  );
}
