export type Fields = Record<string, string>;
export type Student = {
  personal: Fields;
  education: Fields[];
  tests: Fields[];
  targets: Fields[];
  tasks: Fields;
};
export const emptyStudent = (): Student => ({
  personal: {},
  education: [{}],
  tests: [{}],
  targets: [],
  tasks: {},
});
export const bands = ['overall', 'listening', 'reading', 'writing', 'speaking'];
export const documents = [
  'Transcript',
  'Graduation certificate',
  'Language report',
  'References',
  'Personal statement',
  'Portfolio',
];
export const levels = [
  'SSC / secondary',
  'HSC / higher secondary',
  'Vocational qualification',
  'Diploma',
  'Associate degree',
  'Bachelor’s degree',
  'Master’s degree',
  'Doctorate',
  'Professional degree',
  'Other',
];
export const exams = [
  'IELTS Academic',
  'IELTS General Training',
  'TOEFL iBT',
  'PTE Academic',
  'Duolingo English Test',
  'Cambridge English',
  'TestDaF',
  'Goethe-Zertifikat',
  'TELC',
  'JLPT',
  'JFT-Basic',
  'TOPIK',
  'Other',
];
export const currencies = [
  'BDT',
  'USD',
  'CAD',
  'AUD',
  'GBP',
  'EUR',
  'INR',
  'JPY',
  'NZD',
  'KRW',
  'AED',
  'PKR',
  'NPR',
  'LKR',
  'CNY',
];
function benchmark(
  country: string,
  name: string,
  source: string,
  overall: string,
  minimum: string,
  since: string,
  note: string,
): Fields {
  return {
    country,
    name,
    source,
    note,
    since,
    exam: 'IELTS Academic',
    overall,
    listening: minimum,
    reading: minimum,
    writing: minimum,
    speaking: minimum,
  };
}
export const benchmarks = [
  benchmark(
    'Canada',
    'UBC Vancouver · Undergraduate',
    'https://you.ubc.ca/applying-ubc/requirements/english-language-competency',
    '6.5',
    '6',
    '2025-01-01',
    'Winter 2027/28. One sitting only. Excludes IELTS Indicator and One Skill Retake.',
  ),
  benchmark(
    'Australia',
    'University of Melbourne · Level 2',
    'https://study.unimelb.edu.au/how-to-apply/english-language-requirements',
    '7',
    '6.5',
    '',
    'Check that your course uses Level 2 and confirm the test validity window for your intake.',
  ),
  benchmark(
    'United Kingdom',
    'UCL · Undergraduate Level 4',
    'https://www.ucl.ac.uk/study/prospective-students/undergraduate/how-apply/english-language-requirements',
    '7.5',
    '7',
    '2025-09-01',
    'September 2027. Only for courses specifying Level 4. Check accepted test formats and offer deadlines.',
  ),
];
export function readStudent(raw: string): Student {
  try {
    const data = JSON.parse(raw);
    const fields = (r: unknown): r is Fields =>
      !!r &&
      typeof r === 'object' &&
      !Array.isArray(r) &&
      Object.values(r).every((v) => typeof v === 'string');
    if (
      fields(data.personal) &&
      fields(data.tasks) &&
      [data.education, data.tests, data.targets].every((a) => Array.isArray(a) && a.every(fields)) &&
      data.education.length &&
      data.tests.length
    )
      return data;
  } catch {
    /* No saved profile yet. */
  }
  return emptyStudent();
}
export function linkTo(value: string) {
  try {
    const u = new URL(value);
    if (u.protocol === 'https:' && !u.username && !u.password) return u.href;
  } catch {
    /* Not a complete URL. */
  }
}
type State = 'Met' | 'Gap' | 'Unknown';
export type Check = { label: string; state: State; detail: string; next: string };
function check(label: string, ok: boolean | undefined, detail: string, next: string): Check {
  return { label, state: ok === undefined ? 'Unknown' : ok ? 'Met' : 'Gap', detail, next };
}
const valid = (s: string) => !!s?.trim() && Number.isFinite(Number(s)) && Number(s) >= 0;
export function scoreValid(s: string, exam: string) {
  return valid(s) && (!exam?.startsWith('IELTS') || (Number(s) <= 9 && Number.isInteger(Number(s) * 2)));
}
export function summarize(rows: Check[]) {
  const met = rows.filter((c) => c.state === 'Met').length;
  const gaps = rows.filter((c) => c.state === 'Gap').length;
  const unknown = rows.length - met - gaps;
  return {
    met,
    gaps,
    unknown,
    total: rows.length,
    matched: !!rows.length && met === rows.length,
    next:
      rows.find((c) => c.state === 'Gap')?.next ||
      rows.find((c) => c.state === 'Unknown')?.next ||
      (rows.length
        ? 'Confirm the remaining conditions and deadlines with the institution.'
        : 'Add requirements from the official course page.'),
  };
}
// Select one record as a whole. Never combine results from different sittings or degrees.
function best(groups: Check[][]) {
  const rank = (a: Check[]) => {
    const s = summarize(a);
    return Number(s.matched) * 1000 + s.met * 10 - s.gaps;
  };
  return groups.sort((a, b) => rank(b) - rank(a))[0] || [];
}
export function evaluate(student: Student, target: Fields, today: string): Check[] {
  const result: Check[] = [];
  if (target.deadline)
    result.push(
      check(
        'Deadline',
        today ? target.deadline >= today : undefined,
        target.deadline,
        'Check the next intake and update your deadline.',
      ),
    );
  const { personal: p } = student;
  if (target.level || target.grade) {
    const degrees = student.education.filter(
      (d) => target.level && target.level !== 'Other' && d.level === target.level,
    );
    result.push(
      ...best(
        (degrees.length ? degrees : [{} as Fields]).map((d) => {
          const rows = [
            check(
              'Qualification',
              target.level && d.status ? d.status === 'Completed' : undefined,
              (target.level || 'Select a required qualification') +
                ' · ' +
                (d.status || 'No matching record') +
                (d.school ? ' · ' + d.school : ''),
              'Add the required completed qualification or check accepted alternatives.',
            ),
          ];
          if (target.grade) {
            const same =
              valid(d.scale) &&
              Number(d.scale) > 0 &&
              Number(d.scale) === Number(target.scale) &&
              valid(d.grade) &&
              Number(d.grade) <= Number(d.scale) &&
              valid(target.grade) &&
              Number(target.grade) <= Number(target.scale);
            rows.push(
              check(
                'Grade',
                same ? Number(d.grade) >= Number(target.grade) : undefined,
                (d.grade || '—') +
                  ' / ' +
                  (d.scale || '—') +
                  ' · Need ' +
                  target.grade +
                  ' / ' +
                  (target.scale || '—'),
                same
                  ? 'Ask about alternative entry routes for your grade.'
                  : 'Check the grading scales. Only identical, higher-is-better scales can be compared.',
              ),
            );
          }
          return rows;
        }),
      ),
    );
  }
  if (target.exam || bands.some((k) => target[k]) || target.since) {
    const sittings = student.tests.filter(
      (t) => target.exam && target.exam !== 'Other' && t.exam === target.exam,
    );
    result.push(
      ...best(
        (sittings.length ? sittings : [{} as Fields]).map((t) => {
          const rows: Check[] = [];
          const dateOk = !!t.date && t.date <= today;
          if (target.since || t.expiry || t.date || target.note || bands.some((k) => target[k]))
            rows.push(
              check(
                'Test date',
                dateOk && (!t.expiry || t.expiry >= t.date)
                  ? (!target.since || t.date >= target.since) && (!t.expiry || t.expiry >= today)
                  : undefined,
                (t.date || 'Unknown') +
                  (target.since ? ' · Earliest ' + target.since : '') +
                  (t.expiry ? ' · Expires ' + t.expiry : ''),
                'Check the test date, validity and any retake rules for this intake.',
              ),
            );
          for (const key of bands)
            if (target[key]) {
              const comparable = scoreValid(t[key], target.exam) && scoreValid(target[key], target.exam);
              rows.push(
                check(
                  key[0].toUpperCase() + key.slice(1),
                  comparable ? Number(t[key]) >= Number(target[key]) : undefined,
                  (t[key] || '—') + ' · Need ' + target[key] + ' or higher' + (t.date ? ' · ' + t.date : ''),
                  comparable
                    ? 'Plan practice for ' + key + ' and check retake options.'
                    : 'Enter a valid ' + (target.exam || 'exam') + ' ' + key + ' score from one sitting.',
                ),
              );
            }
          if (!bands.some((k) => target[k]))
            rows.push(
              check(
                'Exam threshold',
                undefined,
                'No minimum scores supplied',
                'Add minimum scores to your program.',
              ),
            );
          return rows;
        }),
      ),
    );
  }
  if (target.cost) {
    const same = !!target.currency && p.currency === target.currency && valid(p.budget) && valid(target.cost);
    const gap = Number(target.cost) - Number(p.budget);
    result.push(
      check(
        'Annual budget',
        same ? gap <= 0 : undefined,
        (p.budget || '—') +
          ' ' +
          (p.currency || '') +
          ' · Plan ' +
          target.cost +
          ' ' +
          (target.currency || '') +
          (same && gap > 0 ? ' · Short by ' + Number(gap.toFixed(2)) + ' ' + p.currency : ''),
        same
          ? 'Review scholarships or lower-cost programs.'
          : 'Enter an annual budget in the same currency. No conversion is assumed.',
      ),
    );
  }
  for (const doc of documents)
    if (target[doc] === 'yes') {
      const status = student.tasks[doc];
      result.push(
        check(
          doc,
          status ? status === 'Ready' : undefined,
          status || 'Availability unknown',
          'Check your ' + doc.toLowerCase() + ' in My plan.',
        ),
      );
    }
  if (target.deadline && result.length === 1)
    result.push(check('Criteria', undefined, 'Deadline only', 'Add the academic or language requirements.'));
  return result;
}
export function localDate() {
  const date = new Date();
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
