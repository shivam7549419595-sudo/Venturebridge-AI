import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SEED_FEEDBACK_TASKS,
  SEED_IDEAS,
  SEED_MENTORS,
  SEED_OPPORTUNITIES,
  SEED_REQUESTS,
  SEED_SESSIONS,
} from '../data/seedData';
import type {
  AuthSession,
  FeedbackTask,
  Idea,
  MatchRequest,
  MentorProfile,
  Opportunity,
  PitchCoach,
  RoadmapTask,
  Session,
  UserRole,
} from '../types';
import { generatePitchCoach, seedRoadmapForIdea } from '../utils/features';
import { computePlatformFee } from '../utils/matching';

const STORAGE_KEY = 'venturebridge_ai_demo_v2';

interface PersistedState {
  auth: AuthSession | null;
  activeIdeaId: string;
  activeMentorId: string;
  ideas: Idea[];
  mentors: MentorProfile[];
  requests: MatchRequest[];
  sessions: Session[];
  feedbackTasks: FeedbackTask[];
  roadmapTasks: RoadmapTask[];
  pitchCoaches: Record<string, PitchCoach>;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.ideas) && Array.isArray(parsed.mentors)) {
        return {
          ...parsed,
          roadmapTasks: parsed.roadmapTasks ?? [],
          pitchCoaches: parsed.pitchCoaches ?? {},
        };
      }
    }
  } catch {
    // fall back to seed data
  }
  return {
    auth: null,
    activeIdeaId: SEED_IDEAS[0].id,
    activeMentorId: SEED_MENTORS[0].id,
    ideas: SEED_IDEAS,
    mentors: SEED_MENTORS,
    requests: SEED_REQUESTS,
    sessions: SEED_SESSIONS,
    feedbackTasks: SEED_FEEDBACK_TASKS,
    roadmapTasks: [],
    pitchCoaches: {},
  };
}

interface AppContextValue {
  auth: AuthSession | null;
  activeIdeaId: string;
  activeMentorId: string;
  ideas: Idea[];
  mentors: MentorProfile[];
  requests: MatchRequest[];
  sessions: Session[];
  feedbackTasks: FeedbackTask[];
  roadmapTasks: RoadmapTask[];
  pitchCoaches: Record<string, PitchCoach>;
  opportunities: Opportunity[];
  toastMessage: string | null;
  showToast: (msg: string) => void;
  loginAsDemo: (role: UserRole, freshStudent?: boolean) => void;
  loginSimulated: (role: UserRole, name: string, subtitle: string) => void;
  logout: () => void;
  setActiveIdeaId: (id: string) => void;
  saveIdea: (idea: Idea) => void;
  requestMentorMatch: (params: {
    ideaId: string;
    mentorId: string;
    bookingType: 'single' | 'package';
    selectedSlot: string;
    noteToMentor: string;
    matchScore: number;
    matchReasons: string[];
  }) => void;
  respondToRequest: (requestId: string, decision: 'accepted' | 'declined') => void;
  updateMentorProfile: (updated: MentorProfile) => void;
  addFeedbackTask: (params: {
    ideaId: string;
    mentorId: string;
    mentorName: string;
    feedbackText: string;
    taskTitle: string;
    dueDate: string;
  }) => void;
  toggleTaskCompleted: (taskId: string) => void;
  // New feature actions
  ensureRoadmap: (ideaId: string) => void;
  updateRoadmapTask: (taskId: string, updates: Partial<RoadmapTask>) => void;
  savePitchCoach: (pitch: PitchCoach) => void;
  generateAndSavePitch: (idea: Idea) => PitchCoach;
  resetDemo: () => void;
}

