import type {
  Idea,
  IdeaReadinessReport,
  PitchCoach,
  ReadinessDimension,
  RoadmapTask,
} from '../types';

// ─── Idea Readiness Scoring (Demo Assessment — no real AI) ───────────────────

export function computeReadiness(idea: Idea): IdeaReadinessReport {
  const dims: ReadinessDimension[] = [];

  // 1. Problem Clarity
  const problemLen = idea.problem.trim().length;
  const problemScore =
    problemLen >= 120 ? 90 : problemLen >= 60 ? 70 : problemLen >= 20 ? 45 : 20;
  dims.push({
    key: 'problem',
    label: 'Problem Clarity',
    score: problemScore,
    explanation:
      problemScore >= 80
        ? 'You have clearly described the pain point and its scale.'
        : problemScore >= 60
          ? 'The problem is described but could be sharper—quantify the impact if possible.'
          : 'The problem statement is brief. Explain who faces this, how often, and at what cost.',
    nextAction:
      problemScore >= 80
        ? 'Add one real user quote or a data point to make it concrete.'
        : 'Rewrite in one sentence: "X person faces Y problem Z times per week, costing ₹W."',
  });

  // 2. Target Customer Clarity
  const customerLen = idea.targetUsers.trim().length;
  const customerScore =
    customerLen >= 80 ? 88 : customerLen >= 40 ? 65 : customerLen >= 10 ? 42 : 18;
  dims.push({
    key: 'customer',
    label: 'Target Customer Clarity',
    score: customerScore,
    explanation:
      customerScore >= 75
        ? 'Your target customer is well defined with useful specificity.'
        : 'The customer description is too broad. Good pitch decks name a specific early adopter.',
    nextAction:
      customerScore >= 75
        ? 'Identify the single segment most likely to pay first.'
        : 'Replace generic descriptions with a specific profile, e.g., "hostel wardens managing 200+ students at Tier-2 colleges."',
  });

  // 3. Validation Evidence
  const hasPrototype = idea.stage === 'prototype' || idea.stage === 'pilot' || idea.stage === 'launched';
  const hasUsers = idea.stage === 'pilot' || idea.stage === 'launched';
  const validationScore = hasUsers ? 82 : hasPrototype ? 60 : 32;
  dims.push({
    key: 'validation',
    label: 'Validation Evidence',
    score: validationScore,
    explanation:
      validationScore >= 75
        ? 'You have real-world evidence from testing with actual users.'
        : validationScore >= 55
          ? 'You have a prototype which is a good start, but no recorded user feedback yet.'
          : 'No external validation yet. Early conversations with potential users are essential before seeking mentorship.',
    nextAction:
      validationScore >= 75
        ? 'Document your top 3 user learnings and add them to your pitch summary.'
        : 'Run 5 structured interviews with potential users this week. Ask about the problem frequency and current workarounds.',
  });

  // 4. Stage Fit
  const stageScores: Record<string, number> = {
    concept: 50,
    prototype: 72,
    pilot: 88,
    launched: 95,
  };
  const stageScore = stageScores[idea.stage] ?? 50;
  dims.push({
    key: 'stage',
    label: 'Project Stage & Momentum',
    score: stageScore,
    explanation:
      stageScore >= 80
        ? 'Your project stage shows meaningful progress and is mentor-ready.'
        : stageScore >= 65
          ? 'You have built something tangible. Mentors can give specific guidance from here.'
          : 'At concept stage, mentors can help you decide what to build first. Document your assumptions clearly.',
    nextAction:
      stageScore >= 80
        ? 'Set a 30-day pilot milestone with 10 real users and measurable success criteria.'
        : 'Build the simplest version (even a mock or paper prototype) before the first mentor session.',
  });

  const overall = Math.round(dims.reduce((s, d) => s + d.score, 0) / dims.length);

  return {
    ideaId: idea.id,
    overallScore: overall,
    dimensions: dims,
    generatedAt: new Date().toISOString(),
  };
}

// ─── Pitch Coach Generation (Demo — clearly labelled) ─────────────────────────

