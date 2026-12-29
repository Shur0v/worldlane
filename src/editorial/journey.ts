import type { Story } from './catalog';
import type { Listing } from './engine';
export type JourneyStep = { label: string; heading: string; tip: string; paragraphs: string[] };
function step(label: string, heading: string, tip: string, ...paragraphs: string[]): JourneyStep {
  return { label, heading, tip, paragraphs: paragraphs.flatMap((p) => p.split('\n\n')).filter(Boolean) };
}
function pick(s: Story, options: string[], salt = 1) {
  const code = Array.from(s.slug).reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, salt);
  return options[Math.abs(code) % options.length];
}
function job(s: Story, j: Listing) {
  const role = j.title.split(/ in | at /)[0];
  const order = j.id.startsWith('us-h-'),
    canada = j.country === 'Canada';
  const ref = order ? j.canonicalId : canada ? 'Job Bank ' + j.terms['Job Bank'] : j.title;
  const city = j.location.split(/[,|;]/)[0];
  const craft = [
    [
      /cook|restaurant|kitchen|food|crab/i,
      'a busy service or production shift',
      'how many portions or batches you handled, who checked quality and what you did when a delivery arrived late',
      'Which station would I cover during the busiest part of the shift, and how is the team trained to work there?',
    ],
    [
      /truck|driver|equipment|machinist|mechanic/i,
      'the vehicle or machine you know best',
      'the model, the conditions you worked in and the checks you made before returning it to service',
      'Which local licence or equipment certificate must I have on my first day, and can I complete any assessment before travelling?',
    ],
    [
      /farm|vineyard|crop|nursery|agricult|beekeeper|orchard/i,
      'a season you worked from beginning to end',
      'the crop or colony, the dates, your daily responsibilities and how a change in weather affected the work',
      'If bad weather stops work, how will you handle the schedule, transport and housing for that week?',
    ],
    [
      /landscap|housekeep|room attendant|packer/i,
      'a shift with a tight turnaround',
      'how you organized equipment, checked your work and kept the next crew informed about unfinished tasks',
      'How do you assign sites and record time spent preparing equipment or travelling between locations?',
    ],
    [
      /child|caregiver|veterinar/i,
      'a care routine you carried out under supervision',
      'the training you received, what you were allowed to do independently and when you asked for help, without identifying a client',
      'Which qualifications need local recognition, and who will supervise me while I learn your procedures?',
    ],
    [
      /research|engineer|network|architect|design|software/i,
      'one project another person can inspect',
      'the constraints, a design choice that failed in testing and the evidence that persuaded you to change direction',
      'What would the team want me to deliver in my first three months, and how would you evaluate the result?',
    ],
    [
      /finance|accounting|insurance|tax|legal/i,
      'a review where accuracy mattered',
      'the records you compared, an error you caught and who approved the correction, leaving out confidential details',
      'Which reporting standards or systems would I use in the first month, and what training is available?',
    ],
    [
      /guard|prevention/i,
      'an incident you handled calmly',
      'what you observed, who you contacted and how you documented events while protecting personal details',
      'Which licence do you expect at interview, and will the assignment involve overnight or lone working?',
    ],
  ] as const;
  const [, example, evidence, question] = craft.find(([re]) => re.test(role)) || [
    null,
    'one request you took from start to finish',
    'what someone needed, how you prioritized the work and how you knew the problem was resolved',
    'How do you measure a successful week in this position, and which responsibilities take the most time?',
  ];
  const lead = order
    ? `A search for work in ${city} can turn up an official order even when the employer has a crew in mind. Before arranging an interview, find ${ref} on the Labor Department site. Compare the worksite, the dates and the recruitment contact with any message you received. Ask how many positions are still unfilled and whether the start date is realistic for someone applying from overseas.`
    : canada
      ? `If you’re reading this in Bangladesh, start with the small print under “Who can apply” on ${ref}. The listing was open to candidates outside Canada when reviewed. The next thing to establish is whether ${j.organization} can consider your particular circumstances. That answer can save you the cost of a translation, a licence assessment or a trip to a recruiting office.`
      : `Look for the exact title on the hiring page for ${j.organization}. Check the location before spending an evening on a cover letter. If you’re based in Bangladesh, a US salary band tells you little about where you can work. Ask which team would employ you, where you would have to live and whether a move to ${city} would be necessary.`;
  const pay = j.summary.match(
    /(?:CAD |\$)([\d.]+)(?: to \$?([\d.]+))? (?:hourly|per hour)[^\d]*([\d.]+)(?:-| to | hours)/,
  );
  const budget =
    pay && Number(pay[3]) <= 80
      ? `For a rough pay check, take ${pay[3]} hours at ${canada ? 'CAD' : 'USD'} ${pay[1]} per hour. Straight multiplication gives ${canada ? 'CAD' : 'USD'} ${(+pay[1] * +pay[3]).toFixed(2)} before deductions. This example uses the basic rate only. Ask which hours are guaranteed and how overtime, unpaid breaks and any changes in worksite affect the calculation. Compare that figure with a real rent and transport quote in ${city} before estimating what you could send home.`
      : `Ask for a breakdown of the published compensation. Separate guaranteed cash from anything contingent on performance or hours. Look up the cost of a room in ${city} and the journey to the actual worksite. Put the first rent payment and deposit on a calendar beside the first payday. That gap matters even if the annual or monthly figure looks comfortable.`;
  return [
    step(
      'Check the opening',
      'Is this a realistic move to ' + city + '?',
      'Find ' + ref + ' and confirm that applications from your current location are still welcome.',
      lead,
    ),
    step(
      'Match your experience',
      'What to show for the role',
      'Choose ' + example + '. Note ' + evidence + '.',
      j.requirements,
      `For your application, take ${example} and describe ${evidence}. A former supervisor should recognize the situation from your description. If you were part of a team, give the team result and explain the part you handled personally. Keep the dates consistent with the reference you plan to supply.`,
    ),
    step(
      'Check pay and terms',
      'A question worth asking before you commit',
      question,
      budget,
      `In an interview, try asking, “${question}” Listen for a concrete example. If an answer changes your understanding of the job, ask for the revised terms in writing before you give notice at your current workplace.`,
    ),
    step(
      'Apply and follow up',
      'Contact ' + j.organization,
      'Save the original notice and your application receipt. Ask about the next decision date.',
      j.instructions,
      pick(s, [
        'Write down the name of the person who replies, the date and the next step they propose. If you receive a second message from an unfamiliar address, confirm it through the original contact before sending identity documents.',
        'Keep the version of your résumé you sent. If the employer calls, you’ll be able to refer to the same dates and examples. Agree on a time zone for the interview and confirm it in Dhaka time.',
        'Before signing anything, compare the written offer with the advertisement and your interview notes. Highlight changes to the location, starting date or pay, and resolve them through an independently verified company contact.',
      ]),
    ),
  ];
}

