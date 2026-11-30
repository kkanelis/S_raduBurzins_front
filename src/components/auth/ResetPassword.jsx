import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [email] = useState(searchParams.get('email') || '');
  const [token] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const response = await api.post('/api/reset-password', {
        token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      setMessage(response.data.message);
    } catch (requestError) {
      const errors = requestError.response?.data?.errors;
      setError(Object.values(errors || {}).flat()[0] || requestError.response?.data?.message || 'Neizdevās nomainīt paroli.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-[2rem] border border-white/80 bg-white/90 p-6 shadow-xl sm:p-8">
        <p className="eyebrow">Jauna parole</p>
        <h1 className="mt-2 text-3xl font-black text-dark-purple">Izveido jaunu paroli</h1>
        <form onSubmit={submit} className="mt-6 space-y-5">
          {message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</p>}
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          <label className="grid gap-2 text-sm font-bold text-dark-purple">Jaunā parole
            <input type="password" name="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} className="input-field" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-dark-purple">Atkārtot jauno paroli
            <input type="password" name="password_confirmation" autoComplete="new-password" value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} required minLength={8} className="input-field" />
          </label>
          <button type="submit" disabled={loading || !token || !email} className="btn-primary w-full py-3.5 disabled:opacity-70">
            {loading ? 'Saglabā...' : 'Nomainīt paroli'}
          </button>
        </form>
        {message && <p className="mt-6 text-center text-sm"><Link to="/login" className="font-bold text-medium-purple underline">Pieslēgties</Link></p>}
      </section>
    </main>
  );
}

export default ResetPassword;
