// A single document fallback for a failed RSC/chunk navigation. Storage denial
// disables automatic recovery rather than risking a repeated reload loop.
export function claimDocumentFallback(error, target, storage, now = Date.now()) {
  if (!storage || !/^\/(?!\/)/.test(target) || /^\/(admin|salesman|manager|exhibitor|api|w|verify)(\/|$)/.test(target)) return false;
  if (!/ChunkLoadError|Loading chunk .*failed|Failed to fetch RSC|Failed to load RSC/i.test(`${error?.name || ''} ${error?.message || ''}`)) return false;
  try {
    const key = 'public-navigation-recovery-v1:' + target;
    if (Number(storage.getItem(key)) > now - 600_000) return false;
    storage.setItem(key, String(now));
    return true;
  } catch { return false; }
}
