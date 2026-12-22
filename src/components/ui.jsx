import { useState } from 'react';
import { errorText } from '../api';

// fields: [name, label, type or array of options, optional]
export function Form({ fields, initial = {}, label, onSubmit }) {
  const start = () => Object.fromEntries(fields.map(([n, , t]) => [n, initial[n] ?? (Array.isArray(t) ? t[0] : '')]));
  const [values, setValues] = useState(start);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async e => {
    e.preventDefault(); setBusy(true); setMessage('');
    try { await onSubmit(values); setMessage('Saved'); }
    catch (err) { setMessage(errorText(err)); }
    setBusy(false);
  };
  return <form onSubmit={submit} className="card mb-4 grid max-w-xl gap-3">
    {fields.map(([name, text, type = 'text', optional]) => {
      const props = { className: 'input', value: values[name], required: !optional, onChange: e => setValues({ ...values, [name]: e.target.value }) };
      return <label key={name} className="text-sm">{text}
        {Array.isArray(type) ? <select {...props}>{type.map(o => <option key={o}>{o}</option>)}</select>
          : type === 'textarea' ? <textarea {...props} /> : <input {...props} type={type} step="any" />}
      </label>;
    })}
    <button className="btn" disabled={busy}>{label}</button>
    <p role="status">{message}</p>
  </form>;
}
export const State = ({ data, error, children }) =>
  error ? <p role="alert">{error}</p> : !data ? <p>Loading…</p> : Array.isArray(data) && !data.length ? <p>Nothing here yet.</p> : children(data);