function campus(s: Story) {
  const us = s.destinationName === 'United States',
    d = s.detail!;
  const region = s.title.split(/ study options| — /)[0];
  const entries = us
    ? d.secondBody.split('\n\n')
    : [...d.firstBody.split('\n\n'), ...d.secondBody.split('\n\n').slice(0, -1)];
  const names = entries.map((v) => v.split(' — ')[0]);
  const cities = us ? names : [...new Set(entries.flatMap((v) => v.split(' · ')[1]?.split(', ') || []))];
  const first = names[0],
    last = names.at(-1),
    example = us ? entries[0].split(' — ')[1]?.split(' (')[0] : first;
  const options = names.length > 1 ? `The entries below run from ${first} to ${last}. ` : '';
  return [
    step(
      'Pick a location',
      'Where would you actually study?',
      'Find ' + example + ' below and verify which campus teaches your subject.',
      us ? d.firstBody : d.secondBody.split('\n\n').at(-1)!,
      `${options}Picture your first Monday in ${cities[0]}. Look up the address of the building where your first class would meet. A university may run courses in several places, and the address at the foot of its website might belong to an administrative office. Find a room you could afford and check the route to class at eight in the morning. Try the same journey after an evening lab.`,
    ),
    step(
      'Check the program',
      'From a name on the list to a degree plan',
      us
        ? 'Confirm the exact school in the federal school search and ask its international office about your program.'
        : 'Compare the DLI number beside the school with the federal entry and your admission letter.',
      `Choose one program at ${example} to investigate. Open the current academic calendar and look for the first required course. Read its prerequisites and the terms when it runs. If it starts only once a year, a delayed arrival could change the whole timetable. Ask the department what a student who misses that course would take instead.`,
      us
        ? 'Use the school’s full legal name when checking its student visa certification. Ask whether your chosen course load and teaching format support the documents you need. A school appearing in the education directory answers a different question from whether this specific program can host you.'
        : 'Copy the identifier exactly, including its initial letter. Where one entry covers several sites, match the campus on the offer as well. If work after graduation is part of your plan, verify that particular program under the current permit rules before paying.',
    ),
    step(
      'Compare costs',
      'The budget for your first month',
      'Price a room, the commute and the amount due before enrolment. Keep each cost in its original currency.',
      `For ${region}, make one column for costs due before leaving Bangladesh and another for the first month after you arrive. Include the deposit, travel, temporary accommodation, phone service and compulsory health coverage. An annual tuition estimate can hide a large payment that falls due before a scholarship credit arrives.`,
      cities.length > 1
        ? `Repeat the exercise for ${cities.at(-1)}. Use the same course load in both estimates. Ask each housing provider which bills are included, then compare the monthly totals and the number of hours you would spend commuting.`
        : 'Ask the housing office what a student typically pays during a break between terms. A residence contract that ends immediately after exams can leave a gap before your return flight.',
    ),
    step(
      'Contact admissions',
      'A message you can send from Bangladesh',
      'Name the degree, intake and exam board. Ask for one decision you need before applying.',
      `Try a short request. “I’m considering your next intake and completed my studies in Bangladesh. Could you confirm the campus for this program, the school records you need and the deadline for an international applicant?” Add your qualification and subject so the office can respond precisely.`,
      'Keep the reply alongside the fee schedule. Make sure it answers your question for the right year. If there is no current intake listed, contact the school before spending money on a credential review or application.',
    ),
  ];
}

