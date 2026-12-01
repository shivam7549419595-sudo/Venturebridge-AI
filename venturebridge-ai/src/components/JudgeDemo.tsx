import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Star,
  UserCheck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { IdeaReadinessCard } from './IdeaReadinessCard';
import { useAppState } from '../context/AppStateContext';
import { SEED_IDEAS } from '../data/seedData';
import type { DemoStep, MatchResult } from '../types';
import { computeReadiness } from '../utils/features';
import { formatInr, matchMentorsToIdea } from '../utils/matching';

const DEMO_STEPS: { key: DemoStep; title: string; subtitle: string }[] = [
  { key: 'intro', title: 'Welcome to VentureBridge AI', subtitle: 'A 60-second guided tour of the full student → startup journey.' },
  { key: 'idea_summary', title: "Student's Idea: GreenPulse", subtitle: "Aarav's hostel greywater project — ready to find a mentor." },
  { key: 'readiness', title: 'Idea Readiness Report', subtitle: 'See how the platform assesses the idea before recommending mentors.' },
  { key: 'mentor_compare', title: 'AI Mentor Matching & Compare', subtitle: 'Compare top matches with transparent INR fees and match reasons.' },
  { key: 'request_sent', title: 'Match Request Sent', subtitle: 'Aarav requests Dr. Priya Nair. The mentor is notified.' },
  { key: 'mentor_accepts', title: 'Mentor Accepts', subtitle: 'Switch to the Mentor workspace to review and accept the request.' },
  { key: 'roadmap', title: 'Startup Roadmap Unlocked', subtitle: 'Aarav now has a personalized milestone roadmap and confirmed session.' },
  { key: 'done', title: 'Demo Complete', subtitle: 'You have seen the full VentureBridge AI journey end to end.' },
];

function StepDot({ step, current }: { step: number; current: number }) {
  const done = step < current;
  const active = step === current;
  return (
    <div
      style={{
        width: 10,
        height: 10,
        borderRadius: '999px',
        background: done
          ? 'var(--teal-600)'
          : active
            ? 'var(--indigo-600)'
            : 'rgba(255,255,255,0.3)',
        transition: 'background 0.3s',
        flexShrink: 0,
      }}
    />
  );
}

