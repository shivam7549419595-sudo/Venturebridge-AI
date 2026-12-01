import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Inbox,
  Send,
  Settings,
  Sparkles,
  Users,
  Video,
  XCircle,
} from 'lucide-react';
import { MentorProfileEditor } from '../components/MentorProfileEditor';
import { useAppState } from '../context/AppStateContext';
import { STAGE_LABELS } from '../types';
import { formatInr } from '../utils/matching';

export const MentorDashboard: React.FC = () => {
  const {
    mentors,
    activeMentorId,
    ideas,
    requests,
    sessions,
    feedbackTasks,
    respondToRequest,
    updateMentorProfile,
    addFeedbackTask,
    loginAsDemo,
  } = useAppState();

  const [selectedMentorId, setSelectedMentorId] = useState(activeMentorId);
  const currentMentor =
    mentors.find((m) => m.id === selectedMentorId) ?? mentors[0];

  const [tab, setTab] = useState<'requests' | 'projects' | 'profile'>('requests');
  const [taskDrafts, setTaskDrafts] = useState<
    Record<string, { feedback: string; task: string; due: string }>
  >({});

  const pendingRequests = requests.filter(
    (r) => r.mentorId === currentMentor.id && r.status === 'pending',
  );
  const assignedIdeas = ideas.filter(
    (i) => i.assignedMentorId === currentMentor.id,
  );
  const upcomingSessions = sessions.filter(
    (s) => s.mentorId === currentMentor.id && s.status === 'upcoming',
  );

  const handleAssignTask = (ideaId: string) => {
    const draft = taskDrafts[ideaId];
    if (!draft?.task?.trim() || !draft?.feedback?.trim()) return;
    addFeedbackTask({
      ideaId,
      mentorId: currentMentor.id,
      mentorName: currentMentor.name,
      feedbackText: draft.feedback.trim(),
      taskTitle: draft.task.trim(),
      dueDate: draft.due || '2026-12-10',
    });
    setTaskDrafts((prev) => ({
      ...prev,
      [ideaId]: { feedback: '', task: '', due: '2026-12-10' },
    }));
  };

  return (
    <main className="dashboard-shell">
      <div className="container">
        {/* Banner */}
        <div
          className="dashboard-banner"
          style={{
            background:
              'linear-gradient(135deg, #0f172a 0%, #134e4a 70%, #0d9488 100%)',
          }}
        >
          <div>
            <div style={{ fontSize: '0.82rem', color: '#99f6e4', fontWeight: 600, marginBottom: '4px' }}>
              MENTOR WORKSPACE • {currentMentor.role}
            </div>
            <h1 style={{ fontSize: '1.6rem', marginBottom: '4px' }}>
              Welcome, {currentMentor.name}
            </h1>
            <p style={{ color: '#e2e8f0', fontSize: '0.92rem' }}>
              Current Fee: <strong>{formatInr(currentMentor.feeInr)}</strong> /{' '}
              {currentMentor.sessionDurationMins} mins •{' '}
              {currentMentor.isAvailable ? 'Accepting requests' : 'Paused'} • Next:{' '}
              {currentMentor.nextAvailableSlot}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <select
              aria-label="Switch demo mentor profile"
              className="select"
              style={{ width: 'auto', minWidth: '210px', fontSize: '0.86rem' }}
              value={currentMentor.id}
              onChange={(e) => setSelectedMentorId(e.target.value)}
            >
              {mentors.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({formatInr(m.feeInr)})
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setTab('profile')}
            >
              <Settings size={14} /> Edit Fee &amp; Availability
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="tab-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'requests'}
            className={`tab-btn ${tab === 'requests' ? 'active' : ''}`}
            onClick={() => setTab('requests')}
          >
            <Inbox size={16} /> Student Requests ({pendingRequests.length}) &amp; Sessions (
            {upcomingSessions.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'projects'}
            className={`tab-btn ${tab === 'projects' ? 'active' : ''}`}
            onClick={() => setTab('projects')}
          >
            <Users size={16} /> Assigned Projects ({assignedIdeas.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            className={`tab-btn ${tab === 'profile' ? 'active' : ''}`}
            onClick={() => setTab('profile')}
          >
            <Settings size={16} /> Profile &amp; Fee Settings
          </button>
        </div>

        {/* Tab 1: Requests & Upcoming Sessions */}
        {tab === 'requests' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* Next Useful Action Callout */}
            <div className="next-action-callout" style={{ borderLeftColor: 'var(--teal-600)' }}>
              <div>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--teal-600)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Mentor Summary
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--navy-900)', marginTop: '2px' }}>
                  {pendingRequests.length > 0
                    ? `${pendingRequests.length} student match request${pendingRequests.length > 1 ? 's' : ''} awaiting your review.`
                    : assignedIdeas.length > 0
                      ? `You are mentoring ${assignedIdeas.length} student startup${assignedIdeas.length > 1 ? 's' : ''}. Assign next-step tasks in Assigned Projects.`
                      : 'Your profile is live. Update your availability or INR fee anytime in Profile & Fee Settings.'}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setTab(pendingRequests.length > 0 ? 'projects' : 'profile')}
              >
                {pendingRequests.length > 0 ? 'View Assigned Projects' : 'Edit Fee & Availability'}
              </button>
            </div>

            {/* Incoming Requests */}
            <section className="card-depth">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <h2 style={{ fontSize: '1.2rem' }}>New Student Match Requests</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Review the student’s idea summary, AI match context, and session fee
                    before accepting.
                  </p>
                </div>
                <span className="badge badge-indigo">
                  {pendingRequests.length} Pending
                </span>
              </div>

              {pendingRequests.length === 0 ? (
                <div style={{ padding: '20px 0', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                  No pending requests for {currentMentor.name} right now. You can switch
                  to the Entrepreneur Demo to submit or request a match, or select another
                  mentor profile above.
                  <div style={{ marginTop: '12px' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => loginAsDemo('entrepreneur')}
                    >
                      Go to Entrepreneur Demo
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {pendingRequests.map((req) => {
                    const idea = ideas.find((i) => i.id === req.ideaId);
                    if (!idea) return null;

                    return (
                      <div
                        key={req.id}
                        style={{
                          border: '1px solid var(--border)',
                          borderRadius: '14px',
                          padding: '18px',
                          background: 'var(--bg-warm)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                          <div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                              <span className="badge badge-teal">
                                <Sparkles size={12} /> {req.matchScore}% Match
                              </span>
                              <span className="badge badge-indigo">{idea.domain}</span>
                              <span className="badge badge-navy">
                                {STAGE_LABELS[idea.stage]}
                              </span>
                            </div>
                            <h3 style={{ fontSize: '1.12rem' }}>{idea.title}</h3>
                            <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                              By <strong>{req.entrepreneurName}</strong> ({idea.college})
                            </div>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--navy-900)' }}>
                              {formatInr(req.mentorFeeInr)}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              Your fee ({req.bookingType === 'package' ? 'Package' : 'Single'}) •{' '}
                              {req.selectedSlot}
                            </div>
                          </div>
                        </div>

                        <p style={{ fontSize: '0.88rem', color: 'var(--navy-700)', marginBottom: '10px' }}>
                          <strong>Pitch:</strong> {idea.pitchSummary}
                        </p>

                        {req.noteToMentor && (
                          <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: '10px', padding: '10px 12px', fontSize: '0.84rem', marginBottom: '12px' }}>
                            <strong>Student note:</strong> “{req.noteToMentor}”
                          </div>
                        )}

                        <div style={{ fontSize: '0.8rem', color: 'var(--teal-600)', marginBottom: '14px' }}>
                          <strong>Match context:</strong> {req.matchReasons.join(' • ')}
                        </div>

                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-teal btn-sm"
                            onClick={() => respondToRequest(req.id, 'accepted')}
                          >
                            <CheckCircle2 size={15} /> Accept &amp; Confirm Session
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => respondToRequest(req.id, 'declined')}
                          >
                            <XCircle size={15} /> Decline
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Upcoming Sessions */}
            <section className="card">
              <h2 style={{ fontSize: '1.2rem', marginBottom: '12px' }}>
                Upcoming Mentorship Sessions
              </h2>
              {upcomingSessions.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No confirmed sessions yet. Accept a student request above to schedule a
                  session.
                </p>
              ) : (
                <div className="grid-2">
                  {upcomingSessions.map((sess) => {
                    const idea = ideas.find((i) => i.id === sess.ideaId);
                    return (
                      <div
                        key={sess.id}
                        style={{
                          border: '1px solid var(--border)',
                          borderRadius: '14px',
                          padding: '16px',
                          background: '#ffffff',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <span className="badge badge-teal">Confirmed</span>
                          <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                            {formatInr(sess.mentorFeeInr)}
                          </span>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '4px' }}>
                          {idea?.title ?? 'Student Project'}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                          Student: {sess.entrepreneurName}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--navy-700)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: '4px' }}>
                          <Clock size={14} /> {sess.scheduledSlot} ({sess.durationMins} mins)
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--indigo-600)', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Video size={14} /> {sess.demoLocationOrLink}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 2: Assigned Student Projects & Feedback */}
        {tab === 'projects' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {assignedIdeas.length === 0 ? (
              <div className="card">
                <h2 style={{ fontSize: '1.15rem', marginBottom: '6px' }}>
                  No assigned student projects yet
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Accept a student request in the “Student Requests” tab to start
                  mentoring and assigning next-step tasks.
                </p>
              </div>
            ) : (
              assignedIdeas.map((idea) => {
                const tasks = feedbackTasks.filter((t) => t.ideaId === idea.id);
                const draft = taskDrafts[idea.id] ?? {
                  feedback: '',
                  task: '',
                  due: '2026-12-10',
                };

                return (
                  <article key={idea.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                      <div>
                        <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                          <span className="badge badge-indigo">{idea.domain}</span>
                          <span className="badge badge-teal">
                            {STAGE_LABELS[idea.stage]}
                          </span>
                        </div>
                        <h2 style={{ fontSize: '1.22rem' }}>{idea.title}</h2>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                          Founder: {idea.ownerName} • {idea.college}
                        </div>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.9rem', color: 'var(--navy-700)', marginBottom: '14px' }}>
                      {idea.solution}
                    </p>

                    {/* Existing Tasks */}
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <ClipboardList size={15} color="var(--indigo-600)" /> Assigned
                        Next-Step Tasks ({tasks.length})
                      </div>
                      {tasks.length === 0 ? (
                        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                          No tasks assigned yet. Add your first feedback &amp; milestone below.
                        </p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {tasks.map((t) => (
                            <div
                              key={t.id}
                              style={{
                                padding: '10px 12px',
                                borderRadius: '10px',
                                border: '1px solid var(--border)',
                                background: 'var(--bg-warm)',
                                fontSize: '0.85rem',
                              }}
                            >
                              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                                <strong>{t.taskTitle}</strong>
                                <span
                                  className={`badge ${
                                    t.completed ? 'badge-teal' : 'badge-amber'
                                  }`}
                                >
                                  {t.completed ? 'Completed' : 'In Progress'}
                                </span>
                              </div>
                              <div style={{ color: 'var(--text-muted)', marginTop: '3px' }}>
                                Feedback: “{t.feedbackText}” • Due {t.dueDate}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Add Feedback & Next-Step Task */}
                    <div
                      style={{
                        borderTop: '1px solid var(--border)',
                        paddingTop: '14px',
                      }}
                    >
                      <h3 style={{ fontSize: '0.98rem', marginBottom: '10px' }}>
                        Provide Feedback &amp; Assign Next-Step Task
                      </h3>
                      <div className="form-group">
                        <label className="form-label" htmlFor={`fb-${idea.id}`}>
                          Mentor Feedback
                        </label>
                        <textarea
                          id={`fb-${idea.id}`}
                          className="textarea"
                          style={{ minHeight: '64px' }}
                          placeholder="Share specific guidance on what they should validate next..."
                          value={draft.feedback}
                          onChange={(e) =>
                            setTaskDrafts((prev) => ({
                              ...prev,
                              [idea.id]: { ...draft, feedback: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div className="grid-2">
                        <div className="form-group">
                          <label className="form-label" htmlFor={`task-${idea.id}`}>
                            Next-Step Task
                          </label>
                          <input
                            id={`task-${idea.id}`}
                            className="input"
                            type="text"
                            placeholder="e.g., Interview 5 hostel wardens about water costs"
                            value={draft.task}
                            onChange={(e) =>
                              setTaskDrafts((prev) => ({
                                ...prev,
                                [idea.id]: { ...draft, task: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label" htmlFor={`due-${idea.id}`}>
                            Target Due Date
                          </label>
                          <input
                            id={`due-${idea.id}`}
                            className="input"
                            type="date"
                            value={draft.due}
                            onChange={(e) =>
                              setTaskDrafts((prev) => ({
                                ...prev,
                                [idea.id]: { ...draft, due: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={!draft.feedback.trim() || !draft.task.trim()}
                        onClick={() => handleAssignTask(idea.id)}
                      >
                        <Send size={14} /> Send Feedback &amp; Task to Student
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* Tab 3: Profile & Fee Settings */}
        {tab === 'profile' && (
          <MentorProfileEditor
            key={currentMentor.id}
            mentor={currentMentor}
            onSave={(updated) => {
              updateMentorProfile(updated);
              setTab('requests');
            }}
          />
        )}
      </div>
    </main>
  );
};
