import type { Story } from './catalog';
import type { JourneyStep } from './journey';
import { japanCampuses } from './japan';
import notes from './report-notes.json';
import questions from './interview-questions.json';
import './reports.css';

type Row = [string, string];
type Report = { heading: string; text: string; rows: Row[]; conclusion: string };
const writing: Record<string, string[]> = notes;
const interviews: Record<string, string> = questions;

function campusReport(s: Story): Report {
  const d = s.detail!,
    region = s.title.split(/ study options| — /)[0];
  if (s.destinationName === 'Japan') {
    const list = japanCampuses.filter((c) => c.prefecture === region);
    const under = list.filter((c) => c.degrees.includes('B'));
    const through = under.filter((c) => c.degrees.includes('M') && c.degrees.includes('D'));
    const graduate = list.filter((c) => !c.degrees.includes('B'));
    return {
      heading: 'How far can you take a degree in ' + region + '?',
      text: under.length
        ? 'For a first degree, start with ' +
          under[0].name +
          '. ' +
          (graduate.length
            ? 'Set aside ' + graduate[0].name + ' for now. Its entry here has no bachelor’s listing.'
            : 'Every institution in this selection has a bachelor’s entry. The subject and teaching language will narrow the field further.')
        : 'This selection has no bachelor’s entry. Look beyond this list for a first degree.',
      rows: [
        ['Institutions in this selection', String(list.length)],
        ['Bachelor’s listed', String(under.length)],
        ['Bachelor’s, master’s and doctorate listed', String(through.length)],
        ['No bachelor’s entry', String(graduate.length)],
      ],
      conclusion: through.length
        ? 'One place to investigate a longer academic path is ' +
          through[0].name +
          '. Compare the faculty names at each level. A university may teach your subject to undergraduates while its graduate research is concentrated in a different field. The counts overlap and say nothing about automatic progression.'
        : 'No single entry here lists all three levels. For postgraduate study, start a fresh search by research group. Check which earlier coursework a prospective supervisor expects you to have completed.',
    };
  }
  const us = s.destinationName === 'United States';
  const records = us
    ? d.secondBody.split('\n\n')
    : [...d.firstBody.split('\n\n'), ...d.secondBody.split('\n\n').slice(0, -1)];
  const cities = new Map<string, string[]>();
  function add(city: string, school: string) {
    cities.set(city, [...(cities.get(city) || []), school]);
  }
  for (const line of records) {
    const [key, info] = line.split(' — ');
    if (us)
      info?.split(' • ').forEach((name) => add(key, name.replace(/ \((public|private nonprofit)\)$/, '')));
    else
      info
        ?.split(' · ')[1]
        ?.split(', ')
        .forEach((city) => add(city, key));
  }
  const sorted = [...cities].sort((a, b) => b[1].length - a[1].length);
  const [city, schools] = sorted[0] || [region, []];
  const other = sorted.at(-1);
  const total = us ? sorted.reduce((a, b) => a + b[1].length, 0) : records.length;
  return {
    heading: 'Where the options cluster in ' + region,
    text:
      'This selection covers ' +
      total +
      ' institutional ' +
      (total === 1 ? 'record' : 'records') +
      ' across ' +
      cities.size +
      (cities.size === 1 ? ' location.' : ' locations. ') +
      (schools.length > 1
        ? 'In ' +
          city +
          ', compare ' +
          schools[0] +
          ' with ' +
          schools[1] +
          '. Start with a course both institutions offer and compare the required first-year modules before looking at rent.'
        : 'Each location here has a single entry. Deciding on a city first would also fix your choice of institution within this list.'),
    rows: sorted
      .slice(0, 5)
      .map(([place, names]) => [
        place,
        names.length +
          ' listed · ' +
          names[0] +
          (names.length > 1 ? ' and ' + (names.length - 1) + ' more' : ''),
      ]),
    conclusion:
      (other && other[0] !== city
        ? 'Use ' + other[1][0] + ' in ' + other[0] + ' as a comparison if it offers your subject. '
        : '') +
      (us
        ? 'These are counts of schools from the IPEDS selection. A larger cluster gives you more catalogues to compare. It tells you nothing about places available to international students.'
        : 'A school with several teaching locations appears in each relevant row. Match the location on your offer with the federal record before comparing deposits. These counts describe this page only.'),
  };
}

