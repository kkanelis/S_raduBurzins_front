function getDaysRemaining(targetDate) {
  if (!targetDate || !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) return null;

  const [targetYear, targetMonth, targetDay] = targetDate.split('-').map(Number);
  const today = new Date();
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const targetUtc = Date.UTC(targetYear, targetMonth - 1, targetDay);
  const difference = Math.round((targetUtc - todayUtc) / 86_400_000);
  return difference >= 0 ? difference : null;
}

function getDaysLabel(days) {
  const lastTwoDigits = days % 100;
  const lastDigit = days % 10;
  return lastDigit === 1 && lastTwoDigits !== 11 ? 'diena' : 'dienas';
}

function HomeBanner({ theme }) {
  if (!theme?.banner_title && !theme?.banner_text && !theme?.countdown?.target_date) return null;

  const daysRemaining = getDaysRemaining(theme.countdown?.target_date);

  return (
    <section className="christmas-home-banner rounded-2xl border px-5 py-5 text-white shadow-soft sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-7">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.16em] text-white/75">Svētku noskaņa</p>
        {theme.banner_title && <h2 className="mt-1 text-xl font-black text-white sm:text-2xl">{theme.banner_title}</h2>}
        {theme.banner_text && <p className="mt-2 text-sm leading-6 text-white/90">{theme.banner_text}</p>}
      </div>
      {daysRemaining !== null && (
        <p className="mt-4 shrink-0 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-extrabold text-white sm:mt-0">
          {daysRemaining === 0
            ? 'Šodien!'
            : `${theme.countdown?.label || 'Līdz svētkiem'} ${daysRemaining} ${getDaysLabel(daysRemaining)}`}
        </p>
      )}
    </section>
  );
}

export default HomeBanner;
