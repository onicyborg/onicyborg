// Turns the raw snapshot into the numbers shown on the cards.

const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);

export function computeStats(data, config) {
  const today = data.fetchedAt.slice(0, 10);
  const days = data.days.filter(([d]) => d <= today);
  const allTime = days.reduce((n, [, c]) => n + c, 0);

  // Streaks: a day without contributions ends a streak; today may still be empty.
  let longest = 0;
  let longestEnd = null;
  let run = 0;
  for (const [date, count] of days) {
    run = count > 0 ? run + 1 : 0;
    if (run > longest) {
      longest = run;
      longestEnd = date;
    }
  }
  const byDate = new Map(days);
  let current = 0;
  let cursor = Date.parse(today);
  if (!byDate.get(today)) cursor -= DAY;
  while ((byDate.get(iso(cursor)) ?? 0) > 0) {
    current++;
    cursor -= DAY;
  }

  const lastYearDays = data.lastYear.weeks.flat().filter(([d]) => d <= today);
  const activeDays = lastYearDays.filter(([, c]) => c > 0).length;
  const best = lastYearDays.reduce((a, b) => (b[1] > a[1] ? b : a), ['', 0]);
  const weekday = [0, 0, 0, 0, 0, 0, 0];
  for (const [d, c] of lastYearDays) weekday[new Date(d + 'T00:00:00Z').getUTCDay()] += c;
  const busiestWeekday = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][weekday.indexOf(Math.max(...weekday))];

  // Contributions per month for the last 12 months, oldest first.
  const months = [];
  const now = new Date(today + 'T00:00:00Z');
  for (let i = 11; i >= 0; i--) {
    const m = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = m.toISOString().slice(0, 7);
    months.push({ key, label: m.toLocaleString('en', { month: 'short', timeZone: 'UTC' }), count: 0 });
  }
  const monthIndex = new Map(months.map((m, i) => [m.key, i]));
  for (const [d, c] of days) {
    const i = monthIndex.get(d.slice(0, 7));
    if (i !== undefined) months[i].count += c;
  }

  // Languages: each repo pushed in the last 12 months counts once, split by its byte share.
  const ignore = new Set(config.ignoreLanguages);
  const cutoff = Date.parse(today) - 365 * DAY;
  const shares = new Map();
  const colors = new Map();
  let counted = 0;
  for (const repo of data.repos) {
    if (repo.name === config.login || Date.parse(repo.pushedAt) < cutoff) continue;
    const langs = repo.languages.filter(([name]) => !ignore.has(name));
    const total = langs.reduce((n, [, size]) => n + size, 0);
    if (!total) continue;
    counted++;
    for (const [name, size, color] of langs) {
      shares.set(name, (shares.get(name) ?? 0) + size / total);
      colors.set(name, color);
    }
  }
  const languages = [...shares.entries()]
    .map(([name, share]) => ({ name, color: colors.get(name), percent: (share / counted) * 100 }))
    .sort((a, b) => b.percent - a.percent);

  const years = Object.keys(data.perYear).map(Number).sort();
  return {
    today,
    allTime,
    since: years[0],
    perYear: years.map((y) => ({ year: y, count: data.perYear[y] })),
    lastYear: data.lastYear,
    longest,
    longestEnd,
    current,
    activeDays,
    activeRatio: lastYearDays.length ? activeDays / lastYearDays.length : 0,
    bestDay: { date: best[0], count: best[1] },
    busiestWeekday,
    months,
    languages,
    languageRepos: counted,
  };
}

export function relativeDate(iso, today) {
  const days = Math.round((Date.parse(today) - Date.parse(iso.slice(0, 10))) / DAY);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 14) return `${days} days ago`;
  if (days < 60) return `${Math.round(days / 7)} weeks ago`;
  if (days < 365) return `${Math.round(days / 30)} months ago`;
  return `${Math.round(days / 365)} years ago`;
}
