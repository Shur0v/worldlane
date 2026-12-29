import test from 'node:test';
import assert from 'node:assert/strict';
import { readPolls, questions, personalize } from './polls.ts';

test('Study and Work include shared prompts and only their own audience prompts', () => {
  for (const mode of ['study', 'work']) {
    assert.equal(questions(mode).length, 5);
    assert.ok(questions(mode).every((p) => !p.audience || p.audience === mode));
  }
  assert.equal(questions('all').length, 7);
});

test('Poll import accepts known choices only', () => {
  const saved = readPolls(
    JSON.stringify({
      hidden: true,
      answers: { priority: 'Finding funding', other: 'ignore', work: 'invalid' },
    }),
  );
  assert.deepEqual(saved, { hidden: true, answers: { priority: 'Finding funding' } });
  assert.deepEqual(readPolls('{'), { hidden: false, answers: {} });
});

test('Personalization reorders only the supplied stories and respects audience', () => {
  const pool = [{ kicker: 'Documents' }, { kicker: 'Costs' }, { kicker: 'Admissions' }];
  const data = readPolls(JSON.stringify({ answers: { study: 'Choosing a course' } }));
  assert.equal(personalize(pool, data, 'all')[0].kicker, 'Admissions');
  assert.deepEqual(personalize(pool, data, 'work'), pool);
  assert.equal(pool[0].kicker, 'Documents');
});
