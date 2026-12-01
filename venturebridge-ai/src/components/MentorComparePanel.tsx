import React, { useState } from 'react';
import { Check, Clock, Package, Sparkles, Star, X } from 'lucide-react';
import type { MatchResult } from '../types';
import { formatInr } from '../utils/matching';

interface MentorCompareProps {
  matches: MatchResult[];
  onSelect: (match: MatchResult) => void;
  onClose: () => void;
}

const MAX_COMPARE = 3;

export const MentorComparePanel: React.FC<MentorCompareProps> = ({
  matches,
  onSelect,
  onClose,
}) => {
  const [selected, setSelected] = useState<string[]>(
    matches.slice(0, Math.min(2, matches.length)).map((m) => m.mentor.id),
  );

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < MAX_COMPARE
          ? [...prev, id]
          : prev,
    );
  };

  const comparing = matches.filter((m) => selected.includes(m.mentor.id));

  const rows: { label: string; render: (m: MatchResult) => React.ReactNode }[] = [
    {
      label: 'AI Match Score',
      render: (m) => (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '999px',
              background:
                m.score >= 85
                  ? 'var(--teal-50)'
                  : m.score >= 70
                    ? 'var(--indigo-50)'
                    : '#f8fafc',
              border: `2px solid ${m.score >= 85 ? 'var(--teal-600)' : m.score >= 70 ? 'var(--indigo-600)' : 'var(--border)'}`,
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
              fontSize: '1rem',
              color:
                m.score >= 85
                  ? 'var(--teal-600)'
                  : m.score >= 70
                    ? 'var(--indigo-600)'
                    : 'var(--navy-700)',
            }}
          >
            {m.score}%
          </div>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            <Sparkles size={11} style={{ verticalAlign: 'middle' }} /> AI Match
          </span>
        </div>
      ),
    },
    {
      label: 'Match Reasons',
      render: (m) => (
        <ul
          style={{
            margin: 0,
            paddingLeft: '16px',
            fontSize: '0.8rem',
            color: 'var(--navy-800)',
            lineHeight: 1.5,
          }}
        >
          {m.reasons.slice(0, 3).map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      ),
    },
    {
      label: 'Expertise',
      render: (m) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {m.mentor.expertise.slice(0, 4).map((e) => (
            <span key={e} className="badge badge-indigo" style={{ fontSize: '0.72rem' }}>
              {e}
            </span>
          ))}
        </div>
      ),
    },
    {
      label: 'Industries',
      render: (m) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {m.mentor.industries.map((ind) => (
            <span key={ind} className="badge badge-navy" style={{ fontSize: '0.72rem' }}>
              {ind}
            </span>
          ))}
        </div>
      ),
    },
    {
      label: 'Experience',
      render: (m) => (
        <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>
          {m.mentor.yearsExperience} years
        </span>
      ),
    },
    {
      label: 'Next Available',
      render: (m) => (
        <span
          style={{
            fontSize: '0.84rem',
            color: 'var(--teal-600)',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <Clock size={13} /> {m.mentor.nextAvailableSlot}
        </span>
      ),
    },
    {
      label: 'Session Duration',
      render: (m) => (
        <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
          {m.mentor.sessionDurationMins} mins
        </span>
      ),
    },
    {
      label: 'Session Fee (INR)',
      render: (m) => (
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--navy-900)' }}>
            {formatInr(m.mentor.feeInr)}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Mentor-set demo price
          </div>
          {m.budgetFit === 'within' && (
            <span className="badge badge-teal" style={{ fontSize: '0.68rem', marginTop: '4px' }}>
              Fits your budget
            </span>
          )}
          {m.budgetFit === 'stretch' && (
            <span className="badge badge-amber" style={{ fontSize: '0.68rem', marginTop: '4px' }}>
              Slight stretch
            </span>
          )}
        </div>
      ),
    },
    {
      label: 'Package Option',
      render: (m) =>
        m.mentor.packageName && m.mentor.packagePriceInr ? (
          <div style={{ fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600, color: 'var(--indigo-600)', marginBottom: '2px' }}>
              <Package size={12} /> {m.mentor.packageName}
            </div>
            <div style={{ fontWeight: 700 }}>{formatInr(m.mentor.packagePriceInr)}</div>
            <ul style={{ margin: '4px 0 0', paddingLeft: '14px', color: 'var(--navy-700)' }}>
              {m.mentor.packageIncludes?.slice(0, 2).map((inc) => (
                <li key={inc}>{inc}</li>
              ))}
            </ul>
          </div>
        ) : (
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Single sessions only
          </span>
        ),
    },
    {
      label: 'Languages',
      render: (m) => (
        <span style={{ fontSize: '0.84rem' }}>{m.mentor.languages.join(', ')}</span>
      ),
    },
    {
      label: 'Meeting Format',
      render: (m) => (
        <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
          {m.mentor.mode === 'hybrid'
            ? 'Online or In-Person'
            : m.mentor.mode === 'online'
              ? 'Online'
              : 'In-Person'}
        </span>
      ),
    },
    {
      label: 'Sample Rating',
      render: (m) => (
        <span
          style={{
            fontSize: '0.84rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            color: 'var(--amber-600)',
          }}
        >
          <Star size={13} fill="currentColor" /> {m.mentor.sampleRating} (
          {m.mentor.sampleReviewsCount} sample)
        </span>
      ),
    },
  ];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-title"
    >
      <div
        className="modal-card"
        style={{ maxWidth: '900px', padding: '0', overflow: 'hidden' }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '20px 24px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg-subtle)',
          }}
        >
          <div>
            <h2 id="compare-title" style={{ fontSize: '1.2rem' }}>
              Compare Mentors Side-by-Side
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Select up to {MAX_COMPARE} mentors to compare. Sample demo profiles — no real endorsements.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close comparison"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mentor selector chips */}
        <div
          style={{
            padding: '14px 24px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          {matches.map((m) => {
            const isSelected = selected.includes(m.mentor.id);
            return (
              <button
                key={m.mentor.id}
                type="button"
                onClick={() => toggle(m.mentor.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '999px',
                  border: `2px solid ${isSelected ? 'var(--indigo-600)' : 'var(--border)'}`,
                  background: isSelected ? 'var(--indigo-50)' : '#fff',
                  color: isSelected ? 'var(--indigo-600)' : 'var(--navy-700)',
                  fontWeight: 600,
                  fontSize: '0.83rem',
                  cursor: 'pointer',
                }}
              >
                {isSelected && <Check size={13} />}
                {m.mentor.name.split(' ').slice(0, 2).join(' ')}
                <span style={{ opacity: 0.7 }}>({m.score}%)</span>
              </button>
            );
          })}
        </div>

        {/* Comparison Table */}
        <div style={{ overflowX: 'auto', maxHeight: '58vh', overflowY: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '0.86rem',
            }}
          >
            <thead>
              <tr style={{ background: '#f8fafc', position: 'sticky', top: 0, zIndex: 2 }}>
                <th
                  style={{
                    padding: '12px 16px',
                    textAlign: 'left',
                    color: 'var(--text-muted)',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                    borderBottom: '1px solid var(--border)',
                    minWidth: '120px',
                  }}
                >
                  Attribute
                </th>
                {comparing.map((m) => (
                  <th
                    key={m.mentor.id}
                    style={{
                      padding: '12px 16px',
                      textAlign: 'center',
                      borderBottom: '1px solid var(--border)',
                      minWidth: '200px',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                      <div
                        className="avatar"
                        style={{
                          background: m.mentor.avatarColor,
                          width: 38,
                          height: 38,
                          fontSize: '0.85rem',
                        }}
                      >
                        {m.mentor.avatarInitials}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                        {m.mentor.name}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {m.mentor.role}
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr
                  key={row.label}
                  style={{ background: ri % 2 === 0 ? '#ffffff' : '#fafafa' }}
                >
                  <td
                    style={{
                      padding: '12px 16px',
                      fontWeight: 600,
                      color: 'var(--navy-800)',
                      borderBottom: '1px solid var(--border)',
                      verticalAlign: 'top',
                      fontSize: '0.82rem',
                    }}
                  >
                    {row.label}
                  </td>
                  {comparing.map((m) => (
                    <td
                      key={m.mentor.id}
                      style={{
                        padding: '12px 16px',
                        textAlign: 'center',
                        borderBottom: '1px solid var(--border)',
                        verticalAlign: 'top',
                      }}
                    >
                      {row.render(m)}
                    </td>
                  ))}
                  {comparing.length === 0 && (
                    <td
                      style={{
                        padding: '20px',
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      Select mentors above to compare
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer actions */}
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          {comparing.length === 1 && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onSelect(comparing[0])}
            >
              Select {comparing[0].mentor.name.split(' ')[0]} — Request Match
            </button>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