export function generatePitchCoach(idea: Idea): PitchCoach {
  return {
    ideaId: idea.id,
    oneLiner: idea.pitchSummary
      ? idea.pitchSummary.slice(0, 140)
      : `${idea.title || 'Our solution'} helps ${idea.targetUsers || 'underserved users'} solve ${idea.domain || 'a critical industry'} challenges affordably.`,
    problemStatement:
      idea.problem
        ? idea.problem.slice(0, 220)
        : `Many ${idea.targetUsers || 'users'} face a significant unaddressed problem in ${idea.domain}.`,
    solutionStatement:
      idea.solution
        ? idea.solution.slice(0, 220)
        : `We built ${idea.title || 'a solution'} that addresses this by using a novel approach.`,
    targetCustomer:
      idea.targetUsers
        ? `Early adopters: ${idea.targetUsers}`
        : `Students and practitioners in ${idea.domain}`,
    keyDifferentiator:
      idea.skillsNeeded?.length
        ? `We close the gap in ${idea.skillsNeeded.slice(0, 2).join(' and ')} that most alternatives miss.`
        : `We solve this in a way that existing options cannot—making it accessible and affordable.`,
    validationQuestion:
      idea.stage === 'concept'
        ? `"If I could build this in 2 weeks and give it to you for free, would you use it tomorrow?"`
        : idea.stage === 'prototype'
          ? `"What would need to be true about this product for you to recommend it to a colleague?"`
          : `"What's the one thing that would make you switch away from us?"`,
    savedAt: new Date().toISOString(),
  };
}

// ─── Startup Roadmap Seeding ──────────────────────────────────────────────────

const ROADMAP_TEMPLATES: { phase: string; title: string; description: string }[] = [
  {
    phase: 'Problem Validation',
    title: 'Interview 10 potential users about the problem',
    description: 'Conduct structured discovery calls. Focus on frequency, cost, and current workarounds—not your solution.',
  },
  {
    phase: 'Problem Validation',
    title: 'Write a one-paragraph problem statement',
    description: 'Distill your interviews into a crisp statement quantifying who suffers, how often, and at what cost.',
  },
  {
    phase: 'Solution Design',
    title: 'Sketch the core user journey (3 steps)',
    description: 'Map exactly how a user discovers the problem, uses your solution, and achieves the outcome.',
  },
  {
    phase: 'Solution Design',
    title: 'Build a paper or clickable prototype',
    description: 'Create the simplest version possible to test your core assumption before writing production code.',
  },
  {
    phase: 'Prototype Testing',
    title: 'Test prototype with 5 target users',
    description: 'Watch users interact without guiding them. Record what breaks and where they hesitate.',
  },
  {
    phase: 'Prototype Testing',
    title: 'Document top 3 learnings from testing',
    description: 'Write one-sentence insights from testing. Use these to decide what to build or drop next.',
  },
  {
    phase: 'Mentor & Pitch Prep',
    title: 'Craft your 90-second pitch using Pitch Coach',
    description: 'Use the VentureBridge Pitch Coach to draft and refine your one-liner, problem, solution, and customer.',
  },
  {
    phase: 'Mentor & Pitch Prep',
    title: 'Prepare 3 specific questions for your mentor session',
    description: 'Have concrete asks ready: "Should we target X or Y first?" makes sessions far more valuable.',
  },
];

export function seedRoadmapForIdea(ideaId: string, existingTasks: RoadmapTask[]): RoadmapTask[] {
  const alreadySeeded = existingTasks.some(t => t.ideaId === ideaId);
  if (alreadySeeded) return existingTasks;

  const newTasks: RoadmapTask[] = ROADMAP_TEMPLATES.map((tmpl, i) => ({
    id: `roadmap-${ideaId}-${i}`,
    ideaId,
    phase: tmpl.phase,
    title: tmpl.title,
    description: tmpl.description,
    status: 'not_started' as const,
    evidenceNote: '',
    order: i,
  }));

  return [...existingTasks, ...newTasks];
}
