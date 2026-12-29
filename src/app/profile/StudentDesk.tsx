'use client';
import { useState, useEffect, useSyncExternalStore, useRef } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Compass,
  FileCheck2,
  GraduationCap,
  Languages,
  Plus,
  SlidersHorizontal,
  Trash2,
  ClipboardList,
} from 'lucide-react';
import { countries } from '@/src/utils/countryNavigation';
import resources from '@/src/editorial/destinations.json';
import {
  bands,
  benchmarks,
  currencies,
  documents,
  emptyStudent,
  evaluate,
  exams,
  levels,
  linkTo,
  localDate,
  readStudent,
  scoreValid,
  summarize,
  type Student,
  type Fields,
} from './eligibility';
import './student.css';
import Professional from './Professional';
import { useProfileTab } from './ProfileHistory';

const storage = 'worldlane.student.v1';
function subscribe(fn: () => void) {
  window.addEventListener('storage', fn);
  window.addEventListener('wl-study', fn);
  return () => {
    window.removeEventListener('storage', fn);
    window.removeEventListener('wl-study', fn);
  };
}
function snapshot() {
  try {
    return localStorage.getItem(storage) || '';
  } catch {
    return '';
  }
}
import { FieldsGrid, type Field } from './FieldsGrid';
import WorkDesk from './WorkDesk';
import type { WorkModel } from './workModel';
const academic: Field[] = [
  ['level', 'Qualification', levels],
  ['status', 'Status', ['Completed', 'In progress', 'Paused']],
  ['school', 'Institution'],
  ['country', 'Institution country'],
  ['subject', 'Subject / department'],
  ['startYear', 'Start year', 'year'],
  ['year', 'Graduation year', 'year'],
  ['grade', 'GPA or percentage', 'number'],
  ['scale', 'Maximum grade', 'number', '4, 5 or 100'],
  ['medium', 'Language of instruction'],
  ['board', 'Board or awarding body'],
];
const basics: Field[] = [
  ['nationality', 'Nationality'],
  ['residence', 'Country of residence'],
  ['language', 'Preferred language'],
  ['objective', 'My goal', ['Study abroad', 'Work abroad', 'Study and work', 'Explore options']],
  ['degree', 'Target qualification', levels],
  ['subject', 'Preferred subject'],
  ['intake', 'Preferred intake', 'text', 'September 2027'],
  ['university', 'Preferred university'],
  ['budget', 'Annual study budget', 'number'],
  ['currency', 'Budget currency', currencies],
  ['funding', 'Funding preference', ['Self-funded', 'Sponsor', 'Partial scholarship', 'Full scholarship']],
  ['notes', 'Research, awards or study gaps'],
];
const scores: Field[] = bands.map((k) => [k, k[0].toUpperCase() + k.slice(1), 'score']);
const locations = countries.map((c) => c.label);
const program: Field[] = [
  ['name', 'Program or scholarship'],
  ['country', 'Destination', locations],
  ['source', 'Official link', 'url', 'https://…'],
  ['deadline', 'Application deadline', 'date'],
  ['level', 'Required completed qualification', levels],
  ['grade', 'Minimum GPA or percentage', 'number'],
  ['scale', 'Maximum grade', 'number'],
  ['cost', 'Estimated annual cost', 'number'],
  ['currency', 'Cost currency', currencies],
  ['exam', 'Accepted test', exams],
  ['since', 'Earliest accepted test date', 'date'],
  ...scores,
];
const test: Field[] = [
  ['exam', 'Test', exams],
  ['language', 'Language'],
  ['level', 'Certificate level', 'text', 'e.g. B2 or N2'],
  ['date', 'Date taken', 'date'],
  ['expiry', 'Valid through (if known)', 'date'],
  ...scores,
  ['proof', 'Score report', ['Available', 'Pending', 'Unavailable']],
];
const steps = ['Overview', 'Student details', 'Test scores', 'Eligibility', 'What if?', 'My plan'];
const symbols = [Compass, GraduationCap, Languages, FileCheck2, SlidersHorizontal, ClipboardList];
function Report({ student, target, today }: { student: Student; target: Fields; today: string }) {
  const rows = evaluate(student, target, today),
    result = summarize(rows);
  return (
    <div className="sd-report">
      <p>
        {target.note ||
          'Based on the requirements you entered. Confirm prerequisites, equivalence, deadlines and any additional conditions with the provider.'}
      </p>
      {target.deadline && (
        <p>
          Deadline {target.deadline}
          {target.deadline < today ? ' · Passed. Check the next intake.' : ''}
        </p>
      )}
      {linkTo(target.source) && (
        <a href={linkTo(target.source)} target="_blank" rel="noreferrer">
          Review source ↗
        </a>
      )}
      <ul>
        {rows.map((row) => (
          <li key={row.label}>
            <span data-state={row.state}>{row.state}</span>
            <div>
              <strong>{row.label}</strong> · {row.detail}
              {row.state !== 'Met' && <p>{row.next}</p>}
            </div>
          </li>
        ))}
      </ul>
      <p>
        <strong>Next step</strong> · {result.next}
      </p>
    </div>
  );
}
function Target({
  student,
  target,
  today,
  comparison,
  expanded,
}: {
  student: Student;
  target: Fields;
  today: string;
  comparison?: Student;
  expanded?: boolean;
}) {
  const before = summarize(evaluate(student, target, today));
  const after = comparison ? summarize(evaluate(comparison, target, today)) : before;
  return (
    <details className="sd-target" open={expanded}>
      <summary>
        <span>
          <small>
            {target.country || 'Choose country'} · {target.exam || 'Custom criteria'}
          </small>
          <strong>{target.name || 'Untitled program'}</strong>
        </span>
        <span className="sd-count" data-match={after.matched}>
          {comparison && before.met + ' → '}
          {after.met} / {after.total} met
          <small>
            {after.gaps} gaps · {after.unknown} unknown
          </small>
        </span>
        <ChevronDown size={18} />
      </summary>
      <Report student={comparison || student} target={target} today={today} />
    </details>
  );
}
function variation(student: Student, patch: Fields, degree: number, exam: number, today: string) {
  const copy = {
    ...student,
    personal: { ...student.personal, budget: patch.budget || student.personal.budget },
    education: [...student.education],
    tests: [...student.tests],
  };
  const d = copy.education[degree],
    t = copy.tests[exam];
  if (d) copy.education[degree] = { ...d, grade: patch.grade || d.grade, status: patch.status || d.status };
  if (t)
    copy.tests[exam] = {
      ...t,
      ...(!t.exam && bands.some((k) => patch[k]) ? { exam: 'IELTS Academic', date: today } : {}),
      ...Object.fromEntries(bands.filter((k) => patch[k]).map((k) => [k, patch[k]])),
    };
  return copy;
}
export default function StudentDesk({
  pins,
  name,
  city,
  headline,
  work,
}: {
  work?: WorkModel;
  pins: string[];
  name: string;
  city: string;
  headline: string;
}) {
  const raw = useSyncExternalStore(subscribe, snapshot, () => '');
  const [temp, setTemp] = useState<Student | null>(null);
  const data = temp || readStudent(raw);
  const [page, setPage] = useProfileTab('section');
  const [gaps, setGaps] = useState(false);
  const [country, setCountry] = useState('');
  const [patch, setPatch] = useState<Fields>({});
  const [degree, setDegree] = useState(0),
    [exam, setExam] = useState(0);
  const [confirm, setConfirm] = useState('');
  const root = useRef<HTMLElement>(null);
  const [today, setToday] = useState('');
  useEffect(() => {
    function refresh() {
      setToday(localDate());
    }
    refresh();
    const id = setInterval(refresh, 60000);
    return () => clearInterval(id);
  }, []);
  const p = data.personal;
  function store(next: Student, clear = false) {
    try {
      if (clear) localStorage.removeItem(storage);
      else localStorage.setItem(storage, JSON.stringify(next));
      setTemp(null);
      window.dispatchEvent(new Event('wl-study'));
    } catch {
      setTemp(next);
    }
  }
  function reset() {
    setPatch({});
    setDegree(0);
    setExam(0);
  }
  function go(i: number) {
    setPage(i);
    setGaps(false);
    setConfirm('');
    setCountry('');
    reset();
    requestAnimationFrame(() => {
      if (root.current && root.current.getBoundingClientRect().top < 55)
        root.current.scrollIntoView({ block: 'start' });
    });
  }
  const education = data.education.some((d) => d.level && d.status);
  const complete = [
    p.degree,
    p.subject?.trim(),
    p.intake?.trim(),
    pins.length,
    education,
    data.education.some(
      (d) => d.grade && Number(d.scale) > 0 && Number(d.grade) >= 0 && Number(d.grade) <= Number(d.scale),
    ),
    data.tests.some(
      (t) => t.exam && (scoreValid(t.overall, t.exam) || (!t.exam.startsWith('IELTS') && t.level?.trim())),
    ),
    p.objective,
  ];
  const progress = Math.round((complete.filter(Boolean).length / complete.length) * 100);
  const created = data.targets.filter((t) => t.name?.trim() && t.country);
  const targets = [...created, ...benchmarks]
    .filter((t) => !country || t.country === country)
    .sort((a, b) => Number(pins.includes(b.country)) - Number(pins.includes(a.country)));
  const future = variation(data, patch, degree, exam, today);
  const count = (s: Student) => targets.filter((t) => summarize(evaluate(s, t, today)).matched).length;
  const next = !education ? 1 : !complete[6] ? 2 : 3;
  function continueProfile() {
    if (!education) return go(1);
    if (!complete[6]) return go(2);
    if (complete.some((v, i) => i !== 3 && !v)) return go(1);
    if (!pins.length) {
      document.querySelector<HTMLButtonElement>('.wp-pins .wp-country button')?.focus();
      return;
    }
    go(3);
  }
  const selected = countries.find((c) => c.label === country);
  function collection(key: 'education' | 'tests' | 'targets', title: string, fields: Field[]) {
    const list = data[key];
    const replace = (entries: Fields[]) => {
      store({ ...data, [key]: entries });
      reset();
    };
    return (
      <>
        {list.map((item, i) => {
          const update = (entry: Fields) => replace(list.map((a, j) => (i === j ? entry : a)));
          const id = key + i;
          return (
            <fieldset className="sd-record" key={id}>
              <legend>
                {title} {i + 1}
              </legend>
              <FieldsGrid fields={fields} item={item} update={update} />
              {key === 'targets' && (
                <>
                  <p>Required documents</p>
                  <div className="sd-checks">
                    {documents.map((d) => (
                      <label key={d}>
                        <input
                          type="checkbox"
                          checked={item[d] === 'yes'}
                          onChange={(e) => update({ ...item, [d]: e.target.checked ? 'yes' : '' })}
                        />
                        {d}
                      </label>
                    ))}
                  </div>
                  {item.name?.trim() && item.country ? (
                    <Target student={data} target={item} today={today} />
                  ) : (
                    <p>Enter a name and destination to include this entry in Eligibility.</p>
                  )}
                </>
              )}
              {confirm === id ? (
                <div className="sd-actions">
                  <button
                    onClick={() => {
                      replace(list.length === 1 && key !== 'targets' ? [{}] : list.filter((_, j) => i !== j));
                      setConfirm('');
                    }}
                  >
                    Confirm removal
                  </button>
                  <button onClick={() => setConfirm('')}>Cancel</button>
                </div>
              ) : (
                <button className="sd-remove" onClick={() => setConfirm(id)}>
                  <Trash2 size={14} />
                  Remove {title.toLowerCase()}
                </button>
              )}
            </fieldset>
          );
        })}
        <button
          className="sd-add"
          onClick={() => {
            replace([...list, {}]);
            setConfirm('');
          }}
        >
          <Plus size={17} />
          Add {title.toLowerCase()}
        </button>
      </>
    );
  }
  const showResults = (
    <>
      <label className="sd-filter">
        Destination
        <select value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="">All countries</option>
          {locations.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <div className="sd-summary" aria-live="polite">
        <strong>
          {count(data)}
          {page === 4 ? ' → ' + count(future) : ''}
        </strong>{' '}
        of {targets.length} checks meet all listed criteria{page === 4 ? ' after your changes' : ''}.
      </div>
      <p>
        Expand a check to see what’s missing. Unknown information stays separate from unmet requirements.
        These checks cannot predict an offer or a visa.
      </p>
      {targets.some((t) => !t.note) && <h4>My programs & scholarships</h4>}
      {targets
        .filter((t) => !t.note)
        .map((t, i) => (
          <Target
            key={'custom' + i + t.name}
            student={data}
            target={t}
            today={today}
            expanded={gaps}
            comparison={page === 4 ? future : undefined}
          />
        ))}
      {targets.some((t) => t.note) && (
        <>
          <h4>IELTS Academic · language checks only</h4>
          <p>
            Selected university standards, not open intakes. Use one sitting. Check course level, test format,
            exemptions and dates at the source.
          </p>
        </>
      )}
      {targets
        .filter((t) => t.note)
        .map((t) => (
          <Target
            key={t.name}
            student={data}
            target={t}
            today={today}
            expanded={gaps}
            comparison={page === 4 ? future : undefined}
          />
        ))}
      {!targets.length && (
        <p>No requirements recorded for this destination yet. Add a program to compare it.</p>
      )}
      {selected && (
        <a className="sd-source" target="_blank" rel="noreferrer" href={resources[selected.label].study.url}>
          Explore {resources[selected.label].study.name} ↗
        </a>
      )}
    </>
  );
  if (work)
    return (
      <WorkDesk
        {...{ work, name, city, headline, pins, data, store, page, go, root, today, temporary: !!temp }}
        education={collection('education', 'Qualification', [
          ...academic,
          ['degreeName', 'Degree or certificate'],
          ['technical', 'Technical education'],
          ['vocational', 'Vocational qualification'],
        ])}
        tests={collection('tests', 'Test result', test)}
      />
    );
  return (
    <section className="sd" ref={root} aria-label="Student profile">
      <div className="sd-top">
        <div>
          <span className="wp-eyebrow">Study abroad</span>
          <h2>Student profile</h2>
        </div>
        <button className="sd-progress" onClick={continueProfile} title="Continue profile">
          <span>{progress}% complete</span>
          <progress value={progress} max="100" aria-label="Student profile completion" />
        </button>
      </div>
      <nav aria-label="Student tools">
        {steps.map((s, i) => {
          const Icon = symbols[i];
          return (
            <button
              key={s}
              aria-pressed={i === page || (page === 6 && i === 3) || (page >= 7 && i === 0)}
              onClick={() => go(i)}
            >
              <Icon size={17} />
              {s}
            </button>
          );
        })}
      </nav>
      <div className="sd-body">
        {temp && <p role="alert">Browser storage unavailable. Changes are temporary.</p>}
        {page >= 7 && (
          <Professional
            data={data}
            name={name}
            city={city}
            headline={headline}
            pins={pins}
            today={today}
            cv={page === 8}
            go={go}
          />
        )}
        {page === 0 && (
          <>
            <div className="sd-overview">
              <div>
                <h3>
                  {['', 'Build your academic profile', 'Add a language result', 'Review your matches'][next]}
                </h3>
                <p>
                  {next === 1
                    ? 'Enter your qualifications once to compare courses and scholarships.'
                    : next === 2
                      ? 'Use your score report to check each required band.'
                      : 'See which requirements you meet and what to prepare next.'}
                </p>
                <div className="wc-launch">
                  <button className="sd-primary" onClick={() => go(next)}>
                    {next === 1 ? 'Add education' : next === 2 ? 'Add scores' : 'Check eligibility'}
                    <ArrowRight size={17} />
                  </button>
                  <button className="wc-link" onClick={() => go(7)}>
                    Professional profile &amp; CV
                  </button>
                </div>
              </div>
              <div className="sd-links">
                {[
                  'Where can I go?',
                  'What am I missing?',
                  'What if I improve?',
                  'What should I do next?',
                ].map((q, i) => (
                  <button
                    key={q}
                    onClick={() => {
                      go([3, 3, 4, 5][i]);
                      if (i === 1) setGaps(true);
                    }}
                  >
                    {q}
                    <ArrowRight size={16} />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
        {page === 1 && (
          <>
            <h3>Study goals</h3>
            <p>
              All fields are optional. Pin countries in My destinations below. Only enter information you’re
              comfortable keeping on this device.
            </p>
            <FieldsGrid fields={basics} item={p} update={(personal) => store({ ...data, personal })} />
            <h3>Education history</h3>
            <p>
              Use the original higher-is-better grading scale. We don’t convert qualifications or grades
              across systems.
            </p>
            {collection('education', 'Qualification', academic)}
            <div className="sd-actions">
              <button className="sd-primary" onClick={() => go(2)}>
                Continue to scores <ArrowRight size={16} />
              </button>
              <button onClick={() => go(3)}>Skip to eligibility</button>
            </div>
          </>
        )}
        {page === 2 && (
          <>
            <h3>Language results</h3>
            <p>
              Use one record for each sitting. Each skill is checked separately. Switching test type clears
              that record’s scores.
            </p>
            <FieldsGrid
              item={p}
              update={(personal) => store({ ...data, personal })}
              fields={[
                ['self', 'Self-assessed proficiency (excluded from checks)', 'text', 'e.g. English B2'],
              ]}
            />
            {collection('tests', 'Test result', test)}
            <div className="sd-actions">
              <button className="sd-primary" onClick={() => go(3)}>
                Check eligibility <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
        {page === 3 && (
          <>
            <div className="sd-title">
              <h3>{gaps ? 'What am I missing?' : 'Where can I go?'}</h3>
              <button className="sd-primary" onClick={() => go(6)}>
                <Plus size={16} />
                My programs
              </button>
            </div>
            {showResults}
            <div className="sd-actions">
              <button onClick={() => go(4)}>Try a different score →</button>
              <button onClick={() => go(5)}>My next steps →</button>
            </div>
          </>
        )}
        {page === 6 && (
          <>
            <h3>My programs & scholarships</h3>
            <p>
              Copy minimum requirements from an official program page. Leave unlisted criteria blank. Use the
              same test version, grading scale and currency as your profile. Include only costs for one year.
            </p>
            {collection('targets', 'Program', program)}
            <div className="sd-actions">
              <button className="sd-primary" onClick={() => go(3)}>
                Compare programs <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
        {page === 4 && (
          <>
            <h3>What if I improve?</h3>
            <p>
              Try changes without saving them. Blank fields use your current values. Enter overall scores
              separately from individual bands. Without a selected test, new scores simulate IELTS Academic
              taken today.
            </p>
            <div className="sd-fields">
              {[data.education, data.tests].map((list, i) => (
                <label key={i}>
                  {i ? 'Test sitting' : 'Qualification'}
                  <select
                    value={i ? exam : degree}
                    onChange={(e) => {
                      (i ? setExam : setDegree)(Number(e.target.value));
                      setPatch({});
                    }}
                  >
                    {list.map((d, j) => (
                      <option value={j} key={j}>
                        {j + 1} · {d.exam || d.level || 'No record'} {d.date || d.school}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <FieldsGrid
              fields={[
                ...(data.education[degree]?.level
                  ? ([
                      ['grade', 'New grade / ' + (data.education[degree].scale || '?'), 'number'],
                      ['status', 'Future status', ['Completed', 'In progress']],
                    ] as Field[])
                  : []),
                ...scores,
                ...(p.currency ? ([['budget', 'Annual budget · ' + p.currency, 'number']] as Field[]) : []),
              ]}
              item={{ ...patch, exam: data.tests[exam]?.exam || 'IELTS Academic' }}
              update={setPatch}
            />
            <div className="sd-actions">
              <button onClick={reset}>Reset changes</button>
              <button onClick={() => go(1)}>Edit education</button>
              <button onClick={() => go(2)}>Edit test scores</button>
            </div>
            {showResults}
          </>
        )}
        {page === 5 && (
          <>
            <h3>What should I do next?</h3>
            <p>
              {next !== 3
                ? 'Start with your ' + (next === 1 ? 'education history.' : 'test results.')
                : targets.length
                  ? 'Review the next action for each target below.'
                  : 'Add your first program.'}
            </p>
            <div className="sd-actions">
              <button className="sd-primary" onClick={() => go(next)}>
                {steps[next]}
                <ArrowRight size={16} />
              </button>
              <button onClick={() => go(6)}>Manage programs</button>
            </div>
            {targets.map((t, i) => (
              <div className="sd-task" key={i}>
                <strong>{t.name}</strong>
                <p>
                  {t.deadline && 'Deadline ' + t.deadline + ' · '}
                  {summarize(evaluate(data, t, today)).next}
                </p>
              </div>
            ))}
            <h4>
              Document checklist · {documents.filter((d) => data.tasks[d] === 'Ready').length} /{' '}
              {documents.length} ready
            </h4>
            <p>Track availability only. Do not enter ID numbers or upload personal documents.</p>
            <FieldsGrid
              item={data.tasks}
              update={(tasks) => store({ ...data, tasks })}
              fields={documents.map((d) => [d, d, ['Not started', 'In progress', 'Ready']])}
            />
            <h4>Personal milestones</h4>
            <div className="sd-checks">
              {[
                'Shortlist courses',
                'Check funding',
                'Contact admissions',
                'Submit application',
                'Follow up',
              ].map((task) => (
                <label key={task}>
                  <input
                    type="checkbox"
                    checked={data.tasks[task] === 'done'}
                    onChange={(e) =>
                      store({ ...data, tasks: { ...data.tasks, [task]: e.target.checked ? 'done' : '' } })
                    }
                  />
                  {task}
                </label>
              ))}
            </div>
            <div className="sd-actions">
              <button
                onClick={() => {
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(
                    new Blob([JSON.stringify({ name, pins, ...data }, null, 2)], {
                      type: 'application/json',
                    }),
                  );
                  a.download = 'worldlane-study.json';
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
                }}
              >
                Export study data
              </button>
              {confirm === 'clear' ? (
                <>
                  <button
                    onClick={() => {
                      store(emptyStudent(), true);
                      go(0);
                    }}
                  >
                    Confirm deletion
                  </button>
                  <button onClick={() => setConfirm('')}>Cancel</button>
                </>
              ) : (
                <button onClick={() => setConfirm('clear')}>Delete study data</button>
              )}
            </div>
            <p>Deleting study data keeps your reader profile, pinned countries and reading list.</p>
          </>
        )}
        {page > 0 && page < 7 && (
          <p className="sd-privacy">
            {page === 4
              ? 'Simulation only · Changes disappear when you leave this tool.'
              : temp
                ? 'Temporary session'
                : 'Auto-saved in this browser only · Anyone using this browser can access these details.'}
          </p>
        )}
      </div>
    </section>
  );
}
