'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { ArrowDown, Check, ChevronDown } from 'lucide-react';
import type { JourneyStep } from '@/src/editorial/journey';
import { localDate } from '@/src/app/profile/eligibility';
import { phaseTasks, type Context } from '@/src/editorial/phaseTasks';
import './article-stepper.css';

function subscribe(refresh: () => void) {
  const events = ['storage', 'worldlane-steps', 'wl-study', 'wl-career', 'wl-work', 'pageshow'];
  events.forEach((name) => window.addEventListener(name, refresh));
  return () => events.forEach((name) => window.removeEventListener(name, refresh));
}
function read(key: string) {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}
function parse(s: string) {
  try {
    const value = JSON.parse(s);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
function useRecord(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => read(key),
    () => '',
  );
}

export function ArticleStepper({
  steps,
  slug,
  context,
}: {
  steps: JourneyStep[];
  slug: string;
  context: Context;
}) {
  const key = 'worldlane.steps.v2.' + slug;
  const saved = useRecord(key);
  const old = parse(useRecord('worldlane.steps.v1.' + slug));
  const raw = [
    useRecord('worldlane.student.v1'),
    useRecord('worldlane.professional.v1'),
    useRecord('worldlane.work.v1'),
  ];
  const [today, setToday] = useState('');
  useEffect(() => {
    setToday(localDate());
    const timer = setInterval(() => setToday(localDate()), 60000);
    return () => clearInterval(timer);
  }, []);
  const { phases, checks, profile, target } = phaseTasks(context, steps, raw, today);
  const ready = profile.filter((t) => t.auto).length;
  const [temporary, setTemporary] = useState<string[] | null>(null);
  const manual = new Set<string>(
    temporary ??
      (saved
        ? parse(saved)
        : phases.flatMap((tasks, i) => (old.includes(i) ? tasks.map((_, j) => i + '.' + j) : []))),
  );
  const [expanded, setExpanded] = useState<number[] | null>(null);
  const complete = (i: number, j: number) => phases[i][j].auto || manual.has(i + '.' + j);
  const counts = phases.map((tasks, i) => tasks.filter((_, j) => complete(i, j)).length);
  const next = phases.findIndex((tasks, i) => tasks.length > counts[i]);
  const visible = expanded ?? [Math.max(0, next)];
  const all = visible.length === steps.length;
  const total = phases.flat().length;
  const done = counts.reduce((a, b) => a + b, 0);
  function toggle(i: number, j: number) {
    const id = i + '.' + j;
    if (manual.has(id)) manual.delete(id);
    else manual.add(id);
    const value = Array.from(manual);
    setExpanded(visible);
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setTemporary(null);
      window.dispatchEvent(new Event('worldlane-steps'));
    } catch {
      setTemporary(value);
    }
  }
  return (
    <nav className="journey" id="journey" aria-label="Article steps">
      <div className="journey-top">
        <strong>Your next steps</strong>
        <span role="status">
          {done} of {total} tasks done
        </span>
        <button type="button" onClick={() => setExpanded(all ? [] : steps.map((_, i) => i))}>
          {all ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
      <div className="journey-meter">
        <span style={{ width: (100 * done) / total + '%' }} />
      </div>
      <div className="journey-summary">
        <a href={'/profile/?mode=' + (context.work ? 'work' : 'study')}>
          Update {context.work ? 'work' : 'study'} profile ↗
        </a>
        {next >= 0 && (
          <button
            type="button"
            onClick={() => {
              setExpanded([next]);
              document.getElementById('toggle-' + next)?.focus();
            }}
          >
            Continue · {steps[next].label} ↓
          </button>
        )}
      </div>
      <details className="journey-profile">
        <summary>
          {ready === profile.length && <Check aria-label="Complete" size={16} />} Profile preparation ·{' '}
          {ready}/{profile.length}
        </summary>
        {profile.map((t) => (
          <div key={t.label} data-match={t.auto}>
            {t.auto ? '✓ ' : '○ '}
            {t.label}
          </div>
        ))}
        {context.source && !target && (
          <small>
            To compare saved criteria, use this title and country with the{' '}
            <a className="underline" href={context.source}>
              official link
            </a>{' '}
            in your profile.
          </small>
        )}
      </details>
      {checks.length > 0 && (
        <div className="journey-checks">
          <strong>
            {checks.every((c) => c.state === 'Met') ? '✓ All saved checks met' : 'Your saved criteria'}
          </strong>
          {checks.map((c, k) => (
            <div key={k} data-match={c.state === 'Met'}>
              <b>
                {c.state === 'Met' ? '✓ Matched' : c.state === 'Gap' ? 'Gap' : 'To check'} · {c.label}
              </b>
              {c.state !== 'Met' && <span> — {c.next}</span>}
            </div>
          ))}
        </div>
      )}
      <small>Ticks show recorded preparation. The issuing organisation decides eligibility.</small>
      <ol>
        {steps.map((s, i) => {
          const open = visible.includes(i),
            checked = counts[i] === phases[i].length;
          return (
            <li key={i} data-done={checked} data-current={i === next}>
              <button
                className="journey-toggle"
                type="button"
                id={'toggle-' + i}
                aria-expanded={open}
                aria-controls={'panel-' + i}
                onClick={() => setExpanded(open ? visible.filter((v) => v !== i) : [...visible, i])}
              >
                <span className="journey-number">
                  {checked ? <Check size={17} aria-label="Done" /> : String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  {s.label}
                  <small>
                    {counts[i]} / {phases[i].length} tasks
                  </small>
                </span>
                <ChevronDown aria-hidden size={16} />
              </button>
              <div
                id={'panel-' + i}
                className="journey-panel"
                data-label={s.label}
                aria-labelledby={'toggle-' + i}
                hidden={!open}
              >
                <p>{s.tip}</p>
                {phases[i].map((t, j) => (
                  <label className="journey-task" key={j}>
                    {t.auto ? (
                      <Check size={18} aria-label="Complete from profile" />
                    ) : (
                      <input type="checkbox" checked={complete(i, j)} onChange={() => toggle(i, j)} />
                    )}
                    <span>
                      {t.label}
                      {t.auto && <small> ✓ Profile</small>}
                    </span>
                  </label>
                ))}
                <div>
                  <a href={'#step-' + i}>
                    Read step {i + 1} <ArrowDown aria-hidden size={14} />
                  </a>
                  {i < steps.length - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setExpanded(all ? visible : [i + 1]);
                        document.getElementById('toggle-' + (i + 1))?.focus();
                      }}
                    >
                      Next phase →
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      {temporary && <small>Progress is available for this visit only.</small>}
    </nav>
  );
}
