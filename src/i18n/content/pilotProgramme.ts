import { shownPrice } from '../../lib/shownPrice';
import { addSecondCurrency } from '../../money/currency';
import { PRODUCTS } from './products';

/** A public price of the shop in đồng and US dollars, read from the product data, so this page can never show another figure. */
const publicPrice = (productId: string) => {
  const product = PRODUCTS.find(({ id }) => id === productId)!;
  return addSecondCurrency(shownPrice(product.price, 'en'), { vi: false, productId });
};

export const pilotProgrammePageContent = {
  hero: {
    eyebrow: 'Institutional Pilot Programme',
    badge: '6–8 Week Evaluation Pathway',
    title: 'A governed pilot framework for institutional adoption decisions.',
    body: 'The Jurassic Learning Pilot Programme gives schools, academies, and training centres a structured way to check academic fit, teacher readiness, workload, and whether a wider rollout makes sense, before they commit to a full licence or more classes.',
    primaryCta: 'Request Full Pilot Pack',
    consultationCta: 'Request a Pilot Consultation',
    secondaryCta: 'Book a Discovery Call on Zalo',
  },

  overview: {
    eyebrow: 'What the Pilot Is',
    title: 'A structured institutional evaluation framework, not a sample lesson.',
    body: 'The pilot gathers evidence around one defined group of learners, named people who are responsible, agreed decision points, and a final recommendation on rollout. It is built for school leaders, academic leads, and the people who approve the purchase.',
    points: [
      'A scoped learner cohort, class level, or programme segment agreed before launch.',
      'A practical implementation plan aligned to the school or centre context.',
      'Teacher orientation and delivery guidance before classroom use begins.',
      'Evidence collection across student work, teacher fidelity, progression fit, and operational load.',
    ],
  },

  audiences: {
    eyebrow: 'Who It Is For',
    title: 'Designed for institutions that need proof before scale.',
    body: 'The pilot is most useful when your school has moved beyond general interest and needs a structured way to test fit, feasibility, and risk.',
    cards: [
      {
        role: 'School Leaders',
        headline: 'You need board-ready evidence before approving a new curriculum pathway.',
        body: 'Use the pilot to evaluate whether Jurassic Learning supports your standards, academic positioning, teacher capacity, and parent-facing curriculum story.',
      },
      {
        role: 'Academic Directors',
        headline: 'You need to know whether the methodology holds up in live classrooms.',
        body: 'Use the pilot to assess teacher readiness, lesson fidelity, progression logic, and the quality of student reasoning evidence.',
      },
      {
        role: 'Centre Owners',
        headline: 'You need a low-risk way to differentiate before investing in full rollout.',
        body: 'Use the pilot to test whether the programme fits your centre, how much work it brings, whether your teachers take it up, and whether it sets you apart from other centres.',
      },
    ],
  },

  structure: {
    eyebrow: 'Structure',
    title: 'Four phases. Four decision gates. One adoption recommendation.',
    body: 'The exact scope depends on institution size and readiness, but every pilot follows the same operating logic: prepare the institution, activate classroom delivery, measure implementation evidence, then decide the correct commercial pathway.',
    steps: [
      {
        number: '01',
        duration: 'Setup',
        title: 'Scope and Readiness Review',
        purpose: 'Define the institutional problem, pilot boundary, and success criteria before any classroom activity begins.',
        activities: [
          'Confirm learner group, teacher roles, implementation window, and timetable constraints.',
          'Review standards context, materials access, stakeholder expectations, and commercial intent.',
        ],
        outputs: [
          'Pilot scope note',
          'Readiness checklist',
          'Success measures',
        ],
        decisionGate: 'Proceed only if the institution can name accountable roles, protect the pilot window, and supply baseline context.',
      },
      {
        number: '02',
        duration: 'Week 1',
        title: 'Teacher and Admin Orientation',
        purpose: 'Prepare the delivery team to implement the methodology consistently enough for evidence to be meaningful.',
        activities: [
          'Orient teachers to the Jurassic Thinking Cycle, selected materials, and classroom routines.',
          'Brief administrators on evidence capture, review cadence, and escalation expectations.',
        ],
        outputs: [
          'Orientation record',
          'Delivery protocol',
          'Evidence capture plan',
        ],
        decisionGate: 'Proceed only if the teacher team can demonstrate delivery readiness and the sponsor accepts the evidence protocol.',
      },
      {
        number: '03',
        duration: 'Weeks 2-7',
        title: 'Guided Classroom Implementation',
        purpose: 'Run the pilot in live classrooms while measuring academic value, teacher fidelity, and operational feasibility.',
        activities: [
          'Deliver agreed pilot lessons with structured check-ins and review touchpoints.',
          'Collect student work, teacher feedback, observation notes, and implementation friction signals.',
        ],
        outputs: [
          'Evidence log',
          'Teacher fidelity notes',
          'Operational risk register',
        ],
        decisionGate: 'Continue, narrow, or pause if evidence quality, teacher capacity, or operational load falls outside the agreed threshold.',
      },
      {
        number: '04',
        duration: 'Week 8',
        title: 'Pilot Review and Rollout Recommendation',
        purpose: 'Convert pilot evidence into a clear institutional decision and commercially realistic next step.',
        activities: [
          'Review academic evidence, operational findings, stakeholder feedback, and commercial readiness.',
          'Hold a final debrief with the sponsor, academic lead, and implementation lead.',
        ],
        outputs: [
          'Pilot summary',
          'KPI block',
          'Rollout recommendation',
        ],
        decisionGate: 'Select the next pathway: advisory continuation, institutional MVP, scale readiness, revised pilot, or no rollout.',
      },
    ],
  },

  governance: {
    eyebrow: 'Governance Layer',
    title: 'Every pilot has named accountability.',
    body: 'The pilot is managed as an institutional workstream, not as a casual classroom experiment. Roles, cadence, and escalation logic are agreed before launch so evidence can be trusted by leadership teams.',
    roles: [
      {
        title: 'Pilot Sponsor',
        body: 'Senior institutional owner who protects the pilot mandate, confirms commercial intent, and receives the final recommendation.',
      },
      {
        title: 'Academic Lead',
        body: 'Curriculum or academic decision-maker responsible for standards fit, learner placement, and interpretation of evidence.',
      },
      {
        title: 'Implementation Lead',
        body: 'Operational owner who coordinates timetable, materials access, communications, and pilot administration.',
      },
      {
        title: 'Teacher Champion',
        body: 'Classroom practitioner who models adoption, surfaces delivery friction, and supports teacher feedback quality.',
      },
    ],
    operations: [
      {
        label: 'Review cadence',
        detail: 'Weekly pilot review during active implementation, with a setup checkpoint and final debrief.',
      },
      {
        label: 'Escalation logic',
        detail: 'Academic, operational, or stakeholder risks are escalated to the Sponsor when they threaten evidence quality, timeline, or decision readiness.',
      },
    ],
  },

  measures: {
    eyebrow: 'What Gets Measured',
    title: 'The pilot is judged by evidence, not enthusiasm.',
    body: 'Each pilot produces a practical evidence base that helps institutional buyers decide whether Jurassic Learning should move into a larger implementation pathway.',
    items: [
      {
        label: 'Student Reasoning Evidence',
        detail: 'Quality of comprehension, evidence use, justification, discussion, and written response across selected lesson moments.',
      },
      {
        label: 'Teacher Fidelity',
        detail: 'How consistently teachers can apply the Thinking Cycle, questioning routines, discussion protocols, and feedback expectations.',
      },
      {
        label: 'Progression Fit',
        detail: 'Whether the selected level, language demand, text complexity, and assessment expectations match the institution\'s learners.',
      },
      {
        label: 'Operational Load',
        detail: 'Scheduling, preparation time, administrator oversight, parent communication needs, and training implications.',
      },
      {
        label: 'Commercial Readiness',
        detail: 'Whether the programme can support a credible full rollout, licensing pathway, or staged partnership conversation.',
      },
    ],
  },

  support: {
    eyebrow: 'Support Included',
    title: 'Teachers and administrators are not left to interpret the programme alone.',
    body: 'The pilot includes enough support to make the evidence meaningful while keeping the commitment contained.',
    items: [
      'Pilot scope confirmation and implementation checklist.',
      'Teacher orientation for the selected pilot pathway.',
      'Administrator briefing on measures, timeline, and evidence expectations.',
      'Review touchpoints during implementation.',
      'Student work and teacher feedback review.',
      'Final pilot summary with rollout recommendation.',
    ],
  },

  commercial: {
    eyebrow: 'Commercial Model',
    title: 'Three pilot pathways for different levels of readiness.',
    body: `Each pathway keeps the risk small. The scope is agreed before the start, and the pilot ends with a decision based on evidence, not an open-ended trial. Some materials already have a public price. The Level 1 Centre Licence costs ${publicPrice('centre-licence')} per campus, per school year (founding price for the first centres). A Level 1 Teacher Pack, for one teacher’s own classes, costs ${publicPrice('teacher-pack-l1')}, paid once.`,
    pathways: [
      {
        title: 'Advisory-First Pilot',
        fit: 'Best for institutions still clarifying curriculum problem, standards pressure, or internal readiness.',
        model: 'Consultative pilot design, materials review, leadership advisory, and limited implementation planning before classroom activation.',
      },
      {
        title: 'Institutional MVP Pilot',
        fit: 'Best for schools or centres ready to test one learner group, one level, or one defined programme segment.',
        model: 'A contained classroom pilot with teacher orientation, evidence capture, review cadence, and final rollout recommendation.',
      },
      {
        title: 'Scale Readiness Pilot',
        fit: 'Best for multi-class, multi-campus, or school-group buyers evaluating a wider adoption pathway.',
        model: 'Pilot architecture focused on governance, teacher consistency, operational load, and planning for more classes or campuses.',
      },
    ],
  },

  deliverables: {
    eyebrow: 'What Institutions Receive',
    title: 'Concrete outputs for academic, operational, and commercial review.',
    body: 'The pilot gives you documents that school leaders, academic directors, and owners can read and use to decide.',
    items: [
      'Pilot scope and readiness note',
      'Teacher orientation and delivery protocol',
      'Evidence capture framework',
      'Weekly review notes and risk register',
      'Student reasoning evidence sample review',
      'Teacher fidelity and implementation observations',
      'Operational load assessment',
      'Final pilot report with rollout recommendation',
    ],
  },

  proof: {
    eyebrow: 'Documents You Can Ask For',
    title: 'The pilot is one part of a larger evaluation pack.',
    body: 'Three documents help a school look closely at Jurassic Learning. You can ask for them when you send us an enquiry.',
    assets: [
      {
        title: 'Curriculum Overview',
        body: 'Programme architecture, levels, methodology, standards alignment, and institutional use cases.',
      },
      {
        title: 'Audit Sprint Overview',
        body: 'How the 10-business-day review works, what it examines, and what documents the institution receives.',
      },
      {
        title: 'Pilot Programme Overview',
        body: 'Pilot scope, measurement model, support rhythm, evidence review, and rollout recommendation format.',
      },
    ],
  },

  reporting: {
    eyebrow: 'Reporting Architecture',
    title: 'Results are reported in a format leadership teams can use.',
    body: 'The reporting model is designed for institutional decision-making now and for future case-study publication once live evidence is approved for external use.',
    sections: [
      {
        title: 'Executive Summary',
        body: 'Institution context, learner group, pilot duration, implementation scope, evidence quality, and headline recommendation.',
      },
      {
        title: 'KPI Block',
        body: 'Student reasoning evidence, teacher fidelity indicators, progression fit, operational load, stakeholder confidence, and commercial readiness.',
      },
      {
        title: 'Implementation Observations',
        body: 'What helped or hindered delivery: timetable fit, materials access, teacher confidence, administrator load, and stakeholder communication.',
      },
      {
        title: 'Rollout Recommendation',
        body: 'A practical decision: proceed to rollout, extend the pilot, prepare teachers first, adjust level placement, or stop.',
      },
    ],
  },

  investor: {
    eyebrow: 'Why Start with a Small Pilot',
    title: 'Test first. Then decide.',
    body: 'A small pilot lowers the risk for your school. It follows the same steps each time and leaves you with written evidence that helps with teacher training, licensing, and a wider rollout.',
    points: [
      {
        title: 'Less risk',
        body: 'You can test whether the programme fits and is practical before a full rollout. That makes a change of curriculum feel less risky.',
      },
      {
        title: 'Evidence you can show',
        body: 'Each completed pilot can give you structured evidence, notes for a case study, answers to common questions, and benchmarks for later classes.',
      },
      {
        title: 'A clear next step',
        body: 'Between first interest and a purchase, the pilot gives you one defined step, with a limited scope and a clear way to decide.',
      },
      {
        title: 'Room to grow',
        body: 'A successful pilot can grow from one class to a year group, a campus, a school group, a teacher-training group, or a regional partner network.',
      },
    ],
  },

  cta: {
    eyebrow: 'Next Step',
    title: 'Request a pilot consultation.',
    body: 'Use the enquiry pathway if your institution is ready to evaluate Jurassic Learning in a defined, evidence-producing pilot. If you are still exploring fit, begin with a Discovery Call.',
    primaryCta: 'Request Full Pilot Pack',
    consultationCta: 'Request a Pilot Consultation',
    secondaryCta: 'Book a Discovery Call on Zalo',
    note: 'Pilot scope is confirmed before any implementation begins. The WorldWise Learning team will recommend a smaller entry point if your institution is not yet ready for a pilot.',
  },
} as const;

import type { Locale } from '../locales';

// Vietnamese content will be added before /vi/pilot-programme is released.
export function getPilotProgrammePageContent(_locale: Locale = 'en') {
  return pilotProgrammePageContent;
}
