import React from 'react';
import { AlertCircle, CheckCircle2, Info, TrendingUp } from 'lucide-react';
import type { IdeaReadinessReport } from '../types';

interface IdeaReadinessProps {
  report: IdeaReadinessReport;
}

function ScoreRing({ score }: { score: number }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const filled = (score / 100) * circ;
  const color =
    score >= 75 ? 'var(--teal-600)' : score >= 50 ? 'var(--amber-600)' : 'var(--rose-600)';

  return (
    <svg width="92" height="92" aria-label={`Overall readiness score: ${score}%`}>
      <circle cx="46" cy="46" r={r} fill="none" stroke="#e2e8f0" strokeWidth="8" />
      <circle
        cx="46"
        cy="46"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeDasharray={`${filled} ${circ - filled}`}
        strokeLinecap="round"
        strokeDashoffset={circ * 0.25}
        style={{ transition: 'stroke-dasharray 0.6s ease' }}
      />
      <text x="46" y="50" textAnchor="middle" fontSize="18" fontWeight="800" fill={color}>
        {score}
      </text>
      <text x="46" y="62" textAnchor="middle" fontSize="9" fill="#94a3b8">
        / 100
      </text>
    </svg>
  );
}

function DimBar({ score }: { score: number }) {
  const color =
    score >= 75 ? 'var(--teal-600)' : score >= 50 ? 'var(--amber-600)' : 'var(--rose-600)';
  return (
    <div
      style={{
        height: '8px',
        borderRadius: '999px',
        background: '#e2e8f0',
        overflow: 'hidden',
        flex: 1,
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${score}%`,
          background: color,
          borderRadius: '999px',
          transition: 'width 0.5s ease',
        }}
      />
    </div>
  );
}

export const IdeaReadinessCard: React.FC<IdeaReadinessProps> = ({ report }) => {
  const { overallScore, dimensions } = report;
  const label =
    overallScore >= 75
      ? { text: 'Mentor-Ready', icon: <CheckCircle2 size={14} />, cls: 'badge-teal' }
      : overallScore >= 50
        ? { text: 'Getting There', icon: <TrendingUp size={14} />, cls: 'badge-amber' }
        : { text: 'Early Stage', icon: <AlertCircle size={14} />, cls: 'badge-rose' };

  return (
    <div className="card-depth">
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <h3 style={{ fontSize: '1.1rem' }}>Idea Readiness Report</h3>
            <span className={`badge ${label.cls}`}>
              {label.icon} {label.text}
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Info size={13} />
            Demo assessment — based on your submitted idea details. Not AI-generated.
          </p>
        </div>
        <ScoreRing score={overallScore} />
      </div>

      {/* Dimensions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {dimensions.map((dim) => (
          <div key={dim.key}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '6px',
              }}
            >
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{dim.label}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, maxWidth: '300px' }}>
                <DimBar score={dim.score} />
                <span
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    minWidth: '34px',
                    color:
                      dim.score >= 75
                        ? 'var(--teal-600)'
                        : dim.score >= 50
                          ? 'var(--amber-600)'
                          : 'var(--rose-600)',
                  }}
                >
                  {dim.score}%
                </span>
              </div>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--navy-700)', marginBottom: '4px' }}>
              {dim.explanation}
            </p>
            <div
              style={{
                fontSize: '0.8rem',
                color: 'var(--indigo-600)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'flex-start',
                gap: '5px',
              }}
            >
              <span style={{ marginTop: '1px', flexShrink: 0 }}>→</span>
              {dim.nextAction}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
