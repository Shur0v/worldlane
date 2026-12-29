import { useState, useSyncExternalStore, useEffect } from 'react';
import { readStudent, localDate, linkTo } from './eligibility';
import { parseCareer, type Career } from './career';
import { readWork, matchJob, type Work } from './employment';
import type { Listing } from '@/src/editorial/engine';

const workKey = 'worldlane.work.v1',
  careerKey = 'worldlane.professional.v1';
function listen(f: () => void) {
  const events = ['storage', 'wl-study', 'wl-career', 'wl-work'];
  events.forEach((n) => window.addEventListener(n, f));
  return () => events.forEach((n) => window.removeEventListener(n, f));
}
function useLocal(key: string, enabled: boolean) {
  return useSyncExternalStore(
    listen,
    () => {
      try {
        return enabled ? localStorage.getItem(key) || '' : '';
      } catch {
        return '';
      }
    },
    () => '',
  );
}
export function useWorkModel(active: Listing[], enabled: boolean) {
  const raw = useLocal(workKey, enabled);
  const career = parseCareer(useLocal(careerKey, enabled));
  const study = readStudent(useLocal('worldlane.student.v1', enabled));
  const [temp, setTemp] = useState<Work | null>(null);
  const [error, setError] = useState('');
  const [today, setToday] = useState('');
  useEffect(() => {
    if (!enabled) return;
    function refresh() {
      setToday(localDate());
    }
    refresh();
    const timer = setInterval(refresh, 60000);
    return () => clearInterval(timer);
  }, [enabled]);
  const data = temp || readWork(raw);
  function save(next: Work) {
    try {
      localStorage.setItem(workKey, JSON.stringify(next));
      setTemp(null);
      window.dispatchEvent(new Event('wl-work'));
    } catch {
      setTemp(next);
    }
  }
  function updateCareer(next: Career) {
    try {
      localStorage.setItem(careerKey, JSON.stringify(next));
      window.dispatchEvent(new Event('wl-career'));
      setError('');
    } catch {
      setError('Could not save professional details in this browser.');
    }
  }
  const published = active
    .filter((a) => a.kind === 'job')
    .map((a) => ({
      ...a.terms,
      id: 'listed-' + a.id,
      name: a.title,
      employer: a.organization,
      country: a.country,
      source: a.source,
      application: a.application,
      closes: a.closes.slice(0, 10),
      listed: 'yes',
      requirements: a.requirements,
    }));
  const jobs = [...published, ...data.targets.filter((t) => t.name?.trim() && t.country && linkTo(t.source))];
  const person = { study, career, info: data.info, today };
  const results = jobs.map((j) => matchJob(person, j));
  return {
    data,
    career,
    save,
    updateCareer,
    results,
    person,
    error: temp ? 'Work details could not be saved. Changes are temporary.' : error,
  };
}
export type WorkModel = ReturnType<typeof useWorkModel>;
