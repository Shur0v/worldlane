import test from 'node:test';
import assert from 'node:assert/strict';
import { duration, issue, parseCareer, validity } from './career.ts';

test('employment dates count calendar months without counting future months', () => {
  assert.equal(duration('2024-02', '2025-01'), '1 yr');
  assert.equal(duration('2024-02', '2024-02'), '1 mo');
  assert.equal(duration('', '2024-02'), '');
  const job = { title: 'Engineer', start: '2025-01', end: '2024-02' };
  assert.ok(issue('jobs', job, '2025-03-01'));
  assert.equal(issue('jobs', { ...job, current: 'yes' }, '2025-03-01'), '');
  assert.ok(issue('jobs', { ...job, start: '2026-01', current: 'yes' }, '2025-03-01'));
});
test('certificate dates are checked and do not imply independent verification', () => {
  assert.ok(issue('certificates', { title: 'A', issue: '2025-01-20', expiry: '2024-01-20' }, '2025-01-21'));
  assert.match(validity('2025-01-20', '2025-01-21'), /Expired/);
  assert.match(validity('2025-02-01', '2025-01-21'), /soon/);
  assert.equal(validity('', '2025-01-21'), '');
});
test('professional records are isolated from student and reader data', () => {
  const career = parseCareer('');
  assert.deepEqual(parseCareer('{"summary":"invalid"}'), career);
  career.skills.push({ title: 'Writing' });
  assert.deepEqual(parseCareer(JSON.stringify(career)), career);
});
