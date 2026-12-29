import { useSyncExternalStore } from 'react';
const tabs = [
  'overview',
  'details',
  'scores',
  'eligibility',
  'simulate',
  'plan',
  'programs',
  'professional',
  'cv',
];
const reads = ['for-you', 'saved', 'recent'];
function subscribe(fn: () => void) {
  window.addEventListener('popstate', fn);
  window.addEventListener('wl-tab', fn);
  return () => {
    window.removeEventListener('popstate', fn);
    window.removeEventListener('wl-tab', fn);
  };
}
export function useProfileTab(field: 'section' | 'reading') {
  const labels = field === 'reading' ? reads : tabs;
  const index = useSyncExternalStore(
    subscribe,
    () => Math.max(0, labels.indexOf(new URL(location.href).searchParams.get(field) || '')),
    () => 0,
  );
  function change(i: number) {
    if (i === index) return;
    const url = new URL(location.href);
    if (i) url.searchParams.set(field, labels[i]);
    else url.searchParams.delete(field);
    history.pushState(null, '', url);
    window.dispatchEvent(new Event('wl-tab'));
  }
  return [index, change] as const;
}
