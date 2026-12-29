'use client';
import { useState, type ReactNode, type RefObject } from 'react';
import {
  ArrowRight,
  Compass,
  BriefcaseBusiness,
  Award,
  FileCheck2,
  SlidersHorizontal,
  ClipboardList,
} from 'lucide-react';
import { countries } from '@/src/utils/countryNavigation';
import { currencies, linkTo, levels, type Fields, type Student } from './eligibility';
import { FieldsGrid, type Field } from './FieldsGrid';
import { experience, trade, trades, skills, matchJob, filters, cefr } from './employment';
import type { WorkModel } from './workModel';
import Professional from './Professional';
import resources from '@/src/editorial/destinations.json';
import './work.css';
const tabs = ['Overview', 'Work details', 'Skills & certificates', 'Eligibility', 'What if?', 'My plan'];
const icons = [Compass, BriefcaseBusiness, Award, FileCheck2, SlidersHorizontal, ClipboardList];
const locations = countries.map((c) => c.label);
const yes = ['Yes', 'No', 'Unsure'];
const types = ['Full-time', 'Part-time', 'Contract', 'Seasonal', 'Temporary', 'Apprenticeship', 'Any'];
const goalFields: Field[] = [
  [
    'goal',
    'My goal',
    [
      'Find an overseas job',
      'Find a sponsored job',
      'Change my working country',
      'Find seasonal employment',
      'Find skilled employment',
      'Apply for government recruitment',
      'Improve my professional qualifications',
      'Explore all work opportunities',
    ],
  ],
  ['industry', 'Preferred industry'],
  ['country', 'Preferred destination', locations],
  ['salary', 'Expected monthly salary', 'number'],
  ['salaryCurrency', 'Salary currency', currencies],
  ['type', 'Employment type', types],
  [
    'join',
    'Available to join',
    ['Immediately', 'Within 1 month', 'Within 3 months', 'Within 6 months', 'Within 1 year', 'Flexible'],
  ],
  ['budget', 'Migration budget', 'number'],
  ['currency', 'Budget currency', currencies],
  ['sponsor', 'Visa sponsorship', ['Required', 'Preferred', 'Not needed', 'Unsure']],
  ['housing', 'Accommodation preference'],
  ['contract', 'Contract preference'],
];
const current: Field[] = [
  [
    'status',
    'Employment status',
    [
      'Currently employed',
      'Self-employed',
      'Unemployed',
      'Freelancer',
      'Business owner',
      'Fresh graduate',
      'Student',
      'Currently in training',
      'No previous experience',
    ],
  ],
  ['sector', 'Industry'],
  ['working', 'Current working country'],
  ['designation', 'Job designation'],
  ['seniority', 'Experience level', ['Entry level', 'Junior', 'Mid-level', 'Senior', 'Lead', 'Manager']],
  ['employer', 'Current employer'],
  ['notice', 'Notice period'],
  ['permitStatus', 'Current work permit status'],
];
const abroad: Field[] = [
  ['home', 'Home country'],
  ['passport', 'Passport available', yes],
  ['passportExpiry', 'Passport expiry', 'date'],
  ['visa', 'Current visa type'],
  ['visaExpiry', 'Visa expiry', 'date'],
  ['permit', 'Work permit available', yes],
  ['international', 'International experience', yes],
  ['previous', 'Previous working countries'],
  ['recognition', 'Qualification recognition', ['Recognized', 'In progress', 'Not recognized']],
];
const requirements: Field[] = [
  ['name', 'Job title'],
  ['employer', 'Employer'],
  ['country', 'Destination', locations],
  ['source', 'Employer notice', 'url', 'https://…'],
  ['application', 'Application link', 'url'],
  ['closes', 'Closing date', 'date'],
  ['occupation', 'Occupation', 'occupation'],
  ['type', 'Employment type', types],
  ['level', 'Required qualification', levels],
  ['years', 'Minimum experience in years', 'number'],
  ['basis', 'Experience basis', ['Total', 'Relevant']],
  ['skills', 'Required skills', 'text', 'Separate with commas'],
  ['certificate', 'Required certificate'],
  ['license', 'Professional license'],
  ['recognition', 'Recognition', ['Required']],
  ['german', 'German level', cefr],
  ['exam', 'IELTS type', ['IELTS General Training', 'IELTS Academic']],
  ['ielts', 'IELTS overall', 'score'],
  ['band', 'Minimum in each band', 'score'],
  ['sponsor', 'Employer sponsored', yes],
  ['cost', 'Estimated preparation cost', 'number'],
  ['currency', 'Currency', currencies],
  ['time', 'Estimated preparation time'],
  ['training', 'Required training'],
];
const changes: Field[] = [
  ['extra', 'Additional experience (months)', 'number'],
  ['occupation', 'Target occupation', 'occupation'],
  ['skill', 'New skill'],
  ['license', 'New professional license'],
  ['certificate', 'New certificate'],
  ['german', 'German level', cefr],
  ['ielts', 'IELTS overall', 'score'],
  ['band', 'Lowest IELTS band', 'score'],
  ['budget', 'New migration budget', 'number'],
];
const milestones = [
  'Complete professional profile',
  'Prepare passport',
  'Collect experience certificates',
  'Prepare academic documents',
  'Complete professional certification',
  'Complete language requirements',
  'Prepare international CV',
  'Find matching employers',
  'Submit job application',
  'Attend interview',
  'Receive employment offer',
  'Verify employer and contract',
  'Complete work permit procedures',
  'Complete medical requirements',
  'Complete visa procedures',
  'Prepare for departure',
];
const format = (m: number) =>
  [m >= 12 ? Math.floor(m / 12) + ' yr' : '', m % 12 ? (m % 12) + ' mo' : ''].filter(Boolean).join(' ') ||
  '0 mo';
