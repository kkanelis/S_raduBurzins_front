import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import PushNotificationSettings from './PushNotificationSettings';
import CalendarReminderSettings from './CalendarReminderSettings';
import api from '../../services/api';
import { useAuth } from '../../context/useAuth';
import { useSeason } from '../../context/useSeason';
import { useAppearance } from '../../context/useAppearance';

function Settings() {
  const { logout } = useAuth();
  const { decorationsEnabled, setDecorationsEnabled } = useSeason();
  const { appearance, setAppearance } = useAppearance();
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const changePassword = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    try {
      const response = await api.put('/api/user/password', {
        current_password: currentPassword,
        password,
        password_confirmation: passwordConfirmation,
      });
      setMessage(response.data.message);
      setCurrentPassword('');
      setPassword('');
      setPasswordConfirmation('');
    } catch (requestError) {
      setError(Object.values(requestError.response?.data?.errors || {}).flat()[0] || requestError.response?.data?.message || 'Neizdevās nomainīt paroli.');
    } finally {
      setLoading(false);
    }
  };

  const logoutAll = async () => {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await api.post('/api/logout-all');
      await logout();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Neizdevās izrakstīties no visām ierīcēm.');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-6 sm:py-8">
      <header className="mb-5 flex items-center gap-4 rounded-[1.75rem] border border-white/80 bg-white/85 p-5 shadow-[0_18px_55px_rgba(45,35,46,.07)] sm:mb-6 sm:p-7">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f1f0ea] text-[#2d232e] sm:h-14 sm:w-14">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            <circle cx="9" cy="6" r="2" fill="#f1f0ea" />
            <circle cx="15" cy="12" r="2" fill="#f1f0ea" />
            <circle cx="10" cy="18" r="2" fill="#f1f0ea" />
          </svg>
        </span>
        <div className="min-w-0">
          <div className="eyebrow">Konts un ierīce</div>
          <h1 className="section-title mt-1">Iestatījumi</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">Pārvaldi paziņojumus, svētku noskaņu un personīgā profila informāciju vienuviet.</p>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[1.75rem] border border-white/80 bg-white/90 p-5 shadow-[0_18px_55px_rgba(45,35,46,.07)] sm:p-6">
          <div className="eyebrow">Izskats</div>
          <h2 className="mt-1 text-xl font-black text-dark-purple">Motīvs un svētku noskaņa</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Izvēlies tumšo motīvu vai pielāgo sezonas dekorācijas. Svētku krāsu dizains paliek neatkarīgs no sniega iestatījuma.
          </p>
          <label className="mt-4 flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#e0ddcf] bg-[#f1f0ea] px-4 py-3 text-sm font-bold text-dark-purple">
            <span>Tumšais motīvs</span>
            <input
              type="checkbox"
              checked={appearance === 'dark'}
              onChange={(event) => setAppearance(event.target.checked ? 'dark' : 'light')}
              className="h-5 w-5 shrink-0 accent-[#2d232e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#534b52]"
            />
          </label>
          <label className="mt-4 flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#e0ddcf] bg-[#f1f0ea] px-4 py-3 text-sm font-bold text-dark-purple">
            <span>Svētku noskaņa (sniegs un dekorācijas)</span>
            <input
              type="checkbox"
              checked={decorationsEnabled}
              onChange={(event) => setDecorationsEnabled(event.target.checked)}
              className="h-5 w-5 shrink-0 accent-[#2d232e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#534b52]"
            />
          </label>
        </section>
        <div className="rounded-[1.75rem] border border-white/80 bg-white/90 p-5 shadow-[0_18px_55px_rgba(45,35,46,.07)] sm:p-6">
          <PushNotificationSettings />
        </div>
        <div className="rounded-[1.75rem] border border-white/80 bg-white/90 p-5 shadow-[0_18px_55px_rgba(45,35,46,.07)] sm:p-6">
          <CalendarReminderSettings />
        </div>
        <section className="rounded-[1.75rem] border border-white/80 bg-white/90 p-5 shadow-[0_18px_55px_rgba(45,35,46,.07)] sm:p-6">
          <div className="eyebrow">Parole</div>
          <h2 className="mt-1 text-xl font-black text-dark-purple">Nomainīt paroli</h2>
          <form onSubmit={changePassword} className="mt-4 space-y-4">
            {message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</p>}
            {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
            <label className="grid gap-2 text-sm font-bold text-dark-purple">Pašreizējā parole
              <input type="password" name="current_password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required className="input-field" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-dark-purple">Jaunā parole
              <input type="password" name="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} className="input-field" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-dark-purple">Atkārtot jauno paroli
              <input type="password" name="password_confirmation" autoComplete="new-password" value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} required minLength={8} className="input-field" />
            </label>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 disabled:opacity-70">{loading ? 'Saglabā...' : 'Nomainīt paroli'}</button>
          </form>
        </section>
        <section className="rounded-[1.75rem] border border-[#eadbd8] bg-[#fffafa] p-5 shadow-[0_18px_55px_rgba(45,35,46,.07)] sm:p-6">
          <div className="eyebrow">Sesijas</div>
          <h2 className="mt-1 text-xl font-black text-dark-purple">Visas ierīces</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Izrakstīsies no šīs un visām citām ierīcēm, kurās konts pašlaik ir pieslēgts.</p>
          <button type="button" disabled={loading} onClick={logoutAll} className="mt-5 w-full rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-black text-red-800 hover:bg-red-50 disabled:opacity-70">
            Izrakstīties no visām ierīcēm
          </button>
        </section>
        <aside className="lg:col-span-2">
          <Link
            to="/profile"
            className="group flex min-h-24 items-center gap-4 rounded-[1.75rem] border border-[#e0ddcf] bg-[#f1f0ea] p-5 no-underline transition hover:-translate-y-0.5 hover:border-[#c9c4b5] hover:shadow-[0_14px_32px_rgba(45,35,46,.09)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#534b52] sm:p-6"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#2d232e] shadow-sm">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="8" r="3.25" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 19a6.5 6.5 0 0 1 13 0" />
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-black uppercase tracking-[0.12em] text-[#716875]">Personīgais profils</span>
              <span className="mt-1 block text-lg font-black text-[#2d232e]">Mans profils</span>
              <span className="mt-1 block text-sm leading-6 text-[#716875]">Maini profila attēlu, dizainu, aprakstu un citus datus.</span>
            </span>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-[#534b52] transition-transform group-hover:translate-x-1" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="m9 18 6-6-6-6" />
            </svg>
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default Settings;
