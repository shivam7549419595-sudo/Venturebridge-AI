import React, { useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import {
  DOMAINS,
  LANGUAGES,
  STAGE_LABELS,
  type IdeaStage,
  type MeetingMode,
  type MentorProfile,
} from '../types';
import { computePlatformFee, formatInr } from '../utils/matching';

interface MentorProfileEditorProps {
  mentor: MentorProfile;
  onSave: (updated: MentorProfile) => void;
}

const STAGES: IdeaStage[] = ['concept', 'prototype', 'pilot', 'launched'];

export const MentorProfileEditor: React.FC<MentorProfileEditorProps> = ({
  mentor,
  onSave,
}) => {
  const [form, setForm] = useState<MentorProfile>({ ...mentor });
  const [expertiseText, setExpertiseText] = useState(
    mentor.expertise.join(', '),
  );
  const [error, setError] = useState('');

  const toggleIndustry = (ind: string) => {
    const exists = form.industries.includes(ind);
    setForm((prev) => ({
      ...prev,
      industries: exists
        ? prev.industries.filter((i) => i !== ind)
        : [...prev.industries, ind],
    }));
  };

  const toggleStage = (stage: IdeaStage) => {
    const exists = form.preferredStages.includes(stage);
    setForm((prev) => ({
      ...prev,
      preferredStages: exists
        ? prev.preferredStages.filter((s) => s !== stage)
        : [...prev.preferredStages, stage],
    }));
  };

  const toggleLanguage = (lang: string) => {
    const exists = form.languages.includes(lang);
    setForm((prev) => ({
      ...prev,
      languages: exists
        ? prev.languages.filter((l) => l !== lang)
        : [...prev.languages, lang],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.feeInr || form.feeInr < 100) {
      setError('Please set a valid session fee in INR (minimum ₹100).');
      return;
    }
    if (form.industries.length === 0) {
      setError('Select at least one industry.');
      return;
    }
    setError('');
    const parsedExpertise = expertiseText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSave({
      ...form,
      expertise: parsedExpertise.length > 0 ? parsedExpertise : form.expertise,
    });
  };

  const previewPlatformFee = computePlatformFee(form.feeInr || 0);

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.3rem' }}>Mentor Profile, Availability &amp; INR Fee</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            You set your own session fee. Updating your fee here immediately updates
            student recommendations and session cost breakdowns.
          </p>
        </div>
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 700,
            fontSize: '0.88rem',
            background: form.isAvailable ? 'var(--teal-50)' : 'var(--bg-subtle)',
            padding: '8px 14px',
            borderRadius: '10px',
            border: '1px solid var(--border)',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={form.isAvailable}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, isAvailable: e.target.checked }))
            }
          />
          {form.isAvailable ? 'Accepting Student Requests' : 'Paused / Unavailable'}
        </label>
      </div>

      {/* Pricing & Availability Highlight Box */}
      <div
        style={{
          background: 'var(--indigo-50)',
          border: '1px solid #c7d2fe',
          borderRadius: '14px',
          padding: '16px',
          marginBottom: '20px',
        }}
      >
        <div className="grid-3">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="mentor-fee">
              Your Session Fee (INR) *
            </label>
            <input
              id="mentor-fee"
              className="input"
              type="number"
              min={100}
              step={50}
              value={form.feeInr}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, feeInr: Number(e.target.value) }))
              }
            />
            <span className="form-hint">
              Student sees {formatInr(form.feeInr || 0)} + {formatInr(previewPlatformFee)}{' '}
              (5% demo fee)
            </span>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="mentor-duration">
              Session Duration (Mins)
            </label>
            <select
              id="mentor-duration"
              className="select"
              value={form.sessionDurationMins}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  sessionDurationMins: Number(e.target.value),
                }))
              }
            >
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="mentor-slot">
              Next Available Slot
            </label>
            <input
              id="mentor-slot"
              className="input"
              type="text"
              value={form.nextAvailableSlot}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, nextAvailableSlot: e.target.value }))
              }
            />
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="form-group">
          <label className="form-label" htmlFor="mentor-exp">
            Years of Experience
          </label>
          <input
            id="mentor-exp"
            className="input"
            type="number"
            min={1}
            max={50}
            value={form.yearsExperience}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                yearsExperience: Number(e.target.value),
              }))
            }
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="mentor-mode">
            Session Mode Preference
          </label>
          <select
            id="mentor-mode"
            className="select"
            value={form.mode}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, mode: e.target.value as MeetingMode }))
            }
          >
            <option value="online">Online Video Only</option>
            <option value="in-person">In-Person Only</option>
            <option value="hybrid">Online or In-Person (Hybrid)</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="mentor-expertise">
          Expertise Areas (comma-separated)
        </label>
        <input
          id="mentor-expertise"
          className="input"
          type="text"
          value={expertiseText}
          onChange={(e) => setExpertiseText(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Industries</label>
        <div className="chip-group">
          {DOMAINS.map((ind) => (
            <button
              key={ind}
              type="button"
              className={`chip ${form.industries.includes(ind) ? 'selected' : ''}`}
              onClick={() => toggleIndustry(ind)}
            >
              {ind}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="form-group">
          <label className="form-label">Preferred Student Stages</label>
          <div className="chip-group">
            {STAGES.map((st) => (
              <button
                key={st}
                type="button"
                className={`chip ${
                  form.preferredStages.includes(st) ? 'selected' : ''
                }`}
                onClick={() => toggleStage(st)}
              >
                {STAGE_LABELS[st]}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Languages</label>
          <div className="chip-group">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                className={`chip ${form.languages.includes(lang) ? 'selected' : ''}`}
                onClick={() => toggleLanguage(lang)}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="form-error" style={{ marginBottom: '12px' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
        <button type="submit" className="btn btn-teal">
          <Save size={16} /> Save Profile &amp; Fee
        </button>
      </div>
      <div style={{ marginTop: '8px', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
        <CheckCircle2 size={14} color="var(--teal-600)" /> Changes save locally and
        sync immediately with Entrepreneur match cards.
      </div>
    </form>
  );
};