const AppStateContext = createContext<AppContextValue | undefined>(undefined);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const loginAsDemo = (role: UserRole, freshStudent = false) => {
    if (role === 'entrepreneur') {
      if (freshStudent) {
        const blankId = `idea-draft-${Date.now()}`;
        const blankIdea: Idea = {
          id: blankId,
          ownerId: 'student-demo-new',
          ownerName: 'Riya Mehta',
          college: 'Demo University',
          title: '',
          problem: '',
          solution: '',
          domain: 'Climate & CleanTech',
          stage: 'concept',
          targetUsers: '',
          skillsNeeded: [],
          budgetInr: 1500,
          language: 'English',
          location: 'Bengaluru',
          mode: 'online',
          pitchSummary: '',
          confidentiality: 'mentor-only',
          status: 'draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setState((prev) => ({
          ...prev,
          auth: {
            role: 'entrepreneur',
            userId: 'student-demo-new',
            userName: 'Riya Mehta',
            subtitle: 'Student Innovator • Demo Mode',
            isDemo: true,
          },
          ideas: [blankIdea, ...prev.ideas],
          activeIdeaId: blankId,
        }));
        showToast('Entered Entrepreneur Demo with a fresh idea draft.');
      } else {
        setState((prev) => ({
          ...prev,
          auth: {
            role: 'entrepreneur',
            userId: 'student-aarav',
            userName: 'Aarav Sharma',
            subtitle: 'NIT Surathkal • Demo Entrepreneur',
            isDemo: true,
          },
          activeIdeaId: prev.ideas[0]?.id ?? SEED_IDEAS[0].id,
        }));
        showToast('Signed in as Demo Entrepreneur (Aarav Sharma).');
      }
    } else {
      const mentor = state.mentors[0] ?? SEED_MENTORS[0];
      setState((prev) => ({
        ...prev,
        auth: {
          role: 'mentor',
          userId: mentor.id,
          userName: mentor.name,
          subtitle: `${mentor.role} • Demo Mentor`,
          isDemo: true,
        },
        activeMentorId: mentor.id,
      }));
      showToast(`Signed in as Demo Mentor (${mentor.name}).`);
    }
  };

  const loginSimulated = (role: UserRole, name: string, subtitle: string) => {
    if (role === 'entrepreneur') {
      const userId = `student-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        auth: {
          role: 'entrepreneur',
          userId,
          userName: name,
          subtitle: subtitle || 'Student Founder',
          isDemo: false,
        },
      }));
      showToast(`Welcome, ${name}!`);
    } else {
      const mentorId = state.mentors[0].id;
      setState((prev) => ({
        ...prev,
        auth: {
          role: 'mentor',
          userId: mentorId,
          userName: name,
          subtitle: subtitle || 'Startup Mentor',
          isDemo: false,
        },
        activeMentorId: mentorId,
      }));
      showToast(`Welcome to your Mentor workspace, ${name}!`);
    }
  };

  const logout = () => {
    setState((prev) => ({ ...prev, auth: null }));
  };

  const setActiveIdeaId = (id: string) => {
    setState((prev) => ({ ...prev, activeIdeaId: id }));
  };

  const saveIdea = (idea: Idea) => {
    setState((prev) => {
      const exists = prev.ideas.some((item) => item.id === idea.id);
      const updatedIdeas = exists
        ? prev.ideas.map((item) => (item.id === idea.id ? idea : item))
        : [idea, ...prev.ideas];
      return { ...prev, ideas: updatedIdeas, activeIdeaId: idea.id };
    });
  };

  const requestMentorMatch: AppContextValue['requestMentorMatch'] = ({
    ideaId, mentorId, bookingType, selectedSlot, noteToMentor, matchScore, matchReasons,
  }) => {
    const mentor = state.mentors.find((m) => m.id === mentorId);
    const idea = state.ideas.find((i) => i.id === ideaId);
    if (!mentor || !idea) return;
    const baseFee =
      bookingType === 'package' && mentor.packagePriceInr
        ? mentor.packagePriceInr
        : mentor.feeInr;
    const platformFeeInr = computePlatformFee(baseFee);
    const totalInr = baseFee + platformFeeInr;
    const newRequest: MatchRequest = {
      id: `req-${Date.now()}`,
      ideaId,
      mentorId,
      entrepreneurName: idea.ownerName || state.auth?.userName || 'Student Founder',
      status: 'pending',
      matchScore,
      matchReasons,
      selectedSlot,
      bookingType,
      mentorFeeInr: baseFee,
      platformFeeInr,
      totalInr,
      noteToMentor,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      requests: [
        newRequest,
        ...prev.requests.filter((r) => !(r.ideaId === ideaId && r.status === 'pending')),
      ],
      ideas: prev.ideas.map((item) =>
        item.id === ideaId
          ? { ...item, status: 'mentor_requested', requestedMentorId: mentorId, assignedMentorId: undefined, updatedAt: new Date().toISOString() }
          : item,
      ),
    }));
    showToast(`Match request sent to ${mentor.name}! Switch to Mentor Demo to accept it.`);
  };

  const respondToRequest = (requestId: string, decision: 'accepted' | 'declined') => {
    setState((prev) => {
      const targetReq = prev.requests.find((r) => r.id === requestId);
      if (!targetReq) return prev;
      const mentor = prev.mentors.find((m) => m.id === targetReq.mentorId);
      const updatedRequests = prev.requests.map((r) =>
        r.id === requestId ? { ...r, status: decision } : r,
      );
      const updatedIdeas = prev.ideas.map((idea) => {
        if (idea.id !== targetReq.ideaId) return idea;
        if (decision === 'accepted') {
          return { ...idea, status: 'mentor_assigned' as const, assignedMentorId: targetReq.mentorId, requestedMentorId: targetReq.mentorId, updatedAt: new Date().toISOString() };
        }
        return { ...idea, status: 'submitted' as const, requestedMentorId: undefined, updatedAt: new Date().toISOString() };
      });
      let updatedSessions = prev.sessions;
      if (decision === 'accepted' && mentor) {
        const newSession: Session = {
          id: `sess-${Date.now()}`,
          requestId: targetReq.id,
          ideaId: targetReq.ideaId,
          mentorId: targetReq.mentorId,
          entrepreneurName: targetReq.entrepreneurName,
          scheduledSlot: targetReq.selectedSlot,
          durationMins: mentor.sessionDurationMins,
          mode: mentor.mode,
          status: 'upcoming',
          bookingType: targetReq.bookingType,
          mentorFeeInr: targetReq.mentorFeeInr,
          platformFeeInr: targetReq.platformFeeInr,
          totalInr: targetReq.totalInr,
          demoLocationOrLink:
            mentor.mode === 'in-person'
              ? `${mentor.location} Innovation Hub (Demo)`
              : 'VentureBridge Video Room (Demo Link)',
        };
        updatedSessions = [newSession, ...prev.sessions];
      }
      return { ...prev, requests: updatedRequests, ideas: updatedIdeas, sessions: updatedSessions };
    });
    showToast(
      decision === 'accepted'
        ? 'Request accepted! Upcoming session confirmed for both Entrepreneur & Mentor.'
        : 'Request declined. The student can choose another mentor.',
    );
  };

  const updateMentorProfile = (updated: MentorProfile) => {
    setState((prev) => ({
      ...prev,
      mentors: prev.mentors.map((m) => (m.id === updated.id ? updated : m)),
    }));
    showToast('Mentor profile & fee updated across recommendations.');
  };

  const addFeedbackTask: AppContextValue['addFeedbackTask'] = ({
    ideaId, mentorId, mentorName, feedbackText, taskTitle, dueDate,
  }) => {
    const newTask: FeedbackTask = {
      id: `task-${Date.now()}`,
      ideaId, mentorId, mentorName, feedbackText, taskTitle, dueDate,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      feedbackTasks: [newTask, ...prev.feedbackTasks],
      ideas: prev.ideas.map((idea) =>
        idea.id === ideaId && idea.status === 'mentor_assigned'
          ? { ...idea, status: 'in_progress', updatedAt: new Date().toISOString() }
          : idea,
      ),
    }));
    showToast('Feedback & next-step task assigned to student!');
  };

  const toggleTaskCompleted = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      feedbackTasks: prev.feedbackTasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t,
      ),
    }));
  };

  // ── New feature actions ────────────────────────────────────────────────────

  const ensureRoadmap = (ideaId: string) => {
    setState((prev) => {
      const updated = seedRoadmapForIdea(ideaId, prev.roadmapTasks);
      if (updated === prev.roadmapTasks) return prev;
      return { ...prev, roadmapTasks: updated };
    });
  };

  const updateRoadmapTask = (taskId: string, updates: Partial<RoadmapTask>) => {
    setState((prev) => ({
      ...prev,
      roadmapTasks: prev.roadmapTasks.map((t) =>
        t.id === taskId ? { ...t, ...updates } : t,
      ),
    }));
  };

  const savePitchCoach = (pitch: PitchCoach) => {
    setState((prev) => ({
      ...prev,
      pitchCoaches: { ...prev.pitchCoaches, [pitch.ideaId]: pitch },
    }));
    showToast('Pitch saved!');
  };

  const generateAndSavePitch = (idea: Idea): PitchCoach => {
    const pitch = generatePitchCoach(idea);
    setState((prev) => ({
      ...prev,
      pitchCoaches: { ...prev.pitchCoaches, [idea.id]: pitch },
    }));
    showToast('Demo pitch generated from your idea details.');
    return pitch;
  };

  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      auth: null,
      activeIdeaId: SEED_IDEAS[0].id,
      activeMentorId: SEED_MENTORS[0].id,
      ideas: SEED_IDEAS,
      mentors: SEED_MENTORS,
      requests: SEED_REQUESTS,
      sessions: SEED_SESSIONS,
      feedbackTasks: SEED_FEEDBACK_TASKS,
      roadmapTasks: [],
      pitchCoaches: {},
    });
    showToast('Demo data reset to initial state.');
  };

  return (
    <AppStateContext.Provider
      value={{
        ...state,
        opportunities: SEED_OPPORTUNITIES,
        toastMessage,
        showToast,
        loginAsDemo,
        loginSimulated,
        logout,
        setActiveIdeaId,
        saveIdea,
        requestMentorMatch,
        respondToRequest,
        updateMentorProfile,
        addFeedbackTask,
        toggleTaskCompleted,
        ensureRoadmap,
        updateRoadmapTask,
        savePitchCoach,
        generateAndSavePitch,
        resetDemo,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
