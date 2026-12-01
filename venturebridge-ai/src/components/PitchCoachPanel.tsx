import React, { useEffect, useState } from 'react';
import { Edit2, Info, RefreshCw, Save, Sparkles } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { Idea, PitchCoach } from '../types';

interface PitchCoachPanelProps {
  idea: Idea;
}

const FIELD_META: { key: keyof PitchCoach; label: string; multiline?: boolean; placeholder: string }[] = [
  {
    key: 'oneLiner',
    label: 'One-Line Pitch',
    placeholder: 'The single sentence that explains your idea and its value.',
  },
  {
    key: 'problemStatement',
    label: 'Problem Statement',
    multiline: true,
    placeholder: 'Describe the problem your users face today, with specificity.',
  },
  {
    key: 'solutionStatement',
    label: 'Solution Summary',
    multiline: true,
    placeholder: 'How does your product solve it? What makes it work?',
  },
  {
    key: 'targetCustomer',
    label: 'Target Customer',
    placeholder: 'Who is your most specific early adopter?',
  },
  {
    key: 'keyDifferentiator',
    label: 'Key Differentiator',
    placeholder: 'What do you do that alternatives cannot?',
  },
  {
    key: 'validationQuestion',
    label: 'Next Validation Question',
    placeholder: 'What question should you ask potential users this week?',
  },
];

export const PitchCoachPanel: React.FC<PitchCoachPanelProps> = ({ idea }) => {
  const { pitchCoaches, generateAndSavePitch, savePitchCoach } = useAppState();
  const existing = pitchCoaches[idea.id];

  const [draft, setDraft] = useState<PitchCoach | null>(existing ?? null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDraft(pitchCoaches[idea.id] ?? null);
    setDirty(false);
  }, [idea.id, pitchCoaches]);

  const handleGenerate = () => {
    const generated = generateAndSavePitch(idea);
    setDraft(generated);
    setDirty(false);
  };

  const updateField = (key: keyof PitchCoach, value: string) => {
    if (!draft) return;
    setDraft((prev) => prev ? { ...prev, [key]: value } : null);
    setDirty(true);
  };

  const handleSave = () => {
    if (draft) {
      savePitchCoach({ ...draft, savedAt: new Date().toISOString() });
      setDirty(false);
    }
  };

  if (!draft) {
    return (
      <div className="card-depth" style={{ textAlign: 'center', padding: '32px 24px' }}>
        <div style={{ marginBottom: '12px' }}>
          <Sparkles size={32} color="var(--indigo-600)" />
        </div>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Pitch Coach</h3>
        <p style={{ fontSize: '0.88rem', color: 'var(--navy-700)', marginBottom: '8px' }}>
          Generate an editable demo pitch from your submitted idea details.
        </p>
        <div
          style={{
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            marginBottom: '18px',
          }}
        >
          <Info size={13} />
          Demo result — derived from your idea form fields. Not AI-generated.
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleGenerate}
          disabled={!idea.title && !idea.pitchSummary}
        >
          <Sparkles size={16} /> Generate Demo Pitch
        </button>
        {!idea.title && !idea.pitchSummary && (
          <p style={{ marginTop: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Submit your idea first to unlock the Pitch Coach.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="card-depth">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Sparkles size={16} color="var(--indigo-600)" />
            <h3 style={{ fontSize: '1.1rem' }}>Pitch Coach</h3>
          </div>
          <div
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <Info size={12} />
            Demo pitch — derived from your idea form. Edit freely and save.
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleGenerate}
          >
            <RefreshCw size={13} /> Regenerate
          </button>
          {dirty && (
            <button type="button" className="btn btn-teal btn-sm" onClick={handleSave}>
              <Save size={13} /> Save Changes
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {FIELD_META.map(({ key, label, multiline, placeholder }) => {
          const value = (draft[key] as string) ?? '';
          return (
            <div key={key} className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor={`pitch-${key}`}>
                {label}
              </label>
              {multiline ? (
                <textarea
                  id={`pitch-${key}`}
                  className="textarea"
                  style={{ minHeight: '72px', fontSize: '0.9rem' }}
                  placeholder={placeholder}
                  value={value}
                  onChange={(e) => updateField(key, e.target.value)}
                />
              ) : (
                <div style={{ position: 'relative' }}>
                  <input
                    id={`pitch-${key}`}
                    className="input"
                    type="text"
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => updateField(key, e.target.value)}
                    style={{ paddingRight: '32px' }}
                  />
                  <Edit2
                    size={13}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                      pointerEvents: 'none',
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {dirty && (
        <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-teal" onClick={handleSave}>
            <Save size={15} /> Save Pitch
          </button>
        </div>
      )}

      {draft.savedAt && !dirty && (
        <div style={{ marginTop: '12px', fontSize: '0.76rem', color: 'var(--text-muted)', textAlign: 'right' }}>
          Saved at {new Date(draft.savedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
        </div>
      )}
    </div>
  );
};
