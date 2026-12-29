'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowLeft, Pencil, Plus, Printer, X } from 'lucide-react';
import type { Fields, Student } from './eligibility';
import { countries } from '@/src/utils/countryNavigation';
import { duration, issue, parseCareer, validity, type Group } from './career';
import './professional.css';

const key = 'worldlane.professional.v1';
function subscribe(fn: () => void) {
  window.addEventListener('storage', fn);
  window.addEventListener('wl-career', fn);
  return () => {
    window.removeEventListener('storage', fn);
    window.removeEventListener('wl-career', fn);
  };
}
function snapshot() {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}
const labels = {
  summary: 'Summary and objectives',
  jobs: 'Work experience',
  skills: 'Skills',
  certificates: 'Licenses and certifications',
};
const actions = {
  summary: 'summary',
  jobs: 'work experience',
  skills: 'skill',
  certificates: 'certification',
};
type Field = [string, string, (string | string[])?];
const schema: Record<Group, Field[]> = {
  summary: [
    ['about', 'Professional summary', 'textarea'],
    [
      'goal',
      'Additional objective',
      ['Work abroad', 'Professional training', 'Career development', 'Scholarship opportunities'],
    ],
    ['occupation', 'Target occupation', 'profession'],
    ['departure', 'Preferred departure', 'month'],
    ['sponsor', 'Employer sponsorship', ['Required', 'Preferred', 'Not needed', 'Unsure']],
  ],
  jobs: [
    ['title', 'Job title', 'profession'],
    ['employer', 'Employer'],
    ['country', 'Country', 'place'],
    ['city', 'City'],
    [
      'type',
      'Employment type',
      ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Volunteer', 'Other'],
    ],
    ['start', 'Start month', 'month'],
    ['current', 'I currently work here', 'check'],
    ['end', 'End month', 'month'],
    ['duties', 'Responsibilities', 'textarea'],
    ['skills', 'Relevant skills'],
  ],
  skills: [
    ['title', 'Skill'],
    ['group', 'Category', ['Technical', 'Professional', 'Industry', 'Digital', 'Trade', 'Other']],
    ['level', 'Proficiency', ['Beginner', 'Intermediate', 'Advanced', 'Expert']],
  ],
  certificates: [
    ['title', 'Certificate or license'],
    ['issuer', 'Issuing organization'],
    ['country', 'Issuing country', 'place'],
    ['issue', 'Issue date', 'date'],
    ['expiry', 'Expiration date', 'date'],
    ['proof', 'Supporting document', ['Ready', 'Requested', 'Unavailable']],
  ],
};
const workFields: Record<Group, Field[]> = {
  summary: [],
  jobs: [
    ['industry', 'Industry'],
    ['proof', 'Experience certificate', ['Available', 'Pending', 'Unavailable']],
    ['relevant', 'Relevant to occupation', 'profession'],
  ],
  skills: [
    ['months', 'Experience in months', 'number'],
    ['proof', 'Certification', ['Available', 'Pending', 'Unavailable']],
  ],
  certificates: [['level', 'Certificate level']],
};
function describe(...items: (string | undefined)[]) {
  return items.filter(Boolean).join(' · ');
}
function LongText({ text, full }: { text: string; full: boolean }) {
  const [more, setMore] = useState(false);
  return (
    <p>
      {full || more || text.length <= 160 ? text : text.slice(0, 160) + '…'}{' '}
      {!full && text.length > 160 && (
        <button aria-expanded={more} onClick={() => setMore(!more)}>
          {more ? 'Show less' : 'Show more'}
        </button>
      )}
    </p>
  );
}
type Props = {
  work?: 'jobs' | 'skills' | 'full';
  data: Student;
  name: string;
  headline: string;
  pins: string[];
  city: string;
  today: string;
  cv: boolean;
  go: (n: number) => void;
};
export default function Professional({ work, data, name, headline, city, pins, today, cv, go }: Props) {
  const compact = work === 'jobs' || work === 'skills';
  const raw = useSyncExternalStore(subscribe, snapshot, () => '');
  const career = parseCareer(raw);
  const dialog = useRef<HTMLDialogElement>(null);
  const [group, setGroup] = useState<Group>('summary');
  const [index, setIndex] = useState(-1);
  const [draft, setDraft] = useState<Fields>({});
  const [base, setBase] = useState('');
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState('');
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(false);
  const [status, setStatus] = useState('');
  const p = data.personal;
  function edit(g: Group, i = -1) {
    setGroup(g);
    setIndex(i);
    setDraft(g === 'summary' ? career.summary : career[g][i] || {});
    setBase(raw);
    setError('');
    setConfirm('');
    setStatus('');
    dialog.current?.showModal();
  }
  const initial = group === 'summary' ? career.summary : career[group][index] || {};
  const dirty = JSON.stringify(initial) !== JSON.stringify(draft);
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      if (dialog.current?.open && dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  function close() {
    if (dirty && confirm !== 'discard') {
      setConfirm('discard');
      return;
    }
    dialog.current?.close();
  }
  function save(remove = false) {
    if (snapshot() !== base) {
      setError('This profile changed in another tab. Reopen the editor to see its latest version.');
      return;
    }
    const problem = issue(group, draft, today);
    if (!remove && problem) {
      setError(problem);
      return;
    }
    const next = { ...career };
    if (group === 'summary') next.summary = remove ? {} : draft;
    else {
      const items = career[group].slice();
      if (remove) items.splice(index, 1);
      else items[index < 0 ? items.length : index] = draft;
      next[group] = items;
    }
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event('wl-career'));
      setStatus(remove ? 'Entry removed.' : 'Changes saved.');
      dialog.current?.close();
      setQuery('');
    } catch {
      setError('Could not save in this browser. Your edits are still here.');
    }
  }
  const summary = career.summary;
  const education = data.education.filter((d) => Object.values(d).some(Boolean));
  const tests = data.tests.filter((d) => Object.values(d).some(Boolean));
  const skills = career.skills
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => cv || Object.values(d).join(' ').toLowerCase().includes(query.toLowerCase()));
  const visible = cv || all || query ? skills : skills.slice(0, 8);
  const jobs = career.jobs
    .map((d, i) => ({ d, i }))
    .sort(
      (a, b) =>
        Number(!!b.d.current) - Number(!!a.d.current) ||
        (b.d.end || b.d.start || '').localeCompare(a.d.end || a.d.start || '') ||
        (b.d.start || '').localeCompare(a.d.start || ''),
    );
  function heading(g: Group) {
    return (
      <div className="sd-title">
        <h4>{labels[g]}</h4>
        {!cv && (
          <button onClick={() => edit(g)}>
            {g === 'summary' ? <Pencil size={15} /> : <Plus size={16} />}
            {g === 'summary' ? 'Edit' : 'Add'} {actions[g]}
          </button>
        )}
      </div>
    );
  }
  function button(g: Group, i: number, d: Fields) {
    return (
      !cv && (
        <button aria-label={'Edit ' + d.title} onClick={() => edit(g, i)}>
          <Pencil size={15} />
          Edit
        </button>
      )
    );
  }
  return (
    <div className={cv ? 'wp-career wc-print' : 'wp-career'}>
      {!compact && (
        <>
          <div className="sd-title">
            <button onClick={() => go(cv ? 7 : 0)}>
              <ArrowLeft size={15} />
              {cv ? 'Professional profile' : 'Overview'}
            </button>
            {cv ? (
              <button onClick={() => window.print()}>
                <Printer size={16} />
                Print / Save PDF
              </button>
            ) : (
              <button onClick={() => go(8)}>
                Preview CV <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
          {cv ? (
            <p>Only the content below goes into the print view. Review it before saving or sharing.</p>
          ) : (
            <p>
              Saved in this browser only. Use information suitable for a CV. Anyone with access to this
              browser can read it.
            </p>
          )}
        </>
      )}
      <div role="status">{status}</div>
      <div className="wp-resume">
        {!compact && (
          <>
            <h3>{name}</h3>
            <p>{describe(headline, city)}</p>
            {!cv && (
              <>
                {heading('summary')}
                <p>{describe(p.nationality, p.residence, p.language)}</p>
              </>
            )}
            {summary.about && <p>{summary.about}</p>}
            {!cv && (
              <>
                {!work && (
                  <p>{describe(p.objective, p.degree, p.subject, p.intake, p.university, p.funding)}</p>
                )}
                <p>
                  {describe(
                    summary.goal,
                    summary.occupation,
                    summary.departure,
                    summary.sponsor && 'Sponsorship · ' + summary.sponsor,
                  )}
                </p>
                {pins.length > 0 && <p>Destinations · {pins.join(', ')}</p>}
              </>
            )}
            {(!cv || education.length > 0) && (
              <>
                <div className="sd-title">
                  <h4>Education</h4>
                  {!cv && (
                    <button onClick={() => go(1)}>
                      {education.length
                        ? work
                          ? 'Edit education'
                          : 'Edit student details'
                        : 'Add education'}
                    </button>
                  )}
                </div>
                {education.map((d, i) => (
                  <article key={i}>
                    <strong>{describe(d.level, d.subject)}</strong>
                    <p>
                      {describe(
                        d.school,
                        d.country,
                        [d.startYear, d.year].filter(Boolean).join(' – '),
                        d.status,
                      )}
                    </p>
                    <p>
                      {describe(d.grade && [d.grade, d.scale].filter(Boolean).join(' / '), d.medium, d.board)}
                    </p>
                  </article>
                ))}
              </>
            )}
          </>
        )}
        {work !== 'skills' && (
          <>
            {(!cv || jobs.length > 0) && heading('jobs')}
            {jobs.map(({ d, i }) => (
              <article key={i}>
                <div className="sd-title">
                  <strong>{describe(d.title, d.employer)}</strong>
                  {button('jobs', i, d)}
                </div>
                <p>
                  {describe(
                    d.city,
                    d.country,
                    d.type,
                    work ? d.industry : '',
                    work && !cv && d.proof ? 'Experience certificate · ' + d.proof : '',
                  )}
                </p>
                <p>
                  {describe(
                    [d.start, d.current ? 'Present' : d.end].filter(Boolean).join(' – '),
                    duration(d.start || '', d.current ? today : d.end || ''),
                  )}
                </p>
                {d.duties && <LongText text={d.duties} full={cv} />} {d.skills && <p>{d.skills}</p>}
              </article>
            ))}
          </>
        )}
        {work !== 'jobs' && (
          <>
            {(!cv || career.skills.length > 0) && heading('skills')}
            {!cv && career.skills.length > 0 && (
              <input
                type="search"
                aria-label="Search skills"
                placeholder="Search skills"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            )}
            {!visible.length && query && !cv && <p>No matching skills.</p>}
            {Array.from(new Set(visible.map(({ d }) => d.group || 'Other'))).map((g) => (
              <div key={g} className="wc-skills">
                <strong>{g}</strong>
                {visible
                  .filter(({ d }) => (d.group || 'Other') === g)
                  .map(({ d, i }) =>
                    cv ? (
                      <span key={i}>{describe(d.title, d.level)}</span>
                    ) : (
                      <button key={i} aria-label={'Edit ' + d.title} onClick={() => edit('skills', i)}>
                        {describe(
                          d.title,
                          d.level,
                          work && d.months ? d.months + ' mo' : '',
                          work && d.proof ? 'Certificate · ' + d.proof : '',
                        )}{' '}
                        <Pencil size={12} />
                      </button>
                    ),
                  )}
              </div>
            ))}
            {!cv && !query && skills.length > 8 && (
              <button onClick={() => setAll(!all)}>{all ? 'Show fewer' : 'Show all skills'}</button>
            )}
          </>
        )}
        {!compact && (
          <>
            {(!cv || tests.length > 0 || p.self) && (
              <>
                <div className="sd-title">
                  <h4>Languages</h4>
                  {!cv && (
                    <button onClick={() => go(2)}>
                      {tests.length ? 'Edit test scores' : 'Add test scores'}
                    </button>
                  )}
                </div>
                {p.self && <p>Self-assessed · {p.self}</p>}
                {tests.map((d, i) => (
                  <article key={i}>
                    <strong>
                      {describe(d.exam, d.language, d.level, d.overall && 'Overall ' + d.overall)}
                    </strong>
                    <p>
                      {describe(
                        ...['Listening', 'Reading', 'Writing', 'Speaking'].map(
                          (k) => d[k.toLowerCase()] && k + ' ' + d[k.toLowerCase()],
                        ),
                      )}
                    </p>
                    <p>
                      {describe(
                        d.date,
                        validity(d.expiry, today),
                        cv ? '' : d.proof && 'Report · ' + d.proof,
                      )}
                    </p>
                  </article>
                ))}
              </>
            )}
          </>
        )}
        {work !== 'jobs' && (
          <>
            {(!cv || career.certificates.length > 0) && heading('certificates')}
            {career.certificates.map((d, i) => (
              <article key={i}>
                <div className="sd-title">
                  <strong>{d.title}</strong>
                  {button('certificates', i, d)}
                </div>
                <p>
                  {describe(d.issuer, d.country, d.issue, validity(d.expiry, today), work ? d.level : '')}
                </p>
                {!cv && <p>{describe('Self-reported', d.proof && 'Document · ' + d.proof)}</p>}
              </article>
            ))}
          </>
        )}
      </div>
      <dialog
        ref={dialog}
        className="wp-dialog"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        aria-labelledby="wc-heading"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <h2 id="wc-heading">
            {labels[group]}
            <button type="button" aria-label="Close editor" onClick={close}>
              <X size={20} />
            </button>
          </h2>
          <div className="sd-fields">
            {[...schema[group], ...(work ? workFields[group] : [])].map(([k, label, type]) => {
              if (k === 'end' && draft.current) return null;
              const value = draft[k] || '';
              const change = (v: string) => {
                setDraft({ ...draft, [k]: v });
                setError('');
                setConfirm('');
              };
              if (type === 'check')
                return (
                  <label key={k} className="wc-current">
                    <input
                      type="checkbox"
                      checked={!!value}
                      onChange={(e) => change(e.target.checked ? 'yes' : '')}
                    />
                    {label}
                  </label>
                );
              const list = type === 'profession' || type === 'place' ? 'wc-' + type : undefined;
              return (
                <label key={k}>
                  {label}
                  {Array.isArray(type) ? (
                    <select aria-label={label} value={value} onChange={(e) => change(e.target.value)}>
                      <option value="">Select…</option>
                      {[
                        ...type,
                        ...(work && k === 'type' ? ['Seasonal', 'Temporary', 'Apprenticeship'] : []),
                        ...(k === 'group' && value && !type.includes(value) ? [value] : []),
                      ].map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : type === 'textarea' ? (
                    <textarea
                      rows={4}
                      maxLength={1800}
                      value={value}
                      onChange={(e) => change(e.target.value)}
                    />
                  ) : (
                    <input
                      type={list ? 'text' : type || 'text'}
                      min={type === 'number' ? 0 : undefined}
                      list={list}
                      value={value}
                      maxLength={140}
                      onChange={(e) => change(e.target.value)}
                    />
                  )}
                </label>
              );
            })}
          </div>
          <datalist id="wc-place">
            {[
              ...new Set([
                ...countries.map((c) => c.label),
                'Bangladesh',
                'India',
                'Nepal',
                'Pakistan',
                'Sri Lanka',
                p.residence,
                ...career.jobs.map((j) => j.country),
              ]),
            ]
              .filter(Boolean)
              .map((v) => (
                <option key={v} value={v} />
              ))}
          </datalist>
          <datalist id="wc-profession">
            {[
              ...new Set([
                'Teacher',
                'Registered nurse',
                'Software engineer',
                'Industrial electrician',
                'Research assistant',
                'Accountant',
                ...career.jobs.map((j) => j.title),
              ]),
            ]
              .filter(Boolean)
              .map((v) => (
                <option key={v} value={v} />
              ))}
          </datalist>
          {error && <p role="alert">{error}</p>}
          {confirm ? (
            <div className="wp-actions">
              <button type="button" onClick={() => setConfirm('')}>
                Keep editing
              </button>
              <button
                type="button"
                onClick={() => (confirm === 'discard' ? dialog.current?.close() : save(true))}
              >
                {confirm === 'discard' ? 'Discard changes' : 'Confirm removal'}
              </button>
            </div>
          ) : (
            <div className="wp-actions">
              {index >= 0 && (
                <button type="button" className="sd-remove" onClick={() => setConfirm('remove')}>
                  Remove
                </button>
              )}
              <button type="button" onClick={close}>
                Cancel
              </button>
              <button className="wp-edit">Save changes</button>
            </div>
          )}
        </form>
      </dialog>
    </div>
  );
}