function jobReport(s: Story): Report {
  const j = s.listing!,
    terms = j.terms;
  const paid = terms['Pay and hours'] || j.summary;
  const rate = paid.match(
    /(?:CAD |\$)([\d,.]+)(?: to \$?([\d,.]+))? (?:hourly|per hour).*?(\d+(?:\.\d+)?)(?: to (\d+(?:\.\d+)?))?(?: hours per week|-hour week)/,
  );
  const rows: Row[] = Object.entries(terms);
  const question = interviews[s.slug];
  if (rate) {
    const [, low, high = low, hours, maxHours = hours] = rate;
    const currency = j.country === 'Canada' ? 'CAD' : 'USD';
    const gross = (r: string, h: string) =>
      h +
      ' h × ' +
      currency +
      ' ' +
      r +
      ' = ' +
      currency +
      ' ' +
      (Number(r.replace(/,/g, '')) * Number(h)).toFixed(2);
    const range = high !== low || hours !== maxHours;
    rows.push([range ? 'Lower illustration' : 'Illustrative week', gross(low, hours)]);
    if (range) rows.push(['Upper illustration', gross(high, maxHours)]);
    return {
      heading: 'What a week in ' + j.location + ' could pay',
      rows,
      text:
        'The arithmetic below uses the advertised base rate for every listed hour. ' +
        (range
          ? 'The endpoints pair the lowest rate with the shortest week and the highest with the longest. Ask which combination would apply to a new starter.'
          : 'Check how many of those hours the employer can commit to in writing.'),
      conclusion:
        'These are gross illustrations. They exclude overtime adjustments, deductions, taxes and living costs. ' +
        (j.id.startsWith('us-h-')
          ? 'The order describes a season. Multiplying one week by 52 would give a misleading annual figure.'
          : 'Request a sample rota and ask which breaks are unpaid before estimating what you could save.'),
    };
  }
  return {
    heading:
      j.terms.Type === 'Paid internship'
        ? 'What to settle with your department'
        : 'Inside the role at ' + j.organization,
    text: 'A practice question for this role — “' + question + '”',
    rows: [['Workplace', j.location], ...rows.filter(([k]) => k !== 'Location')],
    conclusion:
      j.terms.Type === 'Research appointment'
        ? 'Pick a figure from your own published work. Explain the observation first, then describe the uncertainty and what you would investigate next. Distinguish work you led from the contributions of co-authors.'
        : 'Choose a piece of work you can describe without exposing private records. Start with the constraint, explain a decision you made and show what changed for someone else. If the result surprised you, explain what you would do differently now.',
  };
}

export function prepareReport(s: Story, original: JourneyStep[]) {
  const steps = original.map((step) => ({
    ...step,
    paragraphs: step.paragraphs.filter((p) => p !== s.excerpt),
  }));
  const note = writing[s.slug],
    question = interviews[s.slug];
  let report: Report | undefined;
  if (s.kicker === 'Campus directory') report = campusReport(s);
  else if (question && s.listing) {
    report = jobReport(s);
    if (s.destinationName !== 'Japan') {
      steps[1].heading = 'What would you do on the job?';
      steps[1].paragraphs[1] =
        'Try answering this interview question using a real example from your own work. “' +
        question +
        '” Choose an incident your supervisor could corroborate. Give the starting conditions, the choice you made and how you checked the outcome.';
      if (report.heading.startsWith('What a week')) steps[2].paragraphs.shift();
      else
        report.text =
          'Use the following details to identify the exact appointment when contacting the hiring team. Ask which parts of the package apply to someone joining from Bangladesh.';
    }
    steps[1].tip = question;
  } else if (note) {
    const [heading, text, analysis, conclusion] = note;
    const j = s.listing;
    if (s.destinationName !== 'Japan') {
      const d = s.detail!;
      steps[0].paragraphs.shift();
      if (analysis) steps[0].paragraphs = [analysis];
      steps[1].paragraphs = [d.firstBody];
      steps[1].heading = j ? 'What ' + j.organization + ' needs from you' : d.firstHeading;
      steps[3].paragraphs = [d.secondBody, ...steps[3].paragraphs.slice(1)];
    }
    if (analysis) {
      steps[0].tip = analysis.split(/(?<=[.?]) /)[0];
      if (conclusion) steps[1].paragraphs.push(conclusion);
      else steps[0].paragraphs.push(analysis);
    }
    report = {
      heading,
      text,
      rows: j
        ? [['Institution', j.organization], ['Location', j.location], ...(Object.entries(j.terms) as Row[])]
        : [],
      conclusion: '',
    };
  }
  return { steps, report };
}

export function ReportPanel({ report, kind }: { report: Report; kind: string }) {
  return (
    <section className={'wl-report wl-report--' + kind}>
      <h2>{report.heading}</h2>
      <p>{report.text}</p>
      {report.rows.length > 0 && (
        <table aria-label={report.heading}>
          <tbody>
            {report.rows.map(([label, value], i) => (
              <tr key={i}>
                <th scope="row">{label}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {report.conclusion && <p>{report.conclusion}</p>}
    </section>
  );
}