type Props = {
  work: WorkModel;
  data: Student;
  store: (s: Student) => void;
  name: string;
  city: string;
  headline: string;
  pins: string[];
  page: number;
  go: (i: number) => void;
  root: RefObject<HTMLElement | null>;
  today: string;
  temporary: boolean;
  education: ReactNode;
  tests: ReactNode;
};
export default function WorkDesk({
  work,
  data,
  store,
  name,
  city,
  headline,
  pins,
  page,
  go,
  root,
  today,
  temporary,
  education,
  tests,
}: Props) {
  const { career, updateCareer, results, save } = work;
  const { info, targets, plans } = work.data;
  const [sim, simulate] = useState<Fields>({});
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [country, setCountry] = useState('');
  const [expand, setExpand] = useState(false);
  const [confirm, setConfirm] = useState('');
  const planId = info.planId;
  function setPlan(id: string) {
    patch({ ...info, planId: id });
  }
  const p = data.personal;
  const job = career.jobs.find((j) => j.current);
  const role = career.summary.occupation || '';
  const profession = info.profession ?? job?.title ?? '';
  const exp = experience(career.jobs, today, role, info.home);
  const years = info.years ?? (exp.total ? String(+(exp.total / 12).toFixed(2)) : '');
  const core = [p.nationality, p.residence, profession, years, role];
  const done = core.every((v) => v?.trim()) && Number(years) >= 0;
  const total = [
    ...core.slice(0, 3),
    years && Number(years) >= 0 ? 'yes' : '',
    role,
    info.goal,
    info.country || pins[0],
    info.join,
    career.skills[0]?.title,
    career.jobs[0]?.title || info.status,
  ].filter((v) => v?.trim()).length;
  const progress = total * 10;
  const careerProps = { data, name, city, headline, pins, today, cv: page === 8, go };
  function navigate(i: number) {
    simulate({});
    setConfirm('');
    setExpand(false);
    setCountry('');
    setFilter('');
    go(i);
  }
  function patch(next: Fields) {
    save({ ...work.data, info: next });
  }
  function update(values: Fields) {
    const next = { ...info },
      personal = { ...p },
      summary = { ...career.summary };
    for (const [k, v] of Object.entries(values)) {
      if (k === 'nationality' || k === 'residence' || k === 'language') personal[k] = v;
      else if (k === 'occupation' || k === 'sponsor') summary[k] = v;
      else next[k] = v;
    }
    if (JSON.stringify(personal) !== JSON.stringify(p)) store({ ...data, personal });
    if (JSON.stringify(summary) !== JSON.stringify(career.summary)) updateCareer({ ...career, summary });
    if (JSON.stringify(next) !== JSON.stringify(info)) patch(next);
  }
  function grid(fields: Field[]) {
    const item: Fields = {
      working: job?.country || '',
      employer: job?.employer || '',
      sector: job?.industry || '',
      ...info,
      profession,
      years,
      nationality: p.nationality,
      residence: p.residence,
      language: p.language,
      occupation: role,
      sponsor: career.summary.sponsor,
    };
    return (
      <FieldsGrid
        fields={fields}
        item={item}
        update={(values) =>
          update(Object.fromEntries(Object.entries(values).filter(([k, v]) => item[k] !== v)))
        }
      />
    );
  }
  const occupation = trade(role) || trade(profession);
  const destination = country || info.country || pins[0];
  function sources(label: string) {
    const c = countries.find((c) => c.label === label);
    if (!c) return null;
    const r = resources[c.label];
    return (
      <p>
        <a href={r.work.url} target="_blank" rel="noreferrer">
          {r.work.name} ↗
        </a>{' '}
        ·{' '}
        <a href={r.authority} target="_blank" rel="noreferrer">
          {label} immigration authority ↗
        </a>
      </p>
    );
  }
  const chosen = results.find((r) => r.job.id === planId);
  const planKey = chosen?.job.id || 'general';
  const plan = plans[planKey] || {};
  const steps = [...milestones];
  if (chosen) {
    const t = chosen.job;
    steps.splice(
      1,
      0,
      'Check the ' + t.country + ' employment route',
      ...(t.training ? ['Complete ' + t.training] : []),
      ...(t.license ? ['Obtain ' + t.license] : []),
      ...(t.certificate ? ['Prepare ' + t.certificate] : []),
      ...(t.sponsor === 'Yes' ? ['Confirm employer sponsorship'] : []),
      ...(t.type ? ['Review ' + t.type.toLowerCase() + ' terms'] : []),
    );
  }
  const visible = results.filter(
    (r) => (!country || r.job.country === country) && (!filter || r.tags.includes(filter)),
  );
  const future = visible.map((r) => matchJob(work.person, r.job, sim));
  function metrics(rows: typeof results) {
    const relevant = rows.filter((r) => r.ready);
    return [
      relevant.length,
      new Set(relevant.map((r) => r.job.country)).size,
      relevant.filter((r) => r.job.sponsor === 'Yes').length,
    ];
  }
  const overview = (
    <div className="sd-overview">
      <div>
        <h3>Build your professional profile</h3>
        <p>Enter your skills and experience once to discover international jobs and work opportunities.</p>
        <div className="wc-launch">
          <button className="sd-primary" onClick={() => navigate(1)}>
            Add work experience <ArrowRight size={17} />
          </button>
          <button className="wc-link" onClick={() => navigate(7)}>
            Professional profile &amp; CV
          </button>
        </div>
      </div>
      <div className="sd-links">
        {['Where can I go?', 'What am I missing?', 'What if I improve?', 'What should I do next?'].map(
          (s, i) => (
            <button
              key={s}
              onClick={() => {
                navigate([3, 3, 4, 5][i]);
                setExpand(i === 1);
              }}
            >
              {s}
              <ArrowRight size={16} />
            </button>
          ),
        )}
      </div>
    </div>
  );
  const planSelect = (
    <label className="sd-filter">
      Employment journey
      <select value={planKey} onChange={(e) => setPlan(e.target.value)}>
        <option value="general">General preparation</option>
        {results.map(({ job: t }) => (
          <option key={t.id} value={t.id}>
            {t.name} · {t.country}
          </option>
        ))}
      </select>
    </label>
  );
  const warnings = [
    ['Passport', info.passportExpiry],
    ['Visa', info.visaExpiry],
    ...career.certificates.map((c) => [c.title, c.expiry]),
  ].filter(([, date]) => date && Date.parse(date) - Date.parse(today) <= 30 * 86400000);
  return (
    <section className="sd work-desk" ref={root} aria-label="Professional profile">
      <div className="sd-top">
        <div>
          <span className="wp-eyebrow">Work abroad</span>
          <h2>Professional profile</h2>
        </div>
        <button
          className="sd-progress"
          onClick={() => navigate(!done ? 1 : !career.skills.length ? 2 : progress < 100 ? 1 : 3)}
          title="Continue work profile"
        >
          <span>{progress}% complete</span>
          <progress value={progress} max="100" aria-label="Professional profile completion" />
        </button>
      </div>
      <nav aria-label="Work tools">
        {tabs.map((s, i) => {
          const Icon = icons[i];
          return (
            <button
              key={s}
              aria-pressed={i === page || (i === 3 && page === 6) || (i === 0 && page >= 7)}
              onClick={() => navigate(i)}
            >
              <Icon size={17} />
              {s}
            </button>
          );
        })}
      </nav>
      <div className="sd-body">
        {(work.error || temporary) && (
          <p role="alert">{work.error || 'Shared details are temporary. Browser storage unavailable.'}</p>
        )}
        <datalist id="wl-occupations">
          {Object.keys(trades).map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
        {page === 0 && overview}
        {page >= 7 && <Professional {...careerProps} work="full" />}
        {page === 1 && (
          <>
            <h3>Work details</h3>
            <p>
              Start with five details. Use 0 if you’re new to work. You can complete the other sections later.
            </p>
            {grid([
              ['nationality', 'Nationality'],
              ['residence', 'Country of residence'],
              ['profession', 'Current profession', 'occupation'],
              ['years', 'Years of experience', 'number'],
              ['occupation', 'Target occupation', 'occupation'],
            ])}
            <details key={'goals' + done} open={done}>
              <summary>Work goals</summary>
              {grid([['language', 'Preferred language'], ...goalFields])}
            </details>
            <details>
              <summary>Current employment</summary>
              {grid(current)}
            </details>
            <Professional {...careerProps} work="jobs" />
            <p>
              Recorded experience · {format(exp.total)} total · {format(exp.relevant)} relevant{' '}
              {exp.international !== null && '· ' + format(exp.international) + ' international'}
            </p>
            <p>
              Overlapping months count once. For relevant experience, match the job title or enter the target
              in “Relevant to occupation”. Set your home country below for international totals.
            </p>
            {[exp.industry, exp.country].map(
              (items, i) =>
                items.length > 0 && (
                  <p key={i}>
                    {i ? 'By country' : 'By industry'} ·{' '}
                    {items.map((a) => a.label + ' ' + format(a.months)).join(' · ')}
                  </p>
                ),
            )}
            <details>
              <summary>Educational qualifications</summary>
              {grid([['highest', 'Highest completed qualification', levels]])}
              {education}
            </details>
            <details>
              <summary>International work &amp; residence</summary>
              <p>Optional. Do not enter passport numbers, ID numbers or document scans.</p>
              {grid(abroad)}
              {destination && (
                <>
                  <p>
                    Check the route for {p.nationality || 'your nationality'} while living in{' '}
                    {p.residence || 'your current country'}. Confirm the conditions directly with the
                    destination authority.
                  </p>
                  {sources(destination)}
                </>
              )}
            </details>
            <div className="sd-actions">
              <button className="sd-primary" onClick={() => navigate(2)}>
                Continue to skills <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
        {page === 2 && (
          <>
            <h3>Skills &amp; certificates</h3>
            {occupation ? (
              <>
                <h4>{occupation} qualifications</h4>
                {grid(trades[occupation].map((s) => [occupation + '-' + s, s]))}
              </>
            ) : (
              <p>
                <button className="wc-link" onClick={() => navigate(1)}>
                  Set your occupation
                </button>{' '}
                to see role-specific qualifications.
              </p>
            )}
            <label className="sd-filter">
              Find skills
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Industry or skill"
              />
            </label>
            <div className="sd-checks">
              {Object.entries(skills)
                .flatMap(([g, items]) =>
                  items
                    .filter(
                      (s) =>
                        !career.skills.some((d) => d.title.toLowerCase() === s.toLowerCase()) &&
                        (g + ' ' + s).toLowerCase().includes(search.toLowerCase()),
                    )
                    .map((s) => (
                      <button
                        className="sd-add"
                        key={s}
                        onClick={() =>
                          updateCareer({ ...career, skills: [...career.skills, { title: s, group: g }] })
                        }
                      >
                        + {s}
                      </button>
                    )),
                )
                .slice(0, 8)}
            </div>
            <Professional {...careerProps} work="skills" />
            <h4>Language proficiency</h4>
            <p>Self-assess your communication skills separately from official test scores.</p>
            {grid([
              ['spoken', 'Language', 'text', 'English, Arabic or another language'],
              ...['Speaking', 'Reading', 'Writing', 'Listening'].map(
                (s) => ['spoken' + s, s, ['Basic', 'Conversational', 'Professional', 'Fluent']] as Field,
              ),
            ])}
            <FieldsGrid
              fields={[['self', 'Self-assessed proficiency', 'text', 'e.g. English B2']]}
              item={p}
              update={(personal) => store({ ...data, personal })}
            />
            {tests}
            <div className="sd-actions">
              <button className="sd-primary" onClick={() => navigate(3)}>
                Check eligibility <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
        {page === 6 && (
          <>
            <h3>My job requirements</h3>
            <p>
              Copy requirements from an employer’s notice. Add a title, destination and HTTPS source to
              compare. Leave unspecified criteria empty. Use the exact skill and certificate names on your
              profile.
            </p>
            {targets.map((t, i) => (
              <fieldset key={t.id} className="sd-record">
                <legend>Job {i + 1}</legend>
                <FieldsGrid
                  fields={[
                    ...requirements,
                    ...(trade(t.occupation)
                      ? ([
                          ['tradeField', 'Occupation requirement', trades[trade(t.occupation)]],
                          ['tradeValue', 'Required value'],
                        ] as Field[])
                      : []),
                  ]}
                  item={t}
                  update={(next) =>
                    save({
                      ...work.data,
                      targets: targets.map((a) =>
                        a === t
                          ? trade(next.occupation) === trade(t.occupation)
                            ? next
                            : { ...next, tradeField: '', tradeValue: '' }
                          : a,
                      ),
                    })
                  }
                />
                {(!t.name?.trim() || !t.country || !linkTo(t.source)) && (
                  <p>Missing title, destination or source.</p>
                )}
                {confirm === t.id ? (
                  <div className="sd-actions">
                    <button
                      onClick={() => {
                        const next = { ...plans };
                        delete next[t.id];
                        save({ ...work.data, targets: targets.filter((a) => a !== t), plans: next });
                        setConfirm('');
                      }}
                    >
                      Delete job and plan
                    </button>
                    <button onClick={() => setConfirm('')}>Cancel</button>
                  </div>
                ) : (
                  <button className="sd-remove" onClick={() => setConfirm(t.id)}>
                    Remove job
                  </button>
                )}
              </fieldset>
            ))}
            <div className="sd-actions">
              <button
                onClick={() =>
                  save({
                    ...work.data,
                    targets: [...targets, { id: crypto.randomUUID(), country: destination || '' }],
                  })
                }
              >
                Add job
              </button>
              <button className="sd-primary" onClick={() => navigate(3)}>
                Compare jobs
              </button>
            </div>
          </>
        )}
        {(page === 3 || page === 4) && (
          <>
            <div className="sd-title">
              <h3>{page === 4 ? 'What if I improve?' : expand ? 'What am I missing?' : 'Where can I go?'}</h3>
              <button className="sd-primary" onClick={() => navigate(6)}>
                My job requirements
              </button>
            </div>
            {page === 4 && (
              <>
                <p>
                  Try new qualifications without changing your profile. Use exact names and your budget
                  currency. Projected scores describe one new test sitting.
                </p>
                <FieldsGrid fields={changes} item={sim} update={simulate} />
                <button className="sd-add" onClick={() => simulate({})}>
                  Reset changes
                </button>
              </>
            )}
            <div className="sd-fields">
              <label>
                Destination
                <select value={country} onChange={(e) => setCountry(e.target.value)}>
                  <option value="">All countries</option>
                  {locations.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </label>
              {page === 3 && (
                <label>
                  Result category
                  <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    {filters.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {page === 4 ? (
              <div aria-live="polite">
                {['Fully matched jobs', 'Countries with matches', 'Sponsored matches'].map((s, i) => (
                  <p key={s}>
                    <strong>{s}</strong> · {metrics(visible)[i]} → {metrics(future)[i]}
                  </p>
                ))}
              </div>
            ) : (
              <p>
                {metrics(visible)[0]} of {visible.length} job checks meet all recorded criteria.
              </p>
            )}
            <p>
              These checks use the requirements recorded here. Personal entries are self-reported. Confirm the
              full notice, sponsorship and visa route with the employer and authority before applying.
            </p>
            {!visible.length && (
              <p>
                {results.length
                  ? 'No jobs match these filters.'
                  : 'No job notices to compare yet. Add requirements from a job notice or choose a destination to explore official sources.'}
              </p>
            )}
            {(page === 4 ? future : visible).map((r, i) => {
              const t = r.job;
              return (
                <details key={t.id} className="sd-target" open={expand}>
                  <summary>
                    <span>
                      <small>
                        {t.country} · {t.employer || 'Employer notice'} ·{' '}
                        {t.listed ? 'Editorial' : 'Personal check'}
                      </small>
                      <strong>{t.name}</strong>
                    </span>
                    <span className="sd-count" data-match={r.ready}>
                      {page === 4 && visible[i].met + ' → '}
                      {r.met} / {r.rows.length} met
                      <small>
                        {r.closed ? 'Closed' : r.percent === null ? 'No criteria' : r.percent + '% alignment'}
                      </small>
                    </span>
                  </summary>
                  <div className="sd-report">
                    {t.requirements && <p>{t.requirements}</p>}
                    {t.closes && <p>Closing date · {t.closes}</p>}
                    <ul>
                      {r.rows.map((row, j) => (
                        <li key={j}>
                          <span data-state={row.state}>{row.state}</span>
                          <div>
                            <strong>{row.label}</strong> · Required {row.need} · You {row.actual}
                            {row.state !== 'Met' && <p>{row.next}</p>}
                          </div>
                        </li>
                      ))}
                    </ul>
                    {t.time && <p>Preparation time · {t.time}</p>}
                    {t.training && <p>Training · {t.training}</p>}
                    <a target="_blank" rel="noreferrer" href={linkTo(t.source)}>
                      Employer notice ↗
                    </a>
                    {linkTo(t.application) && !r.closed && (
                      <>
                        {' '}
                        ·{' '}
                        <a href={linkTo(t.application)} target="_blank" rel="noreferrer">
                          Application source ↗
                        </a>
                      </>
                    )}
                    {sources(t.country)}
                    {page === 3 && !r.closed && (
                      <button
                        className="sd-add"
                        onClick={() => {
                          setPlan(t.id);
                          navigate(5);
                        }}
                      >
                        Start my plan
                      </button>
                    )}
                  </div>
                </details>
              );
            })}
            {destination && sources(destination)}
            <div className="sd-actions">
              <button onClick={() => navigate(page === 4 ? 3 : 4)}>
                {page === 4 ? 'Eligibility' : 'Try a change'}
              </button>
              <button onClick={() => navigate(5)}>My plan</button>
            </div>
          </>
        )}
        {page === 5 && (
          <>
            <h3>What should I do next?</h3>
            {planSelect}
            {warnings.map(([title, date], i) => (
              <p key={i} role="alert">
                {title} · {date < today ? 'Expired' : 'Expires soon'} · {date}
              </p>
            ))}
            {chosen && (
              <>
                {sources(chosen.job.country)}
                {chosen.rows
                  .filter((r) => r.state !== 'Met')
                  .map((r, i) => (
                    <p key={i}>{r.next}</p>
                  ))}
              </>
            )}
            <h4>
              {steps.filter((s) => plan[s]).length} of {steps.length} milestones complete
            </h4>
            {steps.map((s) => (
              <label className="work-step" key={s}>
                <input
                  type="checkbox"
                  checked={!!plan[s]}
                  onChange={(e) =>
                    save({
                      ...work.data,
                      plans: { ...plans, [planKey]: { ...plan, [s]: e.target.checked ? 'done' : '' } },
                    })
                  }
                />
                {s}
              </label>
            ))}
            <div className="sd-actions">
              <button onClick={() => navigate(8)}>Preview CV</button>
              <button onClick={() => navigate(3)}>Find matching jobs</button>
              {confirm === 'clear' ? (
                <>
                  <button
                    onClick={() => {
                      save({ info: {}, targets: [], plans: {} });
                      setConfirm('');
                    }}
                  >
                    Confirm deletion
                  </button>
                  <button onClick={() => setConfirm('')}>Cancel</button>
                </>
              ) : (
                <button onClick={() => setConfirm('clear')}>Delete work-only data</button>
              )}
            </div>
            <p>Shared qualifications, identity and CV records are kept.</p>
          </>
        )}
        {page > 0 && page < 7 && (
          <p className="sd-privacy">
            {page === 4
              ? 'Simulation only · Changes are temporary.'
              : 'Saved in this browser only. Anyone using it can access these details.'}
          </p>
        )}
      </div>
    </section>
  );
}
