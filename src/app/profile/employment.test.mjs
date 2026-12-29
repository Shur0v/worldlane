import test from 'node:test';
import assert from 'node:assert/strict';
import { months, experience, trade, readWork, matchJob } from './employment.ts';
import { emptyStudent } from './eligibility.ts';
import { parseCareer } from './career.ts';
import { questions } from './polls.ts';
const today = '2026-12-01';
const jobs = [
  { title: 'Driver', start: '2024-01', end: '2025-12', country: 'Canada', industry: 'Transport' },
  { title: 'Driver', start: '2025-07', end: '2026-06', country: 'Canada', industry: 'Transport' },
  { title: 'Courier', start: '2026-01', current: 'yes', country: 'Italy' },
  { start: '', end: '2026-03' },
];
test('overlapping work counted once within each group', () => {
  const v = experience(jobs, today, 'Driver', 'Italy');
  assert.equal(v.total, 36);
  assert.equal(v.relevant, 30);
  assert.equal(v.international, 30);
  assert.equal(v.industry[0].months, 30);
  assert.equal(v.country[0].months, 30);
  assert.equal(months([], today), 0);
});
test('work questions and job fields are role specific', () => {
  assert.equal(trade('Truck driver'), 'Driver');
  assert.equal(trade('Software engineer'), 'Software developer');
  assert.equal(trade('Registered nurse'), 'Nurse');
  assert.equal(Object.keys(questions('work')[0].options).length, 8);
  assert.equal(questions('study')[0].id, 'priority');
  assert.deepEqual(readWork('bad').targets, []);
});
const person = {
  today,
  info: { budget: '100', currency: 'USD' },
  study: emptyStudent(),
  career: { ...parseCareer(''), jobs, summary: { occupation: 'Driver' } },
};
test('target and simulation use real history and leave the original unchanged', () => {
  const t = {
    occupation: 'Driver',
    years: '3',
    basis: 'Relevant',
    license: 'Heavy',
    cost: '150',
    currency: 'USD',
    skills: 'Forklift',
    sponsor: 'Yes',
  };
  const before = JSON.stringify(person);
  assert.equal(matchJob(person, t).ready, false);
  const result = matchJob(person, t, { extra: '6', license: 'Heavy', skill: 'Forklift', budget: '200' });
  assert.equal(result.ready, true);
  assert.equal(result.percent, 100);
  assert.equal(JSON.stringify(person), before);
  assert.equal(matchJob(person, { ...t, currency: 'BDT' }).rows.at(-1).state, 'Unknown');
  assert.equal(matchJob(person, { years: '0', closes: '2025-01-01' }).ready, false);
  assert.equal(matchJob(person, {}).percent, null);
});
test('test scores stay in one sitting and expired evidence does not qualify', () => {
  const t = { ielts: '6.5', band: '6', german: 'B1', certificate: 'First aid' };
  const result = matchJob(
    {
      ...person,
      career: { ...person.career, certificates: [{ title: 'First aid', expiry: '2023-01-01' }] },
      study: {
        ...person.study,
        tests: [
          { exam: 'IELTS General Training', overall: '7' },
          { exam: 'IELTS General Training', speaking: '7', reading: '7', writing: '7', listening: '7' },
        ],
      },
    },
    t,
  );
  assert.equal(result.met, 0);
  assert.ok(matchJob(person, t, { ielts: '7', band: '6', german: 'B2', certificate: 'First aid' }).ready);
});

test('completed qualifications count and malformed requirements stay unresolved', () => {
  const worker = { ...person, info: { highest: 'Diploma' } };
  const job = { occupation: 'Driver', level: 'Diploma' };
  assert.equal(matchJob(worker, job).ready, true);
  assert.equal(matchJob(worker, { ...job, years: '-1' }).ready, false);
});
