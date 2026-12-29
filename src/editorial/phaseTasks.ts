import { evaluate, readStudent } from '../app/profile/eligibility';
import { matchJob, readWork } from '../app/profile/employment';
import { parseCareer } from '../app/profile/career';
import type { Story } from './catalog';
import type { JourneyStep } from './journey';

export type Context = {
  work: boolean;
  country?: string;
  source?: string;
  title: string;
  listingId?: string;
  topic?: string;
  reference?: string;
};
export function contextFor(s: Story): Context {
  return {
    work: s.scope === 'work',
    country: s.destinationName,
    source: s.source?.url,
    title: s.title,
    listingId: s.listing?.id,
    topic: s.kicker,
    reference: s.listing?.canonicalId,
  };
}

function samePage(a?: string, b?: string) {
  if (!a || !b) return false;
  try {
    const normalize = (s: string) => {
      const u = new URL(s);
      return u.origin + u.pathname.replace(/\/$/, '') + u.search + u.hash;
    };
    return normalize(a) === normalize(b);
  } catch {
    return false;
  }
}

export function phaseTasks(ctx: Context, steps: JourneyStep[], raw: string[], today: string) {
  const study = readStudent(raw[0]),
    career = parseCareer(raw[1]),
    work = readWork(raw[2]);
  const p = ctx.work ? work.info : study.personal;
  const matches = (ctx.work ? work : study).targets.filter(
    (t) => !!ctx.country && t.country === ctx.country && samePage(t.source, ctx.source) && !!t.name?.trim(),
  );
  const exact = matches.filter((t) => t.name.trim().toLowerCase() === ctx.title.toLowerCase());
  const target = exact.length === 1 ? exact[0] : undefined;
  const plan = ctx.work && ctx.listingId ? work.plans['listed-' + ctx.listingId] || {} : {};
  const checks: { label: string; state: string; next: string }[] =
    !target || !today
      ? []
      : ctx.work
        ? matchJob({ study, career, info: p, today }, target).rows
        : evaluate(study, target, today);
  if (target && today && ctx.work && target.closes)
    checks.push({
      label: 'Saved closing date',
      state: target.closes >= today ? 'Met' : 'Gap',
      next: 'Check whether a new posting is available.',
    });
  const savedBudget = Number(p.budget) > 0 && Number.isFinite(Number(p.budget)) && !!p.currency;
  const details = ctx.work
    ? !!career.summary.occupation?.trim()
    : study.education.some((d) => d.level && d.status && d.school?.trim());
  const directory = ctx.topic === 'Campus directory';
  const award = /award|scholarship|aid|bursary/i.test(ctx.title);
  const task = (label: string, auto = false) => ({ label, auto });
  const profile = ctx.work
    ? [
        task('Target occupation', details),
        task('Preferred destination', ctx.country ? p.country === ctx.country : !!p.country),
        task('Availability recorded', !!p.join),
        task('Migration budget and currency', savedBudget),
      ]
    : [
        task('School and qualification', details),
        task('Subject and intake', !!p.subject?.trim() && !!p.intake?.trim()),
        task('Annual budget and currency', savedBudget),
        task('Transcript marked ready', study.tasks.Transcript === 'Ready'),
      ];
  const phases = steps.map((step, i) => {
    const key = step.label + ' ' + step.heading;
    const money =
      (i === 2 && /budget|cost|pay|money|price|balance|afford|funding|finances/i.test(key)) ||
      (i === 3 && /price the offer|plan the move/i.test(step.label));
    const submit = /submit|apply|follow up|send/i.test(step.label);
    const tasks =
      i === 0
        ? [
            task(
              ctx.work
                ? 'Record your target occupation'
                : 'Record your school, qualification and study status',
              details,
            ),
            task(
              ctx.reference
                ? 'Match the notice reference · ' + ctx.reference
                : directory
                  ? 'Select two institutions offering your degree level'
                  : ctx.country
                    ? 'Confirm the route for applicants based in Bangladesh'
                    : 'Identify the decision this guide will help you make',
            ),
            task(
              ctx.work
                ? 'Check who can apply from your current residence'
                : award
                  ? 'Identify who must nominate you'
                  : 'Check the relevant cycle and dates',
            ),
          ]
        : money
          ? [
              task(
                ctx.work
                  ? 'Record a migration budget and currency'
                  : 'Record an annual study budget and currency',
                savedBudget,
              ),
              task(
                ctx.work
                  ? 'Confirm pay frequency, deductions and hours'
                  : 'Separate tuition from living and one-time costs',
              ),
              task(
                award
                  ? 'Check when the award is credited'
                  : 'Calculate the gap before the first payment arrives',
              ),
            ]
          : submit || i === 3
            ? [
                task(
                  ctx.work
                    ? 'Prepare international CV'
                    : 'Prepare the documents specified in the instructions',
                  ctx.work && plan['Prepare international CV'] === 'done',
                ),
                task(
                  ctx.work
                    ? 'Verify employer and contract'
                    : 'Verify the receiving office and submission method',
                  ctx.work && plan['Verify employer and contract'] === 'done',
                ),
                task(
                  ctx.work && ctx.listingId
                    ? 'Submit job application'
                    : 'Save your evidence and set a follow-up date',
                  ctx.work && plan['Submit job application'] === 'done',
                ),
              ]
            : i === 1
              ? [
                  task(
                    ctx.work ? 'Collect experience certificates' : 'Prepare your transcript if required',
                    ctx.work
                      ? plan['Collect experience certificates'] === 'done'
                      : study.tasks.Transcript === 'Ready',
                  ),
                  task(
                    directory
                      ? 'Confirm the teaching campus and programme language'
                      : ctx.work
                        ? 'Match a past responsibility to the work described'
                        : 'Compare your evidence with the published criteria',
                  ),
                  task(
                    ctx.work
                      ? 'Clarify any licence or training gaps'
                      : 'Ask about accepted alternatives for missing records',
                  ),
                ]
              : [
                  task(
                    ctx.work
                      ? 'Check the work location and first shift'
                      : 'Record your subject and preferred intake',
                    !ctx.work && !!p.subject?.trim() && !!p.intake?.trim(),
                  ),
                  task(
                    ctx.work
                      ? 'Confirm travel and accommodation arrangements'
                      : 'Compare an alternative route',
                  ),
                  task('Resolve the outstanding question with the responsible office'),
                ];
    if (i === 1 && !ctx.work) {
      if (/language|ielts|test score/i.test(ctx.title))
        tasks.push(task('Prepare the language report', study.tasks['Language report'] === 'Ready'));
      if (/recommendation|referee|reference/i.test(ctx.title))
        tasks.push(task('Prepare references', study.tasks.References === 'Ready'));
      if (/portfolio|\barts\b|audition/i.test(ctx.title))
        tasks.push(task('Prepare work samples if requested', study.tasks.Portfolio === 'Ready'));
    }
    return tasks;
  });
  return { phases, checks, profile, target: !!target };
}
