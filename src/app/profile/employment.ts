import type { Fields, Student } from './eligibility';
import type { Career } from './career';

export type Work = { info: Fields; targets: Fields[]; plans: Record<string, Fields> };
export function readWork(raw: string): Work {
  const fields = (v: unknown): v is Fields =>
    !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((x) => typeof x === 'string');
  try {
    const w = JSON.parse(raw);
    if (
      fields(w.info) &&
      Array.isArray(w.targets) &&
      w.targets.every(fields) &&
      w.plans &&
      typeof w.plans === 'object' &&
      !Array.isArray(w.plans) &&
      Object.values(w.plans).every(fields)
    )
      return w;
  } catch {}
  return { info: {}, targets: [], plans: {} };
}

export const trades: Record<string, string[]> = {
  Driver: ['License type', 'Vehicle category', 'Driving experience'],
  Electrician: ['Trade license', 'Voltage experience', 'Industrial skills'],
  Welder: ['Welding type', 'Position certification', 'Equipment experience'],
  Nurse: ['Nursing registration', 'Clinical experience', 'Specialization'],
  Chef: ['Cuisine specialization', 'Food safety certificate'],
  Engineer: ['Engineering discipline', 'Professional registration'],
  'Software developer': ['Technology stack', 'Portfolio', 'GitHub'],
  'Construction worker': ['Trade specialization', 'Safety certification'],
  Caregiver: ['Caregiving certificate', 'Patient care experience'],
};
export const skills: Record<string, string[]> = {
  Electrical: ['Industrial wiring', 'PLC', 'Maintenance'],
  Welding: ['TIG', 'MIG', 'ARC', '6G'],
  Mechanical: ['CNC', 'Machine operation'],
  Construction: ['Masonry', 'Plumbing', 'Carpentry'],
  Healthcare: ['Nursing', 'Caregiving'],
  Hospitality: ['Cooking', 'Housekeeping'],
  Driving: ['Heavy vehicle', 'Forklift'],
  IT: ['Programming', 'Networking'],
  Agriculture: ['Farming', 'Machinery operation'],
  Manufacturing: ['Production', 'Quality control'],
};
export const cefr = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const norm = (s: string) => s?.toLowerCase().trim() || '';
export function trade(s: string) {
  const v = norm(s);
  if (/software|developer|programmer/.test(v)) return 'Software developer';
  if (/construction/.test(v)) return 'Construction worker';
  if (/nursing/.test(v)) return 'Nurse';
  if (/welding/.test(v)) return 'Welder';
  return Object.keys(trades).find((t) => v.includes(norm(t))) || '';
}
function same(a: string, b: string) {
  return !!norm(a) && norm(a) === norm(b);
}
function month(s: string) {
  if (!/^\d{4}-(0[1-9]|1[012])/.test(s)) return NaN;
  return Number(s.slice(0, 4)) * 12 + Number(s.slice(5, 7)) - 1;
}
// Inclusive calendar months, merged across overlapping positions.
export function months(jobs: Fields[], today: string) {
  const now = month(today);
  const intervals = jobs
    .map((j) => [month(j.start), Math.min(now, j.current ? now : month(j.end))])
    .filter(([a, b]) => a <= b)
    .sort(([a], [b]) => a - b);
  let total = 0,
    last = -Infinity;
  for (const [start, end] of intervals) {
    total += Math.max(0, end - Math.max(start, last + 1) + 1);
    last = Math.max(last, end);
  }
  return total;
}
export function experience(jobs: Fields[], today: string, occupation: string, home: string) {
  const group = (key: string) =>
    [...new Set(jobs.map((j) => norm(j[key])).filter(Boolean))].map((label) => ({
      label,
      months: months(
        jobs.filter((j) => same(j[key], label)),
        today,
      ),
    }));
  return {
    total: months(jobs, today),
    relevant: months(
      jobs.filter((j) => same(j.title, occupation) || same(j.relevant, occupation)),
      today,
    ),
    international: home
      ? months(
          jobs.filter((j) => j.country && !same(j.country, home)),
          today,
        )
      : null,
    industry: group('industry'),
    country: group('country'),
  };
}
export const filters = [
  'All checks',
  'Ready to apply',
  'Almost ready',
  'Missing qualifications',
  'Employer sponsored',
  'Within my budget',
  'No experience required',
  'Training required',
  'Closing soon',
];
export type Worker = { study: Student; career: Career; info: Fields; today: string };
export function matchJob(person: Worker, job: Fields, sim: Fields = {}) {
  const { career, study, info, today } = person;
  const rows: { label: string; need: string; actual: string; state: string; next: string }[] = [];
  function add(label: string, need: string, actual: string, ok: boolean | undefined, next: string) {
    rows.push({
      label,
      need,
      actual: actual || 'Not recorded',
      state: ok === undefined ? 'Unknown' : ok ? 'Met' : 'Gap',
      next,
    });
  }
  const num = (v: string) => !!v?.trim() && Number.isFinite(+v) && +v >= 0;
  const occupation = sim.occupation || career.summary.occupation;
  if (job.occupation)
    add(
      'Target role',
      job.occupation,
      occupation,
      occupation ? same(occupation, job.occupation) : undefined,
      'Check that the role matches your target occupation.',
    );
  if (job.level) {
    const degree = study.education.find((d) => same(d.level, job.level));
    const complete =
      same(info.highest, job.level) ||
      study.education.some((d) => same(d.level, job.level) && d.status === 'Completed');
    add(
      'Education',
      job.level,
      complete ? job.level : degree?.status || '',
      job.level === 'Other' ? undefined : complete ? true : degree?.status ? false : undefined,
      'Check the required qualification and accepted equivalents.',
    );
  }
  if (job.years?.trim() && !num(job.years))
    add('Experience', job.years, '', undefined, 'Check the minimum years in the employer notice.');
  else if (num(job.years)) {
    const title = job.occupation || occupation;
    const exp = experience(career.jobs, today, title, info.home);
    const relevant = job.basis === 'Relevant';
    const recorded = relevant ? exp.relevant : exp.total;
    const estimate = !relevant && num(info.years) ? Math.round(+info.years * 12) : 0;
    const n = Math.max(recorded, estimate) + (num(sim.extra) ? Math.floor(+sim.extra) : 0);
    const known = n > 0 || (!relevant && num(info.years)) || info.status === 'No previous experience';
    add(
      relevant ? 'Relevant experience' : 'Experience',
      job.years + ' years',
      known ? n + ' months' : '',
      +job.years === 0 ? true : known ? n >= Math.ceil(+job.years * 12) : undefined,
      'Review dated experience and collect employer references.',
    );
  }
  const all = [...career.skills.map((s) => s.title), sim.skill];
  for (const skill of (job.skills || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)) {
    const found = all.some((s) => same(s, skill));
    add(
      'Skill',
      skill,
      found ? skill : '',
      found ? true : career.skills.length ? false : undefined,
      'Document or develop ' + skill + '.',
    );
  }
  for (const key of ['license', 'certificate']) {
    const required = job[key];
    if (!required) continue;
    const certs = career.certificates.filter((c) => same(c.title, required));
    const valid = certs.find((c) => (!c.expiry || c.expiry >= today) && (!c.issue || c.issue <= today));
    const met = !!valid || same(sim[key], required);
    add(
      key === 'license' ? 'License' : 'Certificate',
      required,
      met ? required : certs.length ? 'Outside validity period' : '',
      met ? true : certs.length ? false : undefined,
      'Check the issuer, validity and recognition of ' + required + '.',
    );
  }
  if (job.german) {
    const tests = study.tests.filter(
      (t) =>
        ['Goethe-Zertifikat', 'TELC'].includes(t.exam) &&
        (!t.expiry || t.expiry >= today) &&
        (!t.date || t.date <= today) &&
        (t.exam !== 'TELC' || /german|deutsch/i.test(t.language)),
    );
    const best = Math.max(
      -1,
      ...tests.map((t) => cefr.indexOf(t.level?.toUpperCase())),
      cefr.indexOf(sim.german),
    );
    add(
      'German',
      job.german,
      cefr[best] || '',
      best < 0 || !cefr.includes(job.german) ? undefined : best >= cefr.indexOf(job.german),
      'Check accepted German language certificates.',
    );
  }
  if (job.ielts || job.band) {
    const exam = job.exam || 'IELTS General Training';
    const tests = study.tests.filter(
      (t) => t.exam === exam && (!t.expiry || t.expiry >= today) && (!t.date || t.date <= today),
    );
    if (sim.ielts || sim.band)
      tests.push({
        overall: sim.ielts,
        listening: sim.band,
        reading: sim.band,
        writing: sim.band,
        speaking: sim.band,
      });
    const keys = [
      ...(job.ielts ? ['overall'] : []),
      ...(job.band ? ['listening', 'reading', 'writing', 'speaking'] : []),
    ];
    const min = (k: string) => (k === 'overall' ? job.ielts : job.band);
    const valid = (s: string) => num(s) && +s <= 9 && Number.isInteger(+s * 2);
    const complete = tests.filter((t) => keys.every((k) => valid(t[k]) && valid(min(k))));
    const passed = complete.find((t) => keys.every((k) => +t[k] >= +min(k)));
    const t = passed || complete[0] || tests[0];
    add(
      exam,
      [job.ielts && 'Overall ' + job.ielts, job.band && 'Each band ' + job.band].filter(Boolean).join(', '),
      t ? keys.map((k) => k + ' ' + (t[k] || '—')).join(', ') : '',
      passed ? true : complete.length ? false : undefined,
      'Check all required bands from one sitting.',
    );
  }
  if (job.training) {
    const proof = career.certificates.find(
      (c) =>
        same(c.title, job.training) && (!c.expiry || c.expiry >= today) && (!c.issue || c.issue <= today),
    );
    const complete = !!proof || same(sim.certificate, job.training);
    add(
      'Training',
      job.training,
      complete ? job.training : '',
      complete ? true : undefined,
      'Confirm training and add the completion certificate.',
    );
  }
  if (job.tradeField && job.tradeValue) {
    const role = trade(job.occupation || occupation);
    const value = info[role + '-' + job.tradeField];
    add(
      job.tradeField,
      job.tradeValue,
      value,
      value ? same(value, job.tradeValue) : undefined,
      'Check the occupation-specific qualification in Skills & certificates.',
    );
  }
  if (job.recognition === 'Required')
    add(
      'Recognition',
      'Recognized qualification',
      info.recognition,
      info.recognition ? info.recognition === 'Recognized' : undefined,
      'Confirm recognition with the relevant authority.',
    );
  if (job.cost) {
    const budget = sim.budget || info.budget;
    add(
      'Preparation budget',
      job.cost + ' ' + (job.currency || ''),
      budget ? budget + ' ' + (info.currency || '') : '',
      num(budget) && num(job.cost) && !!job.currency && job.currency === info.currency
        ? +budget >= +job.cost
        : undefined,
      'Compare estimated expenses in one currency.',
    );
  }
  const met = rows.filter((r) => r.state === 'Met').length;
  const gaps = rows.length - met;
  const closed = !!job.closes && job.closes < today;
  const ready = !!rows.length && !gaps && !closed;
  const tags = [filters[0]];
  if (ready) tags.push(filters[1]);
  if (!closed && gaps === 1 && met) tags.push(filters[2]);
  if (gaps) tags.push(filters[3]);
  if (job.sponsor === 'Yes') tags.push(filters[4]);
  if (rows.some((r) => r.label === 'Preparation budget' && r.state === 'Met')) tags.push(filters[5]);
  if (job.years === '0') tags.push(filters[6]);
  if (job.training) tags.push(filters[7]);
  if (!closed && job.closes && Date.parse(job.closes) - Date.parse(today) <= 7 * 86400000)
    tags.push(filters[8]);
  return {
    job,
    rows,
    met,
    closed,
    ready,
    tags,
    percent: rows.length ? Math.round((met * 100) / rows.length) : null,
  };
}
