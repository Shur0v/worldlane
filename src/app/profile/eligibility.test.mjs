import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyStudent, evaluate, summarize, readStudent, benchmarks, linkTo } from './eligibility.ts';
const today = '2026-12-20';
const sitting = {
  exam: 'IELTS Academic',
  overall: '7',
  listening: '7',
  reading: '7',
  writing: '7',
  speaking: '7',
  date: '2026-02-01',
};
const run = (data, target = benchmarks[0]) =>
  summarize(evaluate({ ...emptyStudent(), ...data }, target, today));

test('Unknown test data cannot pass or be mistaken for a score gap', () => {
  assert.equal(run({}).unknown, 6);
  assert.equal(run({}).gaps, 0);
  assert.equal(run({ tests: [sitting] }).matched, true);
  for (const patch of [
    { exam: 'IELTS General Training' },
    { reading: '' },
    { writing: '5.5' },
    { overall: '10' },
    { date: '2023-01-01' },
    { expiry: '2026-10-01' },
  ]) {
    assert.equal(run({ tests: [{ ...sitting, ...patch }] }).matched, false);
  }
});
test('Scores and grades stay within a single record', () => {
  assert.equal(
    run({
      tests: [
        { ...sitting, writing: '5' },
        { ...sitting, reading: '5' },
      ],
    }).gaps,
    1,
  );
  const level = 'Diploma';
  const target = { level, grade: '3', scale: '4' };
  const record = { level, status: 'Completed', grade: '3.2', scale: '4' };
  assert.equal(run({ education: [record] }, target).matched, true);
  assert.equal(
    run(
      {
        education: [
          { ...record, grade: '2' },
          { ...record, status: 'In progress' },
        ],
      },
      target,
    ).matched,
    false,
  );
  assert.equal(run({ education: [{ ...record, scale: '5' }] }, target).unknown, 1);
});
test('Currency, document readiness and deadlines are independent', () => {
  const target = { cost: '200', currency: 'CAD', Transcript: 'yes', deadline: today };
  const data = { personal: { budget: '201', currency: 'CAD' }, tasks: { Transcript: 'Ready' } };
  assert.equal(run(data, target).matched, true);
  assert.equal(run(data, { ...target, currency: 'USD' }).unknown, 1);
  assert.equal(run(data, { ...target, cost: '202', deadline: '2026-12-19' }).gaps, 2);
  assert.equal(run(data, {}).matched, false);
  assert.equal(run(data, { deadline: today }).matched, false);
});
test('Damaged local state and unsafe sources are ignored', () => {
  assert.deepEqual(readStudent('bad'), emptyStudent());
  assert.equal(linkTo('javascript:alert(1)'), undefined);
  assert.ok(benchmarks.every((t) => linkTo(t.source)));
});
