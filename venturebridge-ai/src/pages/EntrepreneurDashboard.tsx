import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  Lightbulb,
  Map,
  Plus,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Users,
  Video,
  X,
} from 'lucide-react';
import { IdeaReadinessCard } from '../components/IdeaReadinessCard';
import { IdeaWizard } from '../components/IdeaWizard';
import { MentorRecommendations } from '../components/MentorRecommendations';
import { PitchCoachPanel } from '../components/PitchCoachPanel';
import { StartupRoadmap } from '../components/StartupRoadmap';
import { useAppState } from '../context/AppStateContext';
import { STAGE_LABELS, type IdeaStatus, type Opportunity } from '../types';
import { computeReadiness } from '../utils/features';
import { formatInr } from '../utils/matching';

const PROGRESS_STEPS: { key: IdeaStatus; label: string }[] = [
  { key: 'draft', label: 'Draft' },
  { key: 'submitted', label: 'Idea Submitted' },
  { key: 'mentor_requested', label: 'Mentor Requested' },
  { key: 'mentor_assigned', label: 'Mentor Assigned' },
  { key: 'in_progress', label: 'Building Next Step' },
];

export const EntrepreneurDashboard: React.FC = () => {
  const {
    auth,
    ideas,
    activeIdeaId,
    setActiveIdeaId,
    mentors,
    requests,
    sessions,
    feedbackTasks,
    opportunities,
    toggleTaskCompleted,
    loginAsDemo,
  } = useAppState();

  const activeIdea =
    ideas.find((i) => i.id === activeIdeaId) ?? ideas[0];

  const [tab, setTab] = useState<'overview' | 'readiness' | 'mentors' | 'roadmap' | 'pitch' | 'wizard'>(() =>
    activeIdea?.status === 'draft' && !activeIdea.title ? 'wizard' : 'overview',
  );
  const [creatingNew, setCreatingNew] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);

  const pendingRequest = requests.find(
    (r) => r.ideaId === activeIdea?.id && r.status === 'pending',
  );
  const acceptedRequest = requests.find(
    (r) => r.ideaId === activeIdea?.id && r.status === 'accepted',
  );
  const assignedMentor = mentors.find(
    (m) => m.id === activeIdea?.assignedMentorId,
  );
  const requestedMentor = mentors.find(
    (m) => m.id === (pendingRequest?.mentorId ?? activeIdea?.requestedMentorId),
  );
  const upcomingSessions = sessions.filter(
    (s) => s.ideaId === activeIdea?.id && s.status === 'upcoming',
  );
  const ideaTasks = feedbackTasks.filter((t) => t.ideaId === activeIdea?.id);

  const suggestedOpps = useMemo(() => {
    if (!activeIdea) return opportunities;
    const sorted = [...opportunities].sort((a, b) => {
      const aMatch = a.domain === activeIdea.domain ? 1 : 0;
      const bMatch = b.domain === activeIdea.domain ? 1 : 0;
      return bMatch - aMatch;
    });
    return sorted;
  }, [opportunities, activeIdea]);

  const currentStepIndex = PROGRESS_STEPS.findIndex(
    (s) => s.key === (activeIdea?.status ?? 'draft'),
  );

  return (
    <main className="dashboard-shell">
      <div className="container">
        {/* Welcome Banner */}
        <div className="dashboard-banner">
          <div>
            <div style={{ fontSize: '0.82rem', color: '#5eead4', fontWeight: 600, marginBottom: '4px' }}>
              ENTREPRENEUR WORKSPACE • {auth?.subtitle ?? 'Student Innovator'}
            </div>
            <h1 style={{ fontSize: '1.6rem', marginBottom: '4px' }}>
              Welcome back, {auth?.userName.split(' ')[0] ?? 'Founder'}
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '0.92rem' }}>
              Explain your idea, compare transparent INR mentor fees, and track your
              next startup milestone.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <select
              aria-label="Select active student idea"
              className="select"
              style={{ width: 'auto', minWidth: '220px', fontSize: '0.86rem' }}
              value={activeIdea?.id ?? ''}
              onChange={(e) => {
                setActiveIdeaId(e.target.value);
                setCreatingNew(false);
                setTab('overview');
              }}
            >
              {ideas.map((idea) => (
                <option key={idea.id} value={idea.id}>
                  {idea.title ? idea.title.slice(0, 38) : 'Untitled Draft'} (
                  {STAGE_LABELS[idea.stage]})
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-teal btn-sm"
              onClick={() => {
                setCreatingNew(true);
                setTab('wizard');
              }}
            >
              <Plus size={15} /> Add New Idea
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="tab-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'overview'}
            className={`tab-btn ${tab === 'overview' ? 'active' : ''}`}
            onClick={() => {
              setCreatingNew(false);
              setTab('overview');
            }}
          >
            <Lightbulb size={16} /> Dashboard &amp; Progress
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'readiness'}
            className={`tab-btn ${tab === 'readiness' ? 'active' : ''}`}
            onClick={() => {
              setCreatingNew(false);
              setTab('readiness');
            }}
          >
            <TrendingUp size={16} /> Readiness Report
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'mentors'}
            className={`tab-btn ${tab === 'mentors' ? 'active' : ''}`}
            onClick={() => {
              setCreatingNew(false);
              setTab('mentors');
            }}
          >
            <Users size={16} /> Find Mentors
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'roadmap'}
            className={`tab-btn ${tab === 'roadmap' ? 'active' : ''}`}
            onClick={() => {
              setCreatingNew(false);
              setTab('roadmap');
            }}
          >
            <Map size={16} /> Roadmap
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pitch'}
            className={`tab-btn ${tab === 'pitch' ? 'active' : ''}`}
            onClick={() => {
              setCreatingNew(false);
              setTab('pitch');
            }}
          >
            <Sparkles size={16} /> Pitch Coach
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'wizard'}
            className={`tab-btn ${tab === 'wizard' ? 'active' : ''}`}
            onClick={() => {
              setCreatingNew(false);
              setTab('wizard');
            }}
          >
            <Edit3 size={16} /> {creatingNew ? 'Add New Idea' : 'Edit Idea Details'}
          </button>
        </div>

        {/* Tab 1: Overview */}
        {tab === 'overview' && activeIdea && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Next Useful Action Callout */}
            <div className="next-action-callout">
              <div>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--indigo-600)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Recommended Next Step
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--navy-900)', marginTop: '2px' }}>
                  {assignedMentor
                    ? `Prepare for your session with ${assignedMentor.name} and complete your next-step tasks below.`
                    : pendingRequest && requestedMentor
                      ? `Your match request to ${requestedMentor.name} is pending. You can preview acceptance in Mentor Demo.`
                      : activeIdea.status === 'draft'
                        ? 'Finish your 3-step idea profile to unlock AI-assisted mentor matches.'
                        : 'Compare your AI-assisted mentor matches and transparent INR fees to send a request.'}
                </div>
              </div>
              {assignedMentor ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setTab('mentors')}
                >
                  Explore More Mentors
                </button>
              ) : pendingRequest ? (
                <button
                  type="button"
                  className="btn btn-teal btn-sm"
                  onClick={() => loginAsDemo('mentor')}
                >
                  Open Mentor Demo <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    setTab(activeIdea.status === 'draft' ? 'wizard' : 'mentors')
                  }
                >
                  {activeIdea.status === 'draft'
                    ? 'Complete Idea Profile'
                    : 'View Mentor Matches'}{' '}
                  <ArrowRight size={14} />
                </button>
              )}
            </div>

            {/* Idea Status & Progress Tracker */}
            <section className="card-depth">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '18px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                    <span className="badge badge-indigo">{activeIdea.domain}</span>
                    <span className="badge badge-navy">
                      Stage: {STAGE_LABELS[activeIdea.stage]}
                    </span>
                    <span className="badge badge-teal">
                      Budget: {formatInr(activeIdea.budgetInr)} / session
                    </span>
                  </div>
                  <h2 style={{ fontSize: '1.3rem' }}>
                    {activeIdea.title || 'Untitled Draft Idea'}
                  </h2>
                  <p style={{ color: 'var(--navy-700)', fontSize: '0.9rem', marginTop: '4px' }}>
                    {activeIdea.pitchSummary ||
                      'Complete your 3-step idea profile to unlock AI-assisted mentor matching.'}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setCreatingNew(false);
                      setTab('wizard');
                    }}
                  >
                    <Edit3 size={14} /> Update Idea
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setTab('mentors')}
                  >
                    <RefreshCw size={14} />{' '}
                    {assignedMentor ? 'Ask for Another Match' : 'Find Mentors'}
                  </button>
                </div>
              </div>

              {/* 5-step tracker */}
              <div className="stepper" aria-label="Idea progress tracker">
                {PROGRESS_STEPS.map((st, idx) => {
                  const isDone = idx < currentStepIndex;
                  const isActive = idx === currentStepIndex;
                  return (
                    <React.Fragment key={st.key}>
                      <div
                        className={`step-item ${isDone ? 'done' : ''} ${
                          isActive ? 'active' : ''
                        }`}
                      >
                        <span className="step-dot">
                          {isDone ? <CheckCircle2 size={14} /> : idx + 1}
                        </span>
                        {st.label}
                      </div>
                      {idx < PROGRESS_STEPS.length - 1 && (
                        <div className={`step-line ${isDone ? 'done' : ''}`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {activeIdea.status !== 'draft' && (() => {
                const readiness = computeReadiness(activeIdea);
                return (
                  <div
                    style={{
                      marginTop: '16px',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      background: 'var(--bg-warm)',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <TrendingUp size={18} color="var(--indigo-600)" />
                      <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                        Idea Readiness Score: <strong>{readiness.overallScore}/100</strong> (
                        {readiness.overallScore >= 75
                          ? 'Launch Ready'
                          : readiness.overallScore >= 50
                            ? 'Developing'
                            : 'Early Stage'}
                        )
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setTab('readiness')}
                    >
                      View Readiness Report <ArrowRight size={14} />
                    </button>
                  </div>
                );
              })()}
            </section>

            {/* Mentor Assignment & Upcoming Sessions */}
            <div className="grid-2">
              {/* Assigned / Requested Mentor Card */}
              <section className="card-depth">
                <h3 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>
                  Mentor Status
                </h3>

                {assignedMentor ? (
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        background: 'var(--teal-50)',
                        border: '1px solid #99f6e4',
                        borderRadius: '12px',
                        padding: '12px 14px',
                        marginBottom: '14px',
                      }}
                    >
                      <span style={{ fontWeight: 700, color: 'var(--teal-600)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <CheckCircle2 size={16} /> Mentor Assigned &amp; Confirmed
                      </span>
                      <span className="demo-pill">Demo Match</span>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
                      <div className="avatar" style={{ background: assignedMentor.avatarColor }}>
                        {assignedMentor.avatarInitials}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                          {assignedMentor.name}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          {assignedMentor.role}
                        </div>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.86rem', color: 'var(--navy-700)', marginBottom: '12px' }}>
                      Session Fee: <strong>{formatInr(assignedMentor.feeInr)}</strong> /{' '}
                      {assignedMentor.sessionDurationMins} mins
                      {acceptedRequest && (
                        <span>
                          {' '}
                          • Total w/ 5% demo fee:{' '}
                          <strong>{formatInr(acceptedRequest.totalInr)}</strong>
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setTab('mentors')}
                    >
                      Browse Other Mentors
                    </button>
                  </div>
                ) : pendingRequest && requestedMentor ? (
                  <div>
                    <div
                      style={{
                        background: 'var(--amber-50)',
                        border: '1px solid #fde68a',
                        borderRadius: '12px',
                        padding: '12px 14px',
                        marginBottom: '14px',
                      }}
                    >
                      <div style={{ fontWeight: 700, color: '#92400e', fontSize: '0.9rem', marginBottom: '4px' }}>
                        Match Request Sent — Awaiting Mentor Acceptance
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#78350f' }}>
                        Requested <strong>{requestedMentor.name}</strong> for{' '}
                        <strong>{pendingRequest.selectedSlot}</strong> • Total:{' '}
                        <strong>{formatInr(pendingRequest.totalInr)}</strong> (example demo
                        price, no payment taken).
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-teal btn-sm"
                      onClick={() => loginAsDemo('mentor')}
                    >
                      Switch to Mentor Demo to Accept Request <ArrowRight size={14} />
                    </button>
                  </div>
                ) : (
                  <div style={{ padding: '12px 0' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '14px' }}>
                      No mentor requested yet. View your AI-assisted matches with upfront
                      INR fees and pick your best fit.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setTab('mentors')}
                    >
                      <Sparkles size={14} /> View Mentor Recommendations
                    </button>
                  </div>
                )}
              </section>

              {/* Upcoming Sessions Card */}
              <section className="card-depth">
                <h3 style={{ fontSize: '1.1rem', marginBottom: '12px' }}>
                  Upcoming Sessions
                </h3>
                {upcomingSessions.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Once a mentor accepts your match request, your confirmed session card
                    and transparent cost breakdown will appear here.
                  </p>
                ) : (
                  upcomingSessions.map((sess) => {
                    const mentor = mentors.find((m) => m.id === sess.mentorId);
                    return (
                      <div
                        key={sess.id}
                        style={{
                          border: '1px solid var(--border)',
                          borderRadius: '14px',
                          padding: '14px',
                          background: 'var(--bg-warm)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span className="badge badge-teal">Confirmed Session</span>
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {sess.durationMins} mins • {sess.mode}
                          </span>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '4px' }}>
                          1:1 with {mentor?.name ?? 'Assigned Mentor'}
                        </div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--navy-700)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: '6px' }}>
                          <Clock size={14} /> {sess.scheduledSlot}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--indigo-600)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: '8px' }}>
                          <Video size={14} /> {sess.demoLocationOrLink}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: '8px' }}>
                          Mentor Fee: {formatInr(sess.mentorFeeInr)} + Demo Platform Fee:{' '}
                          {formatInr(sess.platformFeeInr)} ={' '}
                          <strong style={{ color: 'var(--navy-900)' }}>
                            {formatInr(sess.totalInr)}
                          </strong>{' '}
                          (No real payment processed)
                        </div>
                      </div>
                    );
                  })
                )}
              </section>
            </div>

            {/* Mentor Feedback & Next-Step Tasks */}
            <section className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem' }}>Mentor Feedback &amp; Next-Step Tasks</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Actionable milestones assigned by your mentor to move your startup forward.
                  </p>
                </div>
                <span className="badge badge-navy">
                  {ideaTasks.filter((t) => t.completed).length} / {ideaTasks.length} Done
                </span>
              </div>

              {ideaTasks.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No feedback tasks yet. After your mentor accepts and reviews your project,
                  they can assign next-step tasks directly here.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {ideaTasks.map((task) => (
                    <div
                      key={task.id}
                      style={{
                        border: '1px solid var(--border)',
                        borderRadius: '12px',
                        padding: '14px',
                        display: 'flex',
                        gap: '12px',
                        alignItems: 'flex-start',
                        background: task.completed ? '#f8fafc' : '#ffffff',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskCompleted(task.id)}
                        aria-label={`Mark "${task.taskTitle}" as ${
                          task.completed ? 'incomplete' : 'complete'
                        }`}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 2,
                          color: task.completed ? 'var(--teal-600)' : 'var(--text-muted)',
                        }}
                      >
                        {task.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                      </button>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.95rem',
                            textDecoration: task.completed ? 'line-through' : 'none',
                            color: task.completed ? 'var(--text-muted)' : 'var(--navy-900)',
                          }}
                        >
                          {task.taskTitle}
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--navy-700)', marginTop: '4px' }}>
                          “{task.feedbackText}” — <strong>{task.mentorName}</strong>
                        </p>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                          Target date: {task.dueDate}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Suggested Opportunities */}
            <section className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem' }}>
                    Suggested Challenges, Grants &amp; Incubators
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Prioritized for {activeIdea.domain} • Sample demo opportunities
                  </p>
                </div>
                <span className="demo-pill">Sample Demo Data</span>
              </div>

              <div className="grid-2">
                {suggestedOpps.map((opp) => (
                  <div
                    key={opp.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: '14px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span className="badge badge-indigo">{opp.type}</span>
                        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          <Calendar size={12} style={{ verticalAlign: 'middle' }} /> {opp.deadline}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.98rem', marginBottom: '4px' }}>
                        {opp.title}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--teal-600)', fontWeight: 600 }}>
                        <Award size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {opp.rewardOrGrant}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedOpp(opp)}
                    >
                      View Eligibility &amp; Details
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Tab 1b: Idea Readiness Report */}
        {tab === 'readiness' && activeIdea && (
          <IdeaReadinessCard report={computeReadiness(activeIdea)} />
        )}

        {/* Tab 2: Mentor Recommendations */}
        {tab === 'mentors' && activeIdea && (
          <MentorRecommendations
            idea={activeIdea}
            onRequestSent={() => setTab('overview')}
          />
        )}

        {/* Tab 3: Startup Roadmap */}
        {tab === 'roadmap' && activeIdea && (
          <StartupRoadmap ideaId={activeIdea.id} />
        )}

        {/* Tab 4: Pitch Coach */}
        {tab === 'pitch' && activeIdea && (
          <PitchCoachPanel idea={activeIdea} />
        )}

        {/* Tab 5: Idea Wizard */}
        {tab === 'wizard' && (
          <IdeaWizard
            initialIdea={creatingNew ? undefined : activeIdea}
            onSubmitted={() => {
              setCreatingNew(false);
              setTab('mentors');
            }}
            onCancel={() => {
              setCreatingNew(false);
              setTab('overview');
            }}
          />
        )}
      </div>

      {/* Opportunity Details Modal */}
      {selectedOpp && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="opp-modal-title"
        >
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div>
                <span className="badge badge-indigo" style={{ marginBottom: '8px' }}>
                  {selectedOpp.type} • Sample Demo
                </span>
                <h2 id="opp-modal-title" style={{ fontSize: '1.25rem' }}>
                  {selectedOpp.title}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedOpp(null)}
                aria-label="Close details"
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--indigo-600)', fontWeight: 600, marginBottom: '10px' }}>
              {selectedOpp.organizer} • Domain: {selectedOpp.domain}
            </p>
            <p style={{ fontSize: '0.92rem', color: 'var(--navy-700)', marginBottom: '14px' }}>
              {selectedOpp.description}
            </p>
            <div style={{ background: 'var(--bg-warm)', padding: '12px 14px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.86rem' }}>
              <div>
                <strong>Support / Prize:</strong> {selectedOpp.rewardOrGrant}
              </div>
              <div style={{ marginTop: '4px' }}>
                <strong>Eligibility:</strong> {selectedOpp.eligibility}
              </div>
              <div style={{ marginTop: '4px' }}>
                <strong>Sample Deadline:</strong> {selectedOpp.deadline}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSelectedOpp(null)}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
