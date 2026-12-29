import type { Audience } from '../../utils/countryNavigation';

type Poll = { id: string; audience?: Audience; question: string; options: Record<string, string[]> };
export const polls: Poll[] = [
  {
    id: 'priority',
    question: 'What would help you most right now?',
    options: {
      'Finding funding': ['Scholarships', 'Costs', 'Tuition'],
      'Getting documents ready': ['Documents', 'Applications', 'References', 'Credentials'],
      'Checking an offer': ['Verification', 'Contracts', 'Recruitment'],
      'Planning my move': ['Housing', 'Residence', 'Preparation'],
    },
  },
  {
    id: 'study',
    audience: 'study',
    question: 'Which part of applying feels hardest?',
    options: {
      'Choosing a course': ['Admissions', 'Research'],
      'Meeting language requirements': ['Languages'],
      'Comparing tuition': ['Tuition', 'Scholarships'],
      'Preparing my application': ['Applications', 'References'],
    },
  },
  {
    id: 'work',
    audience: 'work',
    question: 'Where are you in your job search?',
    options: {
      'Exploring roles': ['Vacancies', 'Training'],
      'Updating my CV': ['Skills', 'Credentials'],
      'Preparing for interviews': ['Interviews'],
      'Reviewing an offer': ['Contracts', 'Verification'],
    },
  },
  {
    id: 'timing',
    question: 'When do you hope to move abroad?',
    options: {
      'Within 3 months': ['Deadlines', 'Housing'],
      'In 3–6 months': ['Documents', 'Costs'],
      'In 6–12 months': ['Preparation', 'Training', 'Languages'],
      'No date yet': ['Planning', 'Residence'],
    },
  },
  {
    id: 'funding',
    audience: 'study',
    question: 'Which funding option are you exploring first?',
    options: {
      'Full scholarships': ['Scholarships', 'Research'],
      'Partial awards': ['Scholarships', 'Tuition'],
      'Self-funding': ['Tuition', 'Costs'],
      'Still comparing': ['Costs', 'Admissions'],
    },
  },
  {
    id: 'skills',
    audience: 'work',
    question: 'What would make your next application stronger?',
    options: {
      'More training': ['Training'],
      'Recognised credentials': ['Credentials'],
      'Stronger examples of my work': ['Skills'],
      'Interview practice': ['Interviews'],
    },
  },
  {
    id: 'decision',
    question: 'What matters most when choosing a destination?',
    options: {
      'Living costs': ['Costs', 'Housing'],
      'Study options': ['Admissions', 'Scholarships', 'Languages'],
      'Career prospects': ['Vacancies', 'Skills', 'Training'],
      'Moving requirements': ['Residence', 'Documents'],
    },
  },
];
const workPriority: Poll = {
  id: 'workPriority',
  question: 'What would help you most right now?',
  audience: 'work',
  options: {
    'Finding an overseas job': ['Vacancies', 'Recruitment'],
    'Finding a sponsoring employer': ['Recruitment', 'Verification'],
    'Improving my professional skills': ['Training', 'Skills'],
    'Preparing my CV': ['Skills', 'Credentials'],
    'Checking a job offer': ['Contracts', 'Verification'],
    'Understanding migration costs': ['Costs', 'Housing'],
    'Finding a trusted agency': ['Verification', 'Recruitment'],
    'Preparing work visa documents': ['Documents', 'Residence'],
  },
};
export const allPolls = [...polls, workPriority];
export type Responses = { answers: Record<string, string>; hidden: boolean };
export function readPolls(raw: string): Responses {
  const state: Responses = { answers: {}, hidden: false };
  try {
    const saved = JSON.parse(raw);
    state.hidden = saved?.hidden === true;
    for (const p of allPolls) {
      const answer = saved?.answers?.[p.id];
      if (typeof answer === 'string' && Object.hasOwn(p.options, answer)) state.answers[p.id] = answer;
    }
  } catch {
    /* Start with unanswered questions. */
  }
  return state;
}
export function questions(mode: Audience) {
  return polls
    .filter((p) => !p.audience || mode === 'all' || p.audience === mode)
    .map((p) => (mode === 'work' && p.id === 'priority' ? workPriority : p));
}
export function personalize<T extends { kicker?: string }>(stories: T[], data: Responses, mode: Audience) {
  const weights = new Map<string, number>();
  for (const p of questions(mode)) {
    const answer = data.answers[p.id];
    if (!answer || !Object.hasOwn(p.options, answer)) continue;
    p.options[answer].forEach((topic, i) => weights.set(topic, (weights.get(topic) || 0) + 3 - i));
  }
  const score = (a: T) => weights.get(a.kicker || '') || 0;
  return [...stories].sort((a, b) => score(b) - score(a));
}
