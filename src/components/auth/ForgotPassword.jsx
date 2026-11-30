import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const response = await api.post('/api/forgot-password', { email });
      setMessage(response.data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Neizdevās nosūtīt paroles atjaunošanas saiti.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-[2rem] border border-white/80 bg-white/90 p-6 shadow-xl sm:p-8">
        <p className="eyebrow">Konta drošība</p>
        <h1 className="mt-2 text-3xl font-black text-dark-purple">Aizmirsu paroli</h1>
        <p className="mt-3 text-sm leading-6 text-muted">Ievadi e-pastu. Ja konts eksistē, saņemsi atjaunošanas saiti.</p>
        <form onSubmit={submit} className="mt-6 space-y-5">
          {message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</p>}
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          <label className="grid gap-2 text-sm font-bold text-dark-purple">
            E-pasts
            <input type="email" name="email" autoComplete="email" inputMode="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="input-field" />
          </label>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 disabled:opacity-70">
            {loading ? 'Sūta...' : 'Nosūtīt atjaunošanas saiti'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm"><Link to="/login" className="font-bold text-medium-purple underline">Atgriezties pieslēgšanā</Link></p>
      </section>
    </main>
  );
}

export default ForgotPassword;
