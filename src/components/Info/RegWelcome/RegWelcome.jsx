import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQueries, useQuery } from '@tanstack/react-query';
import api from '../../../services/api';
import {
  calendarMonthQueryKey,
  fetchCalendarMonth,
  getCalendarMonthsInRange,
} from '../../Calendar/calendarApi';
import { useSeason } from '../../../context/useSeason';

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function RegWelcome() {
  const { theme, HomeBanner } = useSeason();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = formatDateKey(today);
  const calendarMonths = useMemo(() => {
    const startDate = new Date(`${todayKey}T12:00:00`);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 120);
    return getCalendarMonthsInRange(startDate, endDate);
  }, [todayKey]);
  const monthQueries = useQueries({
    queries: calendarMonths.map(({ year, month }) => ({
      queryKey: calendarMonthQueryKey(year, month),
      queryFn: () => fetchCalendarMonth(year, month),
    })),
  });
  const monthData = monthQueries.map((query) => query.data);
  const currentMonthData = monthData[0];
  const loadingCurrentMonth = monthQueries[0]?.isLoading || false;
  const currentMonthError = monthQueries[0]?.isError || false;
  const { data: surnameDaysResponse = [], isLoading: loadingSurnameDays, isError: surnameDaysError } = useQuery({
    queryKey: ['surnames'],
    queryFn: async () => {
      const response = await api.get('/api/surnames');
      return response.data || [];
    },
  });

  const upcomingDates = useMemo(() => {
    const lastDate = new Date(`${todayKey}T12:00:00`);
    lastDate.setDate(lastDate.getDate() + 120);
    const days = monthData.flatMap((data) => Object.values(data?.days || {}));
    const items = [];

    days.forEach((day) => {
      if (day.date < todayKey || day.date > formatDateKey(lastDate)) return;
      const date = new Date(`${day.date}T12:00:00`);
      const memberNames = (people) => people.map((person) => `${person.first_name} ${person.last_name}`.trim()).join(', ');

      day.family_name_days?.forEach((group) => items.push({
        id: `name-${day.date}-${group.name}`,
        title: group.name,
        date,
        dateKey: day.date,
        type: 'Vārda diena',
        detail: memberNames(group.members),
        isBirthday: false,
      }));
      day.family_surname_days?.forEach((group) => items.push({
        id: `surname-${day.date}-${group.surname}`,
        title: group.surname,
        date,
        dateKey: day.date,
        type: 'Uzvārda diena',
        detail: memberNames(group.members),
        isBirthday: false,
      }));
      day.birthdays?.forEach((person) => items.push({
        id: `birthday-${day.date}-${person.id}`,
        title: `${person.first_name} ${person.last_name}`.trim(),
        date,
        dateKey: day.date,
        type: 'Dzimšanas diena',
        detail: `Aprit ${person.age_turning} gadi`,
        isBirthday: true,
      }));
      day.events?.forEach((event) => items.push({
        id: `event-${event.id}-${day.date}`,
        title: event.title,
        date,
        dateKey: day.date,
        type: 'Pasākums',
        detail: [event.event_time, event.location].filter(Boolean).join(' · '),
        isBirthday: false,
      }));
    });

    return items.sort((first, second) => first.date - second.date || first.title.localeCompare(second.title, 'lv'));
  }, [monthData, todayKey]);

  const upcomingFamilyDays = upcomingDates.slice(0, 5);
  const todayHighlights = useMemo(() => {
    return upcomingDates.filter((item) => item.dateKey === todayKey);
  }, [todayKey, upcomingDates]);

  const loading = monthQueries.some((query) => query.isLoading);
  const hasError = monthQueries.some((query) => query.isError);
  const todayData = currentMonthData?.days?.[todayKey];
  const todaysNameDays = todayData?.name_days || [];
  const todaysSurnameDays = Array.isArray(surnameDaysResponse)
    ? surnameDaysResponse.find((item) => String(item.date || '').slice(-5) === todayKey.slice(-5))?.surnames || []
    : surnameDaysResponse?.[todayKey] || [];
  const loadingToday = loadingCurrentMonth || loadingSurnameDays;
  const todayError = currentMonthError || surnameDaysError;

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 hero-grid opacity-50 pointer-events-none" />

      <div className="section-shell relative py-5 sm:py-8 lg:py-10">
        <div className="space-y-4 sm:space-y-5">
          {HomeBanner && <HomeBanner theme={theme} />}
          <section className="card surface-strong p-4 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
              <div className="eyebrow">
                  <span aria-hidden="true">✦</span>
                  <span>Radu Burziņš</span>
                </div>
                <h1 className="mt-2 text-3xl font-black text-dark-purple">Ģimenes sākums</h1>
                <p className="mt-2 max-w-xl text-sm text-muted sm:text-base">
                  {loading ? 'Ielādē tuvākos datumus...' : 'Tuvākie notikumi un ģimenes jaunumi vienuviet.'}
                </p>
              </div>
              <Link
                to="/info#site-updates"
                className="home-updates-link inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl border border-white/80 bg-white/90 px-4 py-2.5 text-sm font-bold text-[#563b70] no-underline shadow-sm transition hover:-translate-y-0.5 hover:bg-[#eee7f5] hover:shadow-md sm:self-center"
              >
                <span aria-hidden="true">✨</span>
                Jaunākie atjauninājumi
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </section>

          <section className="card surface-strong p-4 sm:p-5 lg:hidden">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-medium-purple">Šodien ģimenē</p>
                <h2 className="mt-1 text-xl font-black capitalize text-dark-purple">
                  {today.toLocaleDateString('lv-LV', { weekday: 'long', day: 'numeric', month: 'long' })}
                </h2>
              </div>
              <span aria-hidden="true" className="text-2xl">✦</span>
            </div>

            {todayError ? (
              <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                Neizdevās ielādēt šodienas informāciju.
              </p>
            ) : loading || loadingToday ? (
              <p className="mt-3 text-sm text-muted">Ielādē šodienas notikumus...</p>
            ) : (
              <div className="mt-4 space-y-3">
                {todayHighlights.length > 0 ? (
                  <div className="space-y-2">
                    {todayHighlights.map((item) => (
                      <Link
                        key={item.id}
                        to="/calendar"
                        className="flex items-center gap-3 rounded-xl bg-[#f5f0f8] px-3 py-2.5 no-underline"
                      >
                        <span aria-hidden="true" className="text-lg">
                          {item.type === 'Dzimšanas diena' ? '🎂' : item.type === 'Vārda diena' ? '✦' : '📅'}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-dark-purple">{item.title}</span>
                          <span className="block text-xs text-muted">{item.type}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted">Šodien nav ieplānotu ģimenes pasākumu.</p>
                )}

                <div className="border-t border-[#ece9e5] pt-3">
                  <h3 className="text-xs font-bold uppercase text-medium-purple">Vārda dienas</h3>
                  {todayError ? (
                    <p role="alert" className="mt-1 text-sm text-red-700">Neizdevās ielādēt vārda dienas.</p>
                  ) : todaysNameDays.length > 0 ? (
                    <p className="mt-1 text-sm font-semibold text-dark-purple">{todaysNameDays.join(', ')}</p>
                  ) : (
                    <p className="mt-1 text-sm text-muted">Šodien vārda dienu nav.</p>
                  )}
                  {todaysSurnameDays.length > 0 && (
                    <p className="mt-1 text-xs text-muted">Uzvārda dienas: {todaysSurnameDays.join(', ')}</p>
                  )}
                </div>
              </div>
            )}
          </section>

          <div className="lg:hidden">
            <Link to="/calendar" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#684b82] px-3 py-3 text-center text-sm font-bold text-white no-underline shadow-sm">
              <span aria-hidden="true">＋</span> Pievienot notikumu
            </Link>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(250px,0.65fr)]">
            <section className="card surface-strong p-4 sm:p-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-lg font-black text-dark-purple sm:text-xl">Tuvākie datumi</h2>
              </div>

              {hasError ? (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  Neizdevās ielādēt tuvākos datumus.
                </div>
              ) : loading ? (
                <div className="py-6 text-sm text-muted">Ielādē tuvākos datumus...</div>
              ) : upcomingFamilyDays.length > 0 ? (
                <div className="divide-y divide-[#ece9e5]">
                  {upcomingFamilyDays.map((item) => (
                    <Link
                      key={item.id}
                      to="/calendar"
                      className="group grid grid-cols-[52px_minmax(0,1fr)] items-center gap-3 py-3 no-underline first:pt-1 last:pb-1 sm:grid-cols-[58px_minmax(0,1fr)_auto]"
                    >
                      <div className={`flex h-12 w-12 flex-col items-center justify-center rounded-lg ${item.isBirthday ? 'bg-[#e8f1ea] text-[#4f7f5f]' : item.type === 'Vārda diena' ? 'bg-[#eceffa] text-[#5b6fc4]' : item.type === 'Uzvārda diena' ? 'bg-[#fbf1e1] text-[#b9762a]' : 'bg-[#fbeaed] text-[#d1344f]'}`}>
                        <span className="text-lg font-black leading-none">{item.date.getDate()}</span>
                        <span className="mt-1 text-[9px] font-bold uppercase leading-none">
                          {item.date.toLocaleDateString('lv-LV', { month: 'short' }).replace('.', '')}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold text-dark-purple group-hover:text-medium-purple">{item.title}</div>
                        <div className="mt-0.5 truncate text-xs text-muted">
                          {item.type}{item.detail ? ` · ${item.detail}` : ''}
                        </div>
                      </div>
                      <span className={`col-start-2 w-fit rounded-md px-2 py-1 text-[10px] font-bold sm:col-start-auto ${item.isBirthday ? 'bg-[#e8f1ea] text-[#4f7f5f]' : item.type === 'Vārda diena' ? 'bg-[#eceffa] text-[#5b6fc4]' : item.type === 'Uzvārda diena' ? 'bg-[#fbf1e1] text-[#b9762a]' : 'bg-[#fbeaed] text-[#d1344f]'}`}>
                        {item.date.toLocaleDateString('lv-LV', { day: 'numeric', month: 'long' })}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-sm text-muted">Tuvākajā laikā nav gaidāmu pasākumu vai dzimšanas dienu.</p>
              )}
            </section>

            <section className="card surface-strong hidden p-4 sm:p-6 lg:block">
              <div className="mb-1 flex items-center justify-between gap-3">
                <h2 className="text-lg font-black text-dark-purple sm:text-xl">Šodiena</h2>
              </div>
              <p className="mb-4 text-sm text-muted">
                {today.toLocaleDateString('lv-LV', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>

              {todayError ? (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  Neizdevās ielādēt šodienas vārdadienas.
                </div>
              ) : loadingToday ? (
                <p className="py-3 text-sm text-muted">Ielādē šodienas vārdadienas...</p>
              ) : (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-bold uppercase text-medium-purple">Vārda dienas</h3>
                    {todaysNameDays.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {todaysNameDays.map((name, index) => (
                          <span key={`${name}-${index}`} className="today-name-day-tag rounded-md bg-[#f0ebf4] px-2.5 py-1.5 text-sm font-semibold text-dark-purple">
                            {name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-muted">Šodien vārda dienu nav.</p>
                    )}
                  </div>

                  <div className="border-t border-[#ece9e5] pt-3">
                    <h3 className="text-xs font-bold uppercase text-medium-purple">Uzvārda dienas</h3>
                    {todaysSurnameDays.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {todaysSurnameDays.map((surname, index) => (
                          <span key={`${surname}-${index}`} className="today-surname-day-tag rounded-md bg-[#f4eee9] px-2.5 py-1.5 text-sm font-semibold text-dark-purple">
                            {surname}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-muted">Šodien uzvārda dienu nav.</p>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>

        </div>
      </div>
    </div>
  );
}

export default RegWelcome;