const examples: [RegExp, string, string][] = [
  [
    /L-1A/i,
    'What did you actually manage?',
    'Imagine you were promoted halfway through a project. The original letter might describe a technical role while the proposed US position calls for managing a department. Ask HR to date the change and explain who reported to you, which decisions you could approve and what resources you controlled.',
  ],
  [
    /J-1 training/i,
    'Ask to see a week of training',
    'If the host promises a rotation, ask who will supervise the first placement and when you will move to the next one. Look at how much time goes to observation, practice and feedback. A list of ordinary shift duties leaves a training applicant with important questions to resolve.',
  ],
  [
    /H-1B/i,
    'What a selection notice can tell you',
    'Imagine a recruiter asks you to resign after a registration is selected. Ask whoever is handling the case to explain which filing comes next, what records they still need and which decisions remain outstanding. Agree with your manager on how to handle a start date that might move.',
  ],
  [
    /O-1 conversation/i,
    'Give a reviewer some context',
    'Suppose an independent journal discusses a device you developed with a colleague. Keep the article and identify the passage that describes your contribution. If the publication is in Bangla, check the translation instructions. A reader unfamiliar with your field needs to understand what the device changed and who used it.',
  ],
  [
    /EB-2/i,
    'Connect the proposal to a result',
    'Suppose a flood forecasting project you worked on in Bangladesh reduced the time needed to send a warning. Identify the agency that measured the change. Explain how the proposed work in the United States would differ and which partners could test it. Distinguish completed trials from plans for future testing.',
  ],
  [
    /Federal Skilled Worker/i,
    'Separate eligibility from ranking',
    'Give your language result two columns on your worksheet. In one, record what it contributes to the selection factors. In the other, record how it affects your Express Entry ranking. Write the date you used each calculation. A change in one number can matter differently at the two stages.',
  ],
  [
    /French-speaking/i,
    'Prepare to explain your duties in French',
    'Pick a situation that happens in your workplace every week. Try explaining the problem to a colleague in French, listening to their response and asking a follow-up question. This exercise helps you prepare for a conversation with an employer. Check the separate government instructions for acceptable language evidence.',
  ],
  [
    /Harvard/i,
    'When the school report arrives separately',
    'Imagine submitting your part of the file on December 30 while your teacher is away. Write down the teacher’s expected return date. Check the document status and the college’s own rules for supporting material before requesting another copy. Sending a duplicate under a different address can make the match harder.',
  ],
  [
    /Yale/i,
    'Put one activity in context',
    'A weekly tutoring session at home may mean something very different from membership in a large school club. Explain who came, what you taught and how you changed a lesson after a student struggled. An admissions reader can understand the responsibility without knowing the name of your neighbourhood or school.',
  ],
  [
    /Cornell college/i,
    'Read two course lists side by side',
    'You might find the same subject in more than one college. Open the first-year course lists and compare the compulsory subjects. Pick one question you would like to investigate and find a class that would help. That gives you a specific reason to select one college in the application.',
  ],
  [
    /EducationUSA/i,
    'Bring a precise question about costs',
    'Imagine one school quotes a cost per credit and another quotes the total for an academic year. Take both pages to the session. Ask the adviser how to find the typical first-year course load and which mandatory charges you need to add before comparing the two totals.',
  ],
  [
    /Maryland|Wisconsin|Regular Decision/i,
    'Check the interval between decisions',
    'Suppose your preferred university plans to release a decision after a second school expects a deposit. Find the deposit terms and ask the second school whether it can offer more time. A written extension gives you a real date to plan around. Without one, keep the original deadline on your calendar.',
  ],
  [
    /OPT and/i,
    'Compare the job with your studies',
    'Take a software testing job and a degree in statistics. Which duties use the methods you studied? Write a short example showing how you would design a sample or interpret a test result. Review it with the international office and ask what evidence it needs for your particular position.',
  ],
  [
    /PGWP/i,
    'Two offers with similar names',
    'Suppose one offer says master’s degree and another says postgraduate certificate. Both departments may advertise advanced study in the same subject. Put the credential names beside the government categories and check each separately. Ask the registrar for the exact classification code and keep the answer for your records.',
  ],
  [
    /community recommendation|Atlantic Canada/i,
    'Check the exact employer name',
    'A local business might share a national brand with a different company in another town. Match the legal name and work address on the offer to the participating employer list. Ask the local program office about a discrepancy before spending time collecting records for a job that may fall outside the area.',
  ],
  [
    /Waterloo Computer Science|MIT Regular/,
    'Show the work behind a result',
    'Suppose you wrote a program for your college science fair. Explain one bug you found and the test that convinced you the fix worked. A small project you understand well gives an admissions reader much more to work with than a list of programming languages.',
  ],
  [
    /Pearson|International Scholars|President’s|leadership/i,
    'Tell the story behind the award',
    'A student who started a reading group could explain why the first meetings were poorly attended, what changed when younger pupils helped select the books and how many returned. The interesting part is the decision the student made. A teacher who saw the change can help put it in context.',
  ],
  [
    /bursary|family earns|financial recommendation/i,
    'Account for an uneven year',
    'Suppose one parent runs a shop and another receives seasonal income. Show which months the money came in, what it cost to run the shop and how much was available for household expenses. Label the period covered by each record so that a quiet month is easy to interpret.',
  ],
  [
    /ICSP|Cultural Service|Fulbright|exchange from/i,
    'Plan a useful exchange',
    'Imagine having ten minutes with a class that has never visited Bangladesh. Choose one place you know well. A photograph of a ferry landing might open a conversation about travel, school attendance and seasonal flooding. Decide what you would ask the students about their own community in return.',
  ],
  [
    /PhD|supervisor|research|graduate funding/i,
    'Read the appointment like a calendar',
    'An offer might fund nine months while the lease runs for twelve. Ask a current student how they arranged housing over the summer. Then ask the department which part of that arrangement is guaranteed in your own letter and which part depends on available teaching or research work.',
  ],
  [
    /merit|scholarship|entrance award|Alberta entrance/i,
    'Compare the second year too',
    'Imagine a first-year award brings two universities to the same price. At one, the award ends in April. At the other, it continues if you meet a course load and grade condition. Put both second-year bills beside the first-year figures. Your preferred option may change once the introductory award ends.',
  ],
  [
    /transfer|York University|admission with an HSC/i,
    'Find out where the credits go',
    'A course can transfer successfully without counting toward the degree you want. Ask for an example of a course that meets a core requirement and one that counts only as elective credit. Check whether the answer changes if you change majors or move to a different campus.',
  ],
  [
    /Music|arts exception|graded paper/i,
    'Make sure the reviewer can open it',
    'Send a test copy of the file to a device where you are signed out of your own account. Check the first and last page or the beginning and end of the recording. If access depends on permission from your school email, the reviewer may be unable to see the work.',
  ],
  [
    /degree from Bangladesh|First Division|HSC|qualifications|Bangladesh document/i,
    'Explain the marks on the page',
    'Imagine your marksheet lists one combined science grade but the course asks about practical study. A short statement from the school describing the lab hours may settle the question. Ask the receiving office what it accepts before ordering a new record. Keep the original grade exactly as your board issued it.',
  ],
  [
    /part-time|on-campus|internship|CPT|OPT|PGWP|spouse/i,
    'Check the boundary between two dates',
    'Imagine a supervisor schedules paid orientation on Friday but your authorization begins the following Monday. Send the actual invitation to the official handling your file before accepting. Ask whether the activity is permitted and what must change if it falls outside the dates on your documents.',
  ],
  [
    /interview in Dhaka|permit|attestation|Proof of funds|visa/i,
    'Read your documents together',
    'Put the offer letter beside the financial statement and the identity page of your passport. Do all three describe the same person, the right study period and the costs you expect to pay? A renewed passport or a deferred intake can leave an old number or date in an otherwise complete file.',
  ],
  [
    /H-1B|transfer from|L-1A|O-1|EB-2|Skilled Worker|community recommendation|Atlantic Canada/i,
    'Trace one year of employment',
    'Take a year when your responsibilities changed. Write down the promotion date, the hours before and after it and who supervised each period. Ask HR to confirm the change. A letter using only your current title can leave a large part of your actual work unexplained.',
  ],
  [
    /farm work|seasonal|H-2B|recruiter|recruiting|farm jobs/i,
    'Check the offer through another channel',
    'If a message promises immediate travel, put the conversation on hold. Look up the employer separately and ask for the department handling recruitment. Give only the job reference and ask whether that contact represents them. A familiar logo and a real address can both be copied from a public notice.',
  ],
  [
    /nursing|regulated|qualification|credentials/i,
    'Work out who receives the records',
    'A college registrar may be ready to give you a sealed transcript while a regulator expects it directly from the institution. Confirm the delivery method and reference number before ordering copies. Ask what happens if a name changed between graduation and your professional registration.',
  ],
  [
    /cost|price|tuition|housing|rent/i,
    'Try one month on paper',
    'Look for a room you could realistically rent and calculate the cost of the first week. Include the deposit, a trip from the airport, bedding and food before you have a kitchen. A cheaper room can cost more overall if a late class leaves you paying for a taxi home.',
  ],
  [
    /Engineering|Science|Purdue|Illinois/i,
    'Check the course behind the title',
    'Look up the first compulsory maths course and read its sample syllabus. Mark the topics you recognize from your classes in Bangladesh. If the degree expects a topic your school did not offer, ask about a bridging course, its cost and whether taking it changes your graduation date.',
  ],
  [
    /referee|reference|recommendation/i,
    'Make the request easy to answer',
    'Think of a teacher who saw an early attempt as well as the finished project. Remind them when they supervised it and what changed after their feedback. Ask permission before entering their email in an application. Give them a realistic opportunity to decline if the timing is difficult.',
  ],
  [
    /train|skills|experience|interview|job posting/i,
    'Bring an example from a real shift',
    'Take a busy day when two people needed your help at once. Describe what you checked first and why. Explain what would have happened if you had reversed the order. That short account can reveal more about your judgment than a long list of claimed strengths.',
  ],
];
function guide(s: Story) {
  const d = s.detail!,
    item = s.listing;
  const work = s.scope === 'work',
    common = s.scope === 'both' || s.scope === 'mixed';
  const topic = s.kicker || '';
  const name = item?.organization || s.source?.name || 'the office handling your application';
  const country = s.destinationName;
  const scholarship = item?.kind === 'scholarship' || /scholar|funding/i.test(topic);
  const visa = /permit|visa|pathway|rights|student work|credential/i.test(topic);
  const admissions = !work && !common && !visa && !scholarship;
  const title = item?.title || s.title;
  const example =
    examples.find(([re]) => re.test(title)) ||
    (work
      ? [
          /./,
          'A question for the hiring team',
          'Suppose the notice says you may work in several locations. Ask where you would spend the first week and who pays for travel after that. Get a copy of the schedule before choosing accommodation. An answer that sounds convenient in an interview can look different when you map the journey.',
        ]
      : common
        ? [
            /./,
            'What happens if a record changes?',
            'Suppose a corrected record arrives a day after you upload the original. Find the update instructions before starting another application. Quote the existing reference number and explain which page changed. Keep both files until the receiving office confirms which version will be reviewed.',
          ]
        : [
            /./,
            'A question for your school office',
            'Imagine your college is ready to send a transcript but your board has yet to publish final marks. Ask whether the receiving office will start its review with interim results. If it will, agree on who sends the final version and how it will be matched to your existing application.',
          ]);
  const context = item
    ? `For ${name}, the date to put on your calendar is ${item.closes.slice(0, 10)}. Treat it as the deadline for the particular round described here. Confirm the exact cutoff and time zone on the source page. A different campus, a portfolio review or a separate scholarship can put an earlier date on your calendar.`
    : country
      ? `If you are planning this from Bangladesh, begin with the version of the instructions that applies to your circumstances in ${country}. There can be separate guidance for a person applying abroad and someone already living there. Look at the date on the page and the period it covers before using advice from a previous applicant.`
      : pick(s, [
          'Take the last message you received about this and underline the sentence that asks you to do something. Who needs to act, what do they need and when must it reach them? If any one of those answers is missing, pause there. Asking for that detail now can save a week of waiting for the wrong office.',
          'Try this with one real option you are considering. Start with the information you already have on your phone or in your inbox. Find the most recent message and the page it refers to. Put the two side by side. Where they disagree, note the difference and find out who can give you a definite answer.',
        ]);
  const labels = scholarship
    ? ['Check the award', 'Confirm eligibility', 'Plan the balance', 'Submit evidence']
    : visa
      ? ['Identify the route', 'Check the rules', 'Test your plan', 'Verify documents']
      : work
        ? ['Find the source', 'Check the terms', 'Prepare evidence', 'Follow up']
        : admissions
          ? ['Choose the route', 'Check requirements', 'Resolve gaps', 'Confirm submission']
          : ['Set the goal', 'Gather records', 'Check the details', 'Follow up'];
  return [
    step(
      labels[0],
      scholarship
        ? 'Which costs could this cover?'
        : visa
          ? 'Which instructions apply to you?'
          : work
            ? 'Start with the original notice'
            : admissions
              ? 'Start with the right intake'
              : 'What do you need to decide?',
      item
        ? 'Open the ' + name + ' notice. Check the cutoff for your exact application category.'
        : scholarship
          ? 'Check the award year, who submits the form and the costs the award covers.'
          : visa
            ? 'Find the official instructions for your location and current status. Check the effective date.'
            : work
              ? 'Verify the employer or authority and identify what needs their written confirmation.'
              : common
                ? 'Identify one decision that depends on the records you have today.'
                : 'Find the intake, qualification and applicant category that match your school history.',
      context,
      scholarship
        ? 'Write down how the money would reach you. A credit applied to tuition cannot pay a landlord who needs a deposit before you arrive. Check whether the amount renews automatically, depends on grades or has to be won again each year. Keep an unconfirmed award outside the amount your family can count on.'
        : visa
          ? 'Find the paragraph that describes your present status. Read the exceptions underneath it and make a note of the date when the rule starts. If your situation changed recently, explain both the earlier and current position when you request clarification. The order of events can matter as much as the final outcome.'
          : work
            ? 'Separate what you can do yourself from what the employer or another official body must do. Ask for the name of the person responsible for each step. Where a third party says the employer has already agreed, verify that statement with the organization before sending personal records or making a payment.'
            : common
              ? 'Draw a line down a sheet of paper. On one side, write what you know from records you can still open. On the other, write what you are assuming. Mark the assumption that would cost the most to get wrong. Start there, even if another task seems easier to finish today.'
              : 'Check how the institution classifies a student with your academic history. If you began a degree after your HSC, even a short period of university study can raise a question about entry category. Explain when you enrolled and which courses you completed. Ask for the right application route before paying a fee.',
    ),
    step(
      labels[1],
      d.firstHeading,
      d.firstBody.split(/(?<=\.) /)[0],
      d.firstBody,
      pick(s, [
        'If an instruction is unclear, copy the exact sentence into a short email and explain the choice you are facing. Include the relevant year, the type of application and the name of the record you actually have. A specific question is much easier to answer than a request to review your entire situation.',
        'Some records take longer to obtain than others. Ask the issuing office how long verification takes, whether it closes for holidays and who can send the result. Work backwards from the date the recipient needs it. A document that leaves Dhaka on the deadline could arrive too late for review.',
        'Check how the receiving office wants your name written. A difference between a passport and an older certificate can make it hard to match records. Ask which supporting evidence the office accepts. Keep the spelling on the original record intact and use the same application number in every message.',
        'A friend who completed this process last year can tell you where they got stuck. Take that experience as a useful question to investigate. Find the same requirement in the current instructions and check whether the dates, fees or submission method changed since your friend applied.',
      ]),
    ),
    step(
      labels[2],
      example[1],
      example[2]
        .split(/(?<=[.?!]) /)
        .slice(0, 2)
        .join(' '),
      example[2],
      pick(
        s,
        [
          'Give yourself one alternative if the answer comes back late. You might be able to request an earlier appointment, ask for a different form of evidence or wait for a later round. Check which options are accepted before spending money. There is little value in paying for faster delivery of something the recipient cannot use.',
          'Keep the reply with the record it concerns. A month from now, the useful part will be the exact wording and the date, especially if a different person handles the next stage. If you discussed it by phone, send a brief summary afterwards and invite the other person to correct anything you misunderstood.',
          'Before making a commitment, have someone unfamiliar with your plans read the instructions and describe the next action in their own words. If their answer differs from yours, go back to the particular sentence you read differently. That is a good question to put to the office responsible for the decision.',
        ],
        3,
      ),
    ),
    step(
      labels[3],
      d.secondHeading,
      d.secondBody.split(/(?<=\.) /)[0],
      d.secondBody,
      pick(
        s,
        [
          'Finish by saving the confirmation somewhere you can reach without your school or workplace account. Include the date and the next promised update. If that date passes, reply in the original thread with your reference number and ask whether anything is still outstanding. Avoid sending a second application unless instructed.',
          'Set a reminder for the next date the office gives you. Before following up, check your portal and spam folder for requests you might have missed. A useful follow-up is short. Mention when you submitted, give the reference number and ask for the status of the one item you still need confirmed.',
          'If you have to send supporting material, check the upload after submission. Open the saved file, make sure every page is visible and confirm that the status changed. Keep your copy and the receipt together. A payment confirmation alone may tell you very little about whether a record reached the right reviewer.',
        ],
        7,
      ),
    ),
  ];
}
function japanJourney(s: Story): JourneyStep[] {
  const d = s.detail!,
    j = s.listing,
    lead = s.excerpt || d.intro[0];
  const first = d.firstBody,
    last = d.secondBody,
    topic = s.kicker;
  if (j?.kind === 'job') {
    const intern = j.id.startsWith('jp-woven-'),
      research = j.organization === 'RIKEN';
    return [
      step(
        'Check the role',
        'What the team is looking for',
        'Read the original notice for ' + j.location + ' and check the team name.',
        lead,
        first,
        research
          ? 'Look for the end date of the underlying project as well as the length of the first contract. Ask the lab how renewal is decided and when the decision is usually communicated. That distinction matters if your family would move with you or you need to negotiate leave from a university in Bangladesh.'
          : intern
            ? ''
            : j.organization === 'Mujin'
              ? 'Ask how much time the team spends at customer sites. If you have worked on equipment or software used during a live shift, describe how you arranged a change without interrupting the people using it.'
              : 'Ask which teams rely on the output of this role. For instance, a small improvement in a prediction can be valuable to one client while adding too much delay for another. Be ready to explain how you would decide.',
      ),
      step(
        intern ? 'Check credit' : research ? 'Read the lab’s work' : 'Choose a project',
        intern
          ? 'Can your department release you for three months?'
          : research
            ? 'Where could you contribute in the first six months?'
            : 'What would you show at an interview?',
        intern
          ? 'Ask the registrar for written confirmation of your enrolment and credit arrangements.'
          : research
            ? 'Find a recent paper and connect one open question with your own experience.'
            : 'Prepare one example you can discuss without sharing confidential information.',
        intern
          ? 'Take the proposed start and finish dates to your programme coordinator. Put exam weeks, thesis presentations and compulsory labs beside them. A supervisor may be happy for you to go while the examination office still expects you on campus. Ask who can approve a change and how long that decision takes. If you need academic credit, get the course code and assessment arrangements in writing before you rely on it.'
          : research
            ? 'Choose a recent publication from the unit named in the notice. Read the discussion and identify one question the authors leave open. Sketch a small investigation you could carry out with the resources described by the lab. Explain how you would know whether the result was useful. If you led a similar project in Bangladesh, separate your own decisions from the work of collaborators and give the reader a publication or presentation they can find.'
            : 'Pick one piece of work from your current team in Bangladesh. Draw the starting situation on a single sheet, describe a constraint that changed your approach and show the result. A useful example might be a change that saved an hour of manual checking each week. Explain how you counted that hour. If you worked as part of a group, point out what you owned and where you asked a colleague for help.',
      ),
      step(
        'Submit',
        'Applying to ' + j.organization,
        'Check the required attachments and use the channel specified in the posting.',
        last,
        research
          ? 'Give your referees the exact laboratory name and submission date. Ask them to confirm when they have sent their letters. If you have papers under review, list them separately so the selection committee can distinguish them from published work.'
          : intern
            ? 'Include a short project description with a link that opens without a university login. Give the reviewer a way to understand what you built even if they cannot run the project. A captioned screenshot and a paragraph about a difficult decision can do that well.'
            : 'Read the language requirements twice. A team might conduct technical interviews in English while customer meetings happen in another language. Describe the meetings, documents and conversations you already handle independently. Ask which parts of the selection process will take place in Japanese.',
      ),
      step(
        'Plan the move',
        'Before you commit to ' + j.location.split(',')[0],
        'Confirm travel, accommodation and the first payment date in writing.',
        intern
          ? 'Ask for the exact dates covered by temporary housing and the flight arrangements from Dhaka. If the room becomes available on Monday and your flight lands on Sunday, who books the extra night? Find out when your first pay reaches you and allow for meals, commuting and a phone connection until then. Share the written dates with your faculty and agree on the report or presentation you will submit when you return.'
          : 'Request a sample monthly breakdown in yen. Identify base pay, any overtime already included, deductions and the date of the first salary payment. Ask when accommodation becomes available and whether you must pay any deposit yourself. A reimbursement after arrival still means finding the money in Bangladesh first. Keep your existing commitments in place until you have written terms, a confirmed start plan and the necessary permission to work in Japan.',
      ),
    ];
  }
  if (topic === 'Campus directory') {
    const place = s.title.split(' — ')[0];
    return [
      step(
        'Choose a level',
        d.firstHeading,
        'Use the degree labels under each institution to narrow the list.',
        lead,
        first,
      ),
      step(
        'Find the course',
        'What the institutional record can tell you',
        'Follow the school link, then find the faculty’s current admissions guide.',
        'The directory describes institutions. It cannot tell you whether your preferred subject is taught in English this year or whether applications are open to students living outside Japan. Look up a compulsory course in the second year. Read its syllabus and find out which language the examiner uses. A degree with an English introduction can still involve fieldwork with local organisations where you’ll need Japanese.',
        'If you already hold a bachelor’s degree, look for the graduate school attached to your field. Check whether a supervisor has to approve your proposal before you apply. Give yourself time for a reply before paying an examination fee.',
      ),
      step(
        'Map the commute',
        d.secondHeading,
        'Check the teaching address and the first class of the day.',
        last,
        'Try a weekday journey from a room you could afford to a morning lecture. Include the walk to the station and the final bus. If you expect to stay late in a lab, look up the return trip too.',
      ),
      step(
        'Contact admissions',
        'A question worth sending from Bangladesh',
        'Ask for a ruling on your qualification for a named course and entry month.',
        'Tell the admissions office the qualification you earned, the awarding board or university, your subject and the month your final documents will be ready. If results are pending, ask what they will accept in the meantime. Save the reply alongside the application guide for ' +
          place +
          '. Before sending originals, check the postal address for international applications and whether documents must arrive by the deadline.',
      ),
    ];
  }
  if (j?.kind === 'intake')
    return [
      step(
        'Choose the round',
        'Who should consider this intake?',
        'Check the programme, start month and overseas application route.',
        lead,
        first,
      ),
      step(
        'Match documents',
        'What your school in Bangladesh needs to send',
        'Check how the university wants to receive grades and recommendations.',
        'Read the document table in the current guide from ' +
          j.organization +
          '. Write down who has to send each item. If your college must submit a recommendation directly, ask your teacher to check their inbox while you still have time to correct a misspelled email address. A letter sitting in your own account may be unusable.',
        'For SSC and HSC records, copy the qualification names as printed. If your final result is pending, give the office your expected publication date. Ask whether it can review your application using the evidence you have now and when it needs the final certificate.',
      ),
      step(
        'Apply',
        'Submitting from Bangladesh',
        'Work back from the deadline on ' + j.closes.slice(0, 10) + ' in Japan.',
        last,
        'Japan is three hours ahead of Bangladesh. A noon cutoff in Japan means nine in the morning in Dhaka. Check the time for each part of the application. An online form can be complete while the university is still waiting for a score report or a paper envelope. Keep the submission receipt and check the portal again after delivery.',
      ),
      step(
        'Price the offer',
        'Could you accept a place in ' + j.location + '?',
        'Compare the first payment with the date your funding becomes available.',
        'Draw a line from the offer date to your first week of classes. Above it, mark each payment for enrolment, tuition and accommodation. Below it, mark when your family or scholarship provider can release money. The largest gap between those two lines is the amount you need to arrange in advance. Ask for the refund policy in writing before transferring funds, including what happens if you cannot travel on schedule.',
      ),
    ];
  const trade = topic === 'Skilled trades',
    work = s.scope === 'work',
    aid = topic === 'Scholarships',
    money = topic === 'Study costs';
  const route = s.title.split(' in Japan')[0];
  return [
    step(
      'Start here',
      d.firstHeading,
      first.split(/(?<=\.) /)[0],
      lead,
      first,
      s.slug === 'study-in-japan'
        ? 'Start with two programmes in the same subject. Open their first-year timetables side by side. Look for a required seminar, practical class or placement that you would be excited to attend. Then ask the faculty whether international students can complete it in the language you plan to study in.'
        : s.slug === 'work-in-japan'
          ? 'Use the company directory to build a shortlist of employers in your field. A company profile tells you where to look, even when no vacancies are advertised. On each careers page, look for the name of your occupation as well as the tools you use. Teams often advertise similar work under different titles.'
          : '',
      trade
        ? 'This is a field guide. Before treating a recruitment message as a vacancy, ask for the worksite address and a written description of the position at that site.'
        : work
          ? 'If you’re still in Bangladesh, start by asking whether the route accepts applications from overseas. Some notices assume the reader already lives in Japan and can attend in person.'
          : aid
            ? 'On a separate sheet, write down the exact name of the award and the academic year. Similar names can describe different routes with separate application forms and deadlines.'
            : 'Begin with your current circumstances. Someone applying from Bangladesh for the first time may have different paperwork and expenses from a classmate already enrolled in Japan.',
    ),
    step(
      work ? 'Check the route' : aid ? 'Check eligibility' : 'Check the dates',
      trade
        ? 'What does a shift actually involve?'
        : work
          ? 'Which organisation decides?'
          : aid
            ? 'Who puts your name forward?'
            : 'Which dates matter from Dhaka?',
      trade
        ? 'Match the daily tasks with the field on the official page.'
        : work
          ? 'Confirm who handles the examination, recruitment and immigration paperwork.'
          : aid
            ? 'Find the office that accepts your application and the deadline it uses.'
            : 'Write down the earliest date you have to act and who can confirm it.',
      trade
        ? 'Take a job description for ' +
            route.toLowerCase() +
            ' and highlight the tasks you would perform during an ordinary week. Compare those words with the activities listed on the Japanese government page. A familiar job title in Bangladesh can cover several different duties. Ask the employer to describe the first hour of a shift, who checks your work and how you report a problem. If the duties don’t match the field you have prepared for, resolve that before booking an assessment.'
        : work
          ? 'Suppose a recruitment contact in Dhaka tells you that you can start in Japan in six weeks. Ask for the employer’s registered name, the location and the steps that still need approval. Contact the organisation through an address you find independently. Training providers, testing bodies and employers can answer different questions. Passing a test alone gives you no assurance that a particular employer will hire you.'
          : aid
            ? 'Find the call for the year you plan to enter Japan. Read down to the part about submission. If an institution has to put your name forward, ask which department selects candidates and when it closes its internal list. That date can be weeks before the one you saw on a funding website. Check whether your nationality, current residence, degree level and previous funding fit the rules before you spend time on references.'
            : money
              ? 'Think back to your last move. Which costs came all at once? For a move from Bangladesh to Japan, separate the money needed to secure a place, the money needed to get there and the money you’ll spend during a normal month. Ask the housing office for an example first invoice. A low monthly rent can be misleading when bedding, a deposit and the initial payment are due together.'
              : 'Put the first date you can act and the last date you can finish on the same calendar. Include the days your school, bank or testing centre in Bangladesh needs to issue a record. If something must arrive in Japan, ask how receipt is confirmed. A courier’s delivery message may arrive several days before an office marks the file complete. Allow time to ask about a missing item.',
    ),
    step(
      'Prepare',
      d.secondHeading,
      last.split(/(?<=\.) /)[0],
      last,
      trade
        ? 'Practise describing one routine task in Japanese. Include a sentence you could use to ask for a demonstration and another to explain why you stopped. Try it with a partner who changes one detail halfway through. Being able to clarify an unexpected instruction matters on a busy shift.'
        : work
          ? 'Keep your name consistent across applications. If the English spelling on a training record differs from your passport, ask the issuing office how to correct it. Share documents only through the verified channel for that stage and keep a receipt for any payment.'
          : aid
            ? 'Make a small table in yen for tuition, admission fees, rent, food and the flight from Dhaka. Mark each cost as covered, partly covered or entirely yours. Find out whether the award pays the university directly or reimburses you after you have paid.'
            : 'Try asking one focused question by email. Give the office your planned entry month, school and qualification. Quote the line in its guidance that leaves you unsure, explain your situation in a sentence and ask which option applies. Keep the reply with that year’s instructions.',
    ),
    step(
      work ? 'Verify terms' : aid ? 'Plan funding' : 'Follow up',
      work
        ? 'Before spending money on the move'
        : aid
          ? 'What if the award comes later?'
          : 'How to make the next decision',
      work
        ? 'Get written terms and verify the contact before you pay or travel.'
        : aid
          ? 'Compare the award decision date with the enrolment deposit deadline.'
          : 'Save the dated guidance and confirm any outstanding condition directly.',
      work
        ? 'Ask for the written offer in a language you understand. Compare the basic monthly wage with what you would receive after housing, transport and other deductions. Run the figures again without optional overtime. If the amount would leave you short, discuss it before you sign. Check who will arrange the paperwork in Japan and what you must complete in Bangladesh. Keep a copy of the agreement and the contact details for the person responsible for your arrival.'
        : aid
          ? 'Imagine that the university wants a deposit on Monday and the funding committee meets on Friday. Ask whether you can defer payment and what amount you would lose if you withdrew. A nomination can be encouraging while the outcome is still uncertain. Decide with your family what you can afford if the award falls through. Once you have an offer, check the renewal conditions and when the first payment will actually reach you.'
          : 'Set aside half an hour to review the plan with someone who knows your circumstances in Bangladesh. Give them the source page and ask them to find the same date or amount you are relying on. If you find different answers, check whether one page relates to a previous year or to someone already living in Japan. Ask the responsible office to settle the point before you make a payment or book a flight.',
    ),
  ];
}

export function journey(s: Story): JourneyStep[] {
  if (s.destinationName === 'Japan') return japanJourney(s);
  if (s.listing?.kind === 'job') return job(s, s.listing);
  if (s.kicker === 'Campus directory') return campus(s);
  return guide(s);
}
