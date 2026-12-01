import React, { useState } from 'react';
import { CheckCircle2, Circle, Clock, Edit2, Save } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { RoadmapTask, RoadmapTaskStatus } from '../types';

interface StartupRoadmapProps {
  ideaId: string;
}

const STATUS_LABELS: Record<RoadmapTaskStatus, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  complete: 'Complete',
};

const STATUS_COLORS: Record<RoadmapTaskStatus, string> = {
  not_started: 'var(--text-muted)',
  in_progress: 'var(--amber-600)',
  complete: 'var(--teal-600)',
};

function groupByPhase(tasks: RoadmapTask[]): Record<string, RoadmapTask[]> {
  return tasks.reduce<Record<string, RoadmapTask[]>>((acc, task) => {
    if (!acc[task.phase]) acc[task.phase] = [];
    acc[task.phase].push(task);
    return acc;
  }, {});
}

export const StartupRoadmap: React.FC<StartupRoadmapProps> = ({ ideaId }) => {
  const { roadmapTasks, updateRoadmapTask, ensureRoadmap } = useAppState();

  React.useEffect(() => {
    ensureRoadmap(ideaId);
  }, [ideaId, ensureRoadmap]);

  const tasks = roadmapTasks.filter((t) => t.ideaId === ideaId);
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'complete').length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const [editingEvidence, setEditingEvidence] = useState<string | null>(null);
  const [evidenceDraft, setEvidenceDraft] = useState('');

  const cycleStatus = (task: RoadmapTask) => {
    const next: RoadmapTaskStatus =
      task.status === 'not_started'
        ? 'in_progress'
        : task.status === 'in_progress'
          ? 'complete'
          : 'not_started';
    updateRoadmapTask(task.id, { status: next });
  };

  const grouped = groupByPhase(tasks);

  return (
    <div className="card-depth">
      {/* Header & Progress Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        <div>
          <h3 style={{ fontSize: '1.1rem' }}>Startup Roadmap</h3>
          <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
            {done} of {total} milestones complete — click any task to cycle its status.
          </p>
        </div>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '1.3rem',
            color: pct >= 75 ? 'var(--teal-600)' : pct >= 40 ? 'var(--amber-600)' : 'var(--navy-700)',
          }}
        >
          {pct}%
        </div>
      </div>

      {/* Overall bar */}
      <div
        style={{
          height: '8px',
          borderRadius: '999px',
          background: '#e2e8f0',
          overflow: 'hidden',
          marginBottom: '22px',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background:
              pct >= 75
                ? 'var(--teal-600)'
                : pct >= 40
                  ? 'var(--amber-600)'
                  : 'var(--indigo-600)',
            borderRadius: '999px',
            transition: 'width 0.5s ease',
          }}
        />
      </div>

      {/* Grouped tasks */}
      {Object.entries(grouped).map(([phase, phaseTasks]) => (
        <div key={phase} style={{ marginBottom: '20px' }}>
          <div
            style={{
              fontSize: '0.76rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--indigo-600)',
              marginBottom: '8px',
            }}
          >
            {phase}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {phaseTasks.map((task) => (
              <div
                key={task.id}
                className="roadmap-task"
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  background: task.status === 'complete' ? 'var(--teal-50)' : task.status === 'in_progress' ? 'var(--amber-50)' : '#fff',
                  borderColor: task.status === 'complete' ? '#99f6e4' : task.status === 'in_progress' ? '#fde68a' : 'var(--border)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => cycleStatus(task)}
                    aria-label={`Status: ${STATUS_LABELS[task.status]}. Click to advance.`}
                    title="Click to change status: Not Started → In Progress → Complete"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0,
                      marginTop: '1px',
                      flexShrink: 0,
                      color: STATUS_COLORS[task.status],
                    }}
                  >
                    {task.status === 'complete' ? (
                      <CheckCircle2 size={20} />
                    ) : task.status === 'in_progress' ? (
                      <Clock size={20} />
                    ) : (
                      <Circle size={20} />
                    )}
                  </button>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '8px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: '0.9rem',
                          textDecoration: task.status === 'complete' ? 'line-through' : 'none',
                          color: task.status === 'complete' ? 'var(--text-muted)' : 'var(--navy-900)',
                        }}
                      >
                        {task.title}
                      </span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: STATUS_COLORS[task.status],
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {STATUS_LABELS[task.status]}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.82rem', color: 'var(--navy-700)', marginTop: '3px' }}>
                      {task.description}
                    </p>

                    {/* Evidence note for completed tasks */}
                    {task.status === 'complete' && (
                      <div style={{ marginTop: '8px' }}>
                        {editingEvidence === task.id ? (
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                            <textarea
                              className="textarea"
                              style={{ minHeight: '54px', fontSize: '0.8rem' }}
                              placeholder="Add a short note about what you learned or achieved..."
                              value={evidenceDraft}
                              onChange={(e) => setEvidenceDraft(e.target.value)}
                            />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <button
                                type="button"
                                className="btn btn-teal btn-sm"
                                onClick={() => {
                                  updateRoadmapTask(task.id, { evidenceNote: evidenceDraft });
                                  setEditingEvidence(null);
                                }}
                              >
                                <Save size={13} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => setEditingEvidence(null)}
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '6px',
                              fontSize: '0.8rem',
                              color: 'var(--teal-600)',
                            }}
                          >
                            <span style={{ flex: 1 }}>
                              {task.evidenceNote
                                ? `📌 ${task.evidenceNote}`
                                : 'Add a learning or outcome note...'}
                            </span>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ padding: '2px 6px', fontSize: '0.75rem' }}
                              onClick={() => {
                                setEvidenceDraft(task.evidenceNote);
                                setEditingEvidence(task.id);
                              }}
                            >
                              <Edit2 size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {tasks.length === 0 && (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '20px' }}>
          Roadmap generating…
        </p>
      )}
    </div>
  );
};