export const JudgeDemo: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const {
    ideas, mentors, requests, loginAsDemo, resetDemo,
    requestMentorMatch, respondToRequest, setActiveIdeaId, showToast,
  } = useAppState();

  const [stepIndex, setStepIndex] = useState(0);
  const [demoRequestId, setDemoRequestId] = useState<string | null>(null);
  const [autoAdvance, setAutoAdvance] = useState(false);

  const currentStep = DEMO_STEPS[stepIndex];

  // Always use GreenPulse idea
  const greenPulse = ideas.find((i) => i.id === 'idea-greenpulse') ?? SEED_IDEAS[0];
  const topMatches: MatchResult[] = matchMentorsToIdea(greenPulse, mentors).slice(0, 3);
  const priyaMatch = topMatches.find((m) => m.mentor.id === 'mentor-priya') ?? topMatches[0];
  const readiness = computeReadiness(greenPulse);

  // Track the demo request
  const demoPendingRequest = requests.find(
    (r) => r.ideaId === 'idea-greenpulse' && r.status === 'pending',
  );
  const demoAcceptedRequest = requests.find(
    (r) => r.ideaId === 'idea-greenpulse' && r.status === 'accepted',
  );

  const isLastStep = stepIndex === DEMO_STEPS.length - 1;

  const advance = useCallback(() => {
    if (stepIndex < DEMO_STEPS.length - 1) setStepIndex((s) => s + 1);
  }, [stepIndex]);

  const back = () => {
    if (stepIndex > 0) setStepIndex((s) => s - 1);
  };

  // Execute side effects when entering certain steps
  useEffect(() => {
    if (currentStep.key === 'idea_summary') {
      loginAsDemo('entrepreneur');
      setActiveIdeaId('idea-greenpulse');
    }
    if (currentStep.key === 'request_sent' && !demoPendingRequest && !demoAcceptedRequest) {
      if (priyaMatch) {
        requestMentorMatch({
          ideaId: 'idea-greenpulse',
          mentorId: priyaMatch.mentor.id,
          bookingType: 'single',
          selectedSlot: priyaMatch.mentor.nextAvailableSlot,
          noteToMentor: 'GreenPulse needs guidance on pilot deployment and grant writing for campus water recycling.',
          matchScore: priyaMatch.score,
          matchReasons: priyaMatch.reasons,
        });
      }
    }
    if (currentStep.key === 'mentor_accepts') {
      loginAsDemo('mentor');
    }
    if (currentStep.key === 'roadmap') {
      loginAsDemo('entrepreneur');
      setActiveIdeaId('idea-greenpulse');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep.key]);

  // Auto-track created request
  useEffect(() => {
    if (demoPendingRequest && !demoRequestId) {
      setDemoRequestId(demoPendingRequest.id);
    }
  }, [demoPendingRequest, demoRequestId]);

  const handleAcceptRequest = () => {
    const req = requests.find(
      (r) => r.ideaId === 'idea-greenpulse' && r.status === 'pending',
    );
    if (req) {
      respondToRequest(req.id, 'accepted');
    }
    advance();
  };

  const handleReset = () => {
    resetDemo();
    setStepIndex(0);
    setDemoRequestId(null);
    showToast('Demo reset. Ready to run again from the beginning.');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-title"
      style={{ alignItems: 'flex-start', paddingTop: '24px' }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '680px',
          background: 'var(--navy-900)',
          borderRadius: '20px',
          overflow: 'hidden',
          boxShadow: '0 32px 64px rgba(0,0,0,0.5)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {/* Chrome bar */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1e1b4b 0%, #0b132b 100%)',
            padding: '16px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                background: 'linear-gradient(135deg, var(--indigo-600), var(--teal-600))',
                borderRadius: '8px',
                padding: '5px',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Zap size={14} color="#fff" />
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem' }}>
                Judge Demo — 60-Second Tour
              </div>
              <div style={{ color: '#94a3b8', fontSize: '0.74rem' }}>
                VentureBridge AI • No real login or payment required
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              type="button"
              onClick={handleReset}
              title="Reset demo"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: 'none',
                borderRadius: '8px',
                color: '#94a3b8',
                padding: '6px 8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.78rem',
              }}
            >
              <RotateCcw size={13} /> Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Exit demo"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: 'none',
                borderRadius: '8px',
                color: '#94a3b8',
                padding: '6px',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Step dots */}
        <div
          style={{
            background: 'rgba(0,0,0,0.3)',
            padding: '10px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          {DEMO_STEPS.map((s, i) => (
            <StepDot key={s.key} step={i} current={stepIndex} />
          ))}
          <span style={{ marginLeft: 'auto', color: '#94a3b8', fontSize: '0.76rem', whiteSpace: 'nowrap' }}>
            Step {stepIndex + 1} / {DEMO_STEPS.length}
          </span>
        </div>

        {/* Step title */}
        <div
          style={{
            padding: '16px 20px 12px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(0,0,0,0.2)',
          }}
        >
          <h2 id="demo-title" style={{ color: '#fff', fontSize: '1.1rem', marginBottom: '2px' }}>
            {currentStep.title}
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.84rem' }}>{currentStep.subtitle}</p>
        </div>

        {/* Step Content */}
        <div
          style={{
            padding: '20px',
            background: '#f8fafc',
            maxHeight: '62vh',
            overflowY: 'auto',
          }}
        >
          {currentStep.key === 'intro' && (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div style={{ marginBottom: '20px' }}>
                <div
                  style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '20px',
                    background: 'linear-gradient(135deg, var(--indigo-600), var(--teal-600))',
                    display: 'grid',
                    placeItems: 'center',
                    margin: '0 auto 12px',
                    boxShadow: '0 8px 24px rgba(67,56,202,0.3)',
                  }}
                >
                  <Play size={30} color="#fff" />
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>
                  See how VentureBridge AI works
                </h3>
                <p style={{ color: 'var(--navy-700)', maxWidth: '460px', margin: '0 auto', lineHeight: 1.6 }}>
                  This guided tour walks through Aarav's real student idea — GreenPulse — from idea readiness check, through AI mentor matching, to a confirmed mentorship session and startup roadmap.
                </p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px', maxWidth: '460px', margin: '0 auto' }}>
                {[
                  { icon: <Lightbulb size={18} color="var(--indigo-600)" />, label: 'Idea Readiness Report' },
                  { icon: <Users size={18} color="var(--blue-600)" />, label: 'Mentor Comparison' },
                  { icon: <Sparkles size={18} color="var(--teal-600)" />, label: 'Match & Book' },
                  { icon: <CheckCircle2 size={18} color="var(--teal-600)" />, label: 'Startup Roadmap' },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      background: '#fff',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      padding: '12px 10px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: 'var(--navy-800)',
                    }}
                  >
                    {item.icon}
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStep.key === 'idea_summary' && (
            <div>
              <div
                style={{
                  background: 'linear-gradient(145deg, #1e1b4b, #0b132b)',
                  borderRadius: '14px',
                  padding: '18px',
                  color: '#fff',
                  marginBottom: '14px',
                }}
              >
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, var(--indigo-600), var(--purple-600))',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Lightbulb size={20} color="#fff" />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.74rem', color: '#a5b4fc', fontWeight: 600, marginBottom: '2px' }}>
                      STUDENT INNOVATION • Sample Demo Data
                    </div>
                    <h3 style={{ color: '#fff', fontSize: '1.1rem' }}>{greenPulse.title}</h3>
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                  <span className="badge" style={{ background: 'rgba(99,102,241,0.3)', color: '#a5b4fc' }}>
                    {greenPulse.domain}
                  </span>
                  <span className="badge" style={{ background: 'rgba(20,184,166,0.2)', color: '#5eead4' }}>
                    Stage: Prototype
                  </span>
                  <span className="badge" style={{ background: 'rgba(255,255,255,0.1)', color: '#e2e8f0' }}>
                    Budget: ₹1,500/session
                  </span>
                </div>
                <p style={{ color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.55 }}>
                  {greenPulse.pitchSummary}
                </p>
              </div>

              <div className="grid-2" style={{ gap: '10px' }}>
                <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--indigo-600)', marginBottom: '4px' }}>PROBLEM</div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--navy-700)' }}>{greenPulse.problem}</p>
                </div>
                <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--teal-600)', marginBottom: '4px' }}>SOLUTION</div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--navy-700)' }}>{greenPulse.solution}</p>
                </div>
              </div>
            </div>
          )}

          {currentStep.key === 'readiness' && (
            <IdeaReadinessCard report={readiness} />
          )}

          {currentStep.key === 'mentor_compare' && (
            <div>
              <div style={{ marginBottom: '12px' }}>
                <span className="demo-pill">
                  <Sparkles size={11} /> Sample demo mentor profiles — example INR fees
                </span>
              </div>
              {topMatches.map((match, idx) => {
                const isTop = idx === 0;
                return (
                  <div
                    key={match.mentor.id}
                    style={{
                      background: isTop ? 'linear-gradient(145deg, var(--indigo-50), #fff)' : '#fff',
                      border: `1px solid ${isTop ? '#c7d2fe' : 'var(--border)'}`,
                      borderRadius: '14px',
                      padding: '14px',
                      marginBottom: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <div className="avatar" style={{ background: match.mentor.avatarColor, width: 38, height: 38, fontSize: '0.82rem' }}>
                          {match.mentor.avatarInitials}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{match.mentor.name}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{match.mentor.role}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {isTop && <span className="badge badge-teal">Top Match</span>}
                        <span className="badge badge-indigo">
                          <Sparkles size={11} /> {match.score}%
                        </span>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--navy-700)', marginBottom: '8px' }}>
                      <strong>Why:</strong> {match.reasons.slice(0, 2).join(' • ')}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '0.82rem', borderTop: '1px solid var(--border)', paddingTop: '8px' }}>
                      <span style={{ fontWeight: 800, color: 'var(--navy-900)' }}>
                        {formatInr(match.mentor.feeInr)} / {match.mentor.sessionDurationMins}m
                      </span>
                      <span>•</span>
                      <span style={{ color: 'var(--teal-600)', fontWeight: 600 }}>
                        <Clock size={12} style={{ verticalAlign: 'middle' }} /> {match.mentor.nextAvailableSlot}
                      </span>
                      <span>•</span>
                      <span style={{ color: 'var(--amber-600)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Star size={12} fill="currentColor" /> {match.mentor.sampleRating} (sample)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {currentStep.key === 'request_sent' && (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div
                style={{
                  width: '62px',
                  height: '62px',
                  borderRadius: '999px',
                  background: 'var(--amber-50)',
                  border: '2px solid #fde68a',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 16px',
                }}
              >
                <Clock size={28} color="var(--amber-600)" />
              </div>
              <h3 style={{ marginBottom: '8px' }}>Match Request Sent to Dr. Priya Nair</h3>
              {priyaMatch && (
                <div
                  style={{
                    background: '#fff',
                    border: '1px solid var(--border)',
                    borderRadius: '14px',
                    padding: '16px',
                    textAlign: 'left',
                    maxWidth: '420px',
                    margin: '0 auto 14px',
                  }}
                >
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--amber-600)', marginBottom: '8px' }}>
                    BOOKING DETAILS • No real payment
                  </div>
                  <div style={{ fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Mentor:</span>
                      <strong>{priyaMatch.mentor.name}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Session:</span>
                      <strong>{priyaMatch.mentor.nextAvailableSlot}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Mentor Fee (demo):</span>
                      <strong>{formatInr(priyaMatch.mentor.feeInr)}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                      <span>Platform Fee (5% demo):</span>
                      <span>{formatInr(Math.round(priyaMatch.mentor.feeInr * 0.05))}</span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontWeight: 800,
                        paddingTop: '6px',
                        borderTop: '1px solid var(--border)',
                        fontSize: '1rem',
                        color: 'var(--indigo-600)',
                      }}
                    >
                      <span>Total (upon acceptance):</span>
                      <span>{formatInr(priyaMatch.mentor.feeInr + Math.round(priyaMatch.mentor.feeInr * 0.05))}</span>
                    </div>
                  </div>
                </div>
              )}
              <p style={{ fontSize: '0.86rem', color: 'var(--navy-700)' }}>
                Next: Click <strong>Continue</strong> to switch to the Mentor workspace and accept this request.
              </p>
            </div>
          )}

          {currentStep.key === 'mentor_accepts' && (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div
                style={{
                  width: '62px',
                  height: '62px',
                  borderRadius: '999px',
                  background: 'var(--teal-50)',
                  border: '2px solid #99f6e4',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 16px',
                }}
              >
                <UserCheck size={28} color="var(--teal-600)" />
              </div>
              <h3 style={{ marginBottom: '8px' }}>Dr. Priya Nair — Mentor Workspace</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--navy-700)', marginBottom: '16px' }}>
                The mentor can see the student's idea summary, AI match score, and INR fee before deciding.
              </p>

              {demoAcceptedRequest ? (
                <div
                  style={{
                    background: 'var(--teal-50)',
                    border: '1px solid #99f6e4',
                    borderRadius: '14px',
                    padding: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    justifyContent: 'center',
                    maxWidth: '380px',
                    margin: '0 auto',
                  }}
                >
                  <CheckCircle2 size={22} color="var(--teal-600)" />
                  <span style={{ fontWeight: 700, color: 'var(--teal-600)' }}>
                    Request already accepted! Continue →
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn btn-teal"
                  onClick={handleAcceptRequest}
                  style={{ fontSize: '1rem', padding: '12px 24px' }}
                >
                  <CheckCircle2 size={18} /> Accept GreenPulse Request & Confirm Session
                </button>
              )}
            </div>
          )}

          {currentStep.key === 'roadmap' && (
            <div>
              {demoAcceptedRequest ? (
                <div
                  style={{
                    background: 'var(--teal-50)',
                    border: '1px solid #99f6e4',
                    borderRadius: '14px',
                    padding: '14px',
                    display: 'flex',
                    gap: '10px',
                    alignItems: 'center',
                    marginBottom: '16px',
                  }}
                >
                  <CheckCircle2 size={20} color="var(--teal-600)" style={{ flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--teal-600)' }}>
                      Mentor Assigned: Dr. Priya Nair
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--navy-700)' }}>
                      Session at {demoAcceptedRequest.selectedSlot} •{' '}
                      Total: {formatInr(demoAcceptedRequest.totalInr)} (demo)
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    background: 'var(--amber-50)',
                    border: '1px solid #fde68a',
                    borderRadius: '14px',
                    padding: '12px 14px',
                    marginBottom: '14px',
                    fontSize: '0.86rem',
                    color: '#92400e',
                  }}
                >
                  Go back to "Mentor Accepts" and accept the request to see the full roadmap + booking.
                </div>
              )}
              <div
                style={{
                  background: '#fff',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  padding: '16px',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={16} color="var(--indigo-600)" /> Startup Roadmap — Sample Milestones
                </div>
                {[
                  { phase: 'Problem Validation', title: 'Interview 10 potential users', done: false },
                  { phase: 'Problem Validation', title: 'Write a one-paragraph problem statement', done: false },
                  { phase: 'Solution Design', title: 'Build a paper prototype', done: false },
                  { phase: 'Mentor & Pitch Prep', title: 'Craft 90-sec pitch with Pitch Coach', done: false },
                ].map((task, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      gap: '8px',
                      alignItems: 'center',
                      padding: '8px 0',
                      borderBottom: i < 3 ? '1px solid var(--border)' : 'none',
                    }}
                  >
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: '999px',
                        border: '2px solid var(--border)',
                        background: '#fff',
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{task.title}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{task.phase}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStep.key === 'done' && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '999px',
                  background: 'var(--teal-50)',
                  border: '2px solid #99f6e4',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 16px',
                }}
              >
                <CheckCircle2 size={32} color="var(--teal-600)" />
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>
                You've seen the full VentureBridge AI journey!
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--navy-700)', maxWidth: '440px', margin: '0 auto 20px' }}>
                From idea readiness to AI mentor matching, transparent INR fees, mentor acceptance, and a startup roadmap — all in a single connected flow.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={onClose}
                >
                  Explore the Full Platform
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleReset}
                >
                  <RefreshCw size={14} /> Run Demo Again
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer nav */}
        <div
          style={{
            padding: '14px 20px',
            background: 'var(--navy-900)',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <button
            type="button"
            onClick={back}
            disabled={stepIndex === 0}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              borderRadius: '10px',
              color: stepIndex === 0 ? '#475569' : '#e2e8f0',
              padding: '9px 14px',
              fontSize: '0.86rem',
              fontWeight: 600,
              cursor: stepIndex === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            <ArrowLeft size={15} /> Back
          </button>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.76rem',
                color: '#94a3b8',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={autoAdvance}
                onChange={(e) => setAutoAdvance(e.target.checked)}
              />
              Auto-advance
            </label>
          </div>

          {!isLastStep ? (
            currentStep.key === 'mentor_accepts' && !demoAcceptedRequest ? (
              <span style={{ color: '#94a3b8', fontSize: '0.82rem' }}>
                Accept request above to continue
              </span>
            ) : (
              <button
                type="button"
                onClick={advance}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'linear-gradient(135deg, var(--indigo-600), var(--teal-600))',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#fff',
                  padding: '9px 18px',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(67,56,202,0.4)',
                }}
              >
                Continue <ArrowRight size={15} />
              </button>
            )
          ) : (
            <button
              type="button"
              className="btn btn-teal btn-sm"
              onClick={onClose}
            >
              Explore Platform
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
