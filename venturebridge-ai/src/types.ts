export type UserRole = 'entrepreneur' | 'mentor';

export type IdeaStage = 'concept' | 'prototype' | 'pilot' | 'launched';

export type MeetingMode = 'online' | 'in-person' | 'hybrid';

export type ConfidentialityPref = 'public' | 'mentor-only' | 'nda-preferred';

export type IdeaStatus =
  | 'draft'
  | 'submitted'
  | 'mentor_requested'
  | 'mentor_assigned'
  | 'in_progress';

export interface Idea {
  id: string;
  ownerId: string;
  ownerName: string;
  college: string;
  title: string;
  problem: string;
  solution: string;
  domain: string;
  stage: IdeaStage;
  targetUsers: string;
  skillsNeeded: string[];
  budgetInr: number;
  language: string;
  location: string;
  mode: MeetingMode;
  pitchSummary: string;
  confidentiality: ConfidentialityPref;
  status: IdeaStatus;
  requestedMentorId?: string;
  assignedMentorId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MentorProfile {
  id: string;
  name: string;
  role: string;
  organization: string;
  avatarInitials: string;
  avatarColor: string;
  bio: string;
  expertise: string[];
  industries: string[];
  yearsExperience: number;
  preferredStages: IdeaStage[];
  languages: string[];
  location: string;
  mode: MeetingMode;
  nextAvailableSlot: string;
  sessionDurationMins: number;
  feeInr: number;
  packageName?: string;
  packagePriceInr?: number;
  packageIncludes?: string[];
  sampleRating: number;
  sampleReviewsCount: number;
  focusAreas: string[];
  isAvailable: boolean;
}

export interface MatchResult {
  mentor: MentorProfile;
  score: number;
  reasons: string[];
  budgetFit: 'within' | 'stretch' | 'above';
}

export type RequestStatus = 'pending' | 'accepted' | 'declined';

export interface MatchRequest {
  id: string;
  ideaId: string;
  mentorId: string;
  entrepreneurName: string;
  status: RequestStatus;
  matchScore: number;
  matchReasons: string[];
  selectedSlot: string;
  bookingType: 'single' | 'package';
  mentorFeeInr: number;
  platformFeeInr: number;
  totalInr: number;
  noteToMentor: string;
  createdAt: string;
}

export interface Session {
  id: string;
  requestId: string;
  ideaId: string;
  mentorId: string;
  entrepreneurName: string;
  scheduledSlot: string;
  durationMins: number;
  mode: MeetingMode;
  status: 'upcoming' | 'completed';
  bookingType: 'single' | 'package';
  mentorFeeInr: number;
  platformFeeInr: number;
  totalInr: number;
  demoLocationOrLink: string;
}

export interface FeedbackTask {
  id: string;
  ideaId: string;
  mentorId: string;
  mentorName: string;
  feedbackText: string;
  taskTitle: string;
  dueDate: string;
  completed: boolean;
  createdAt: string;
}

export interface Opportunity {
  id: string;
  title: string;
  type: 'Challenge' | 'Incubator' | 'Grant' | 'Program';
  organizer: string;
  domain: string;
  deadline: string;
  rewardOrGrant: string;
  description: string;
  eligibility: string;
}

export interface AuthSession {
  role: UserRole;
  userId: string;
  userName: string;
  subtitle: string;
  isDemo: boolean;
}

export const DOMAINS = [
  'Climate & CleanTech',
  'HealthTech',
  'EdTech',
  'AgriTech',
  'Applied AI',
  'FinTech & Inclusion',
  'Hardware & IoT',
] as const;

export const LANGUAGES = [
  'English',
  'Hindi',
  'Tamil',
  'Telugu',
  'Kannada',
  'Marathi',
  'Bengali',
] as const;

export const STAGE_LABELS: Record<IdeaStage, string> = {
  concept: 'Concept',
  prototype: 'Prototype',
  pilot: 'Pilot',
  launched: 'Launched',
};

export const PLATFORM_FEE_RATE = 0.05; // 5% transparent demo facilitation fee

// ─── Idea Readiness Report ────────────────────────────────────────────────────
export interface ReadinessDimension {
  key: string;
  label: string;
  score: number; // 0-100
  explanation: string;
  nextAction: string;
}

export interface IdeaReadinessReport {
  ideaId: string;
  overallScore: number;
  dimensions: ReadinessDimension[];
  generatedAt: string;
}

// ─── Startup Roadmap ─────────────────────────────────────────────────────────
export type RoadmapTaskStatus = 'not_started' | 'in_progress' | 'complete';

export interface RoadmapTask {
  id: string;
  ideaId: string;
  phase: string;
  title: string;
  description: string;
  status: RoadmapTaskStatus;
  evidenceNote: string;
  order: number;
}

// ─── Pitch Coach ─────────────────────────────────────────────────────────────
export interface PitchCoach {
  ideaId: string;
  oneLiner: string;
  problemStatement: string;
  solutionStatement: string;
  targetCustomer: string;
  keyDifferentiator: string;
  validationQuestion: string;
  savedAt: string;
}

// ─── Judge Demo ───────────────────────────────────────────────────────────────
export type DemoStep =
  | 'intro'
  | 'idea_summary'
  | 'readiness'
  | 'mentor_compare'
  | 'request_sent'
  | 'mentor_accepts'
  | 'roadmap'
  | 'done';

