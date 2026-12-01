import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Save,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import {
  DOMAINS,
  LANGUAGES,
  type ConfidentialityPref,
  type Idea,
  type IdeaStage,
  type MeetingMode,
} from '../types';

const SKILL_SUGGESTIONS = [
  'MVP Scoping',
  'Pilot Deployment',
  'Customer Discovery',
  'Grant Writing',
  'Unit Economics',
  'Clinical Validation',
  'Regulatory Readiness',
  'B2B GTM',
  'FPO Partnerships',
  'Pitch Deck',
  'Pricing Strategy',
  'Hardware Prototyping',
];

interface IdeaWizardProps {
  initialIdea?: Idea;
  onSubmitted: (ideaId: string) => void;
  onCancel?: () => void;
}

export const IdeaWizard: React.FC<IdeaWizardProps> = ({
  initialIdea,
  onSubmitted,
  onCancel,
}) => {
  const { auth, saveIdea, showToast } = useAppState();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState<Idea>(() =>
    initialIdea
      ? { ...initialIdea }
      : {
          id: `idea-${Date.now()}`,
          ownerId: auth?.userId ?? 'student-demo',
          ownerName: auth?.userName ?? 'Student Founder',
          college: auth?.subtitle ?? 'Campus Innovation Lab',
          title: '',
          problem: '',
          solution: '',
          domain: 'Climate & CleanTech',
          stage: 'prototype',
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
        },
  );

  const [customSkill, setCustomSkill] = useState('');

  const updateField = <K extends keyof Idea>(key: K, value: Idea[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const toggleSkill = (skill: string) => {
    const exists = form.skillsNeeded.includes(skill);
    updateField(
      'skillsNeeded',
      exists
        ? form.skillsNeeded.filter((s) => s !== skill)
        : [...form.skillsNeeded, skill],
    );
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!form.skillsNeeded.includes(trimmed)) {
      updateField('skillsNeeded', [...form.skillsNeeded, trimmed]);
    }
    setCustomSkill('');
  };

  const fillExampleIdea = () => {
    setForm((prev) => ({
      ...prev,
      title: 'SolarCold — Portable Solar Cold-Storage Box for Small Vendors',
      domain: 'Climate & CleanTech',
      stage: 'prototype',
      pitchSummary:
        'A 60L solar-powered phase-change cooling crate that keeps vegetables fresh for 36 hours without grid electricity.',
      problem:
        'Street vegetable vendors lose 20–30% of daily produce to heat spoilage because ice boxes melt quickly and grid cold storage is unaffordable.',
      solution:
        'A rugged insulated crate using phase-change thermal packs charged by a foldable 40W solar panel, cutting spoilage by half.',
      targetUsers:
        'Urban vegetable vendors, weekly haat sellers, and dairy micro-distributors',
      skillsNeeded: ['Hardware Prototyping', 'Unit Economics', 'Pilot Deployment'],
      budgetInr: 1500,
      language: 'English',
      location: 'Bengaluru',
      mode: 'hybrid',
      confidentiality: 'mentor-only',
    }));
    setErrors({});
    showToast('Filled with an example student innovation. Feel free to edit!');
  };

  const validateStep = (targetStep: 1 | 2 | 3): boolean => {
    const nextErrors: Record<string, string> = {};
    if (targetStep === 1) {
      if (!form.title.trim() || form.title.trim().length < 4) {
        nextErrors.title = 'Please enter a clear project title (at least 4 characters).';
      }
      if (!form.pitchSummary.trim() || form.pitchSummary.trim().length < 15) {
        nextErrors.pitchSummary =
          'Please write a short pitch summary (at least 15 characters).';
      }
    }
    if (targetStep === 2) {
      if (!form.problem.trim() || form.problem.trim().length < 15) {
        nextErrors.problem = 'Describe the problem you are solving.';
      }
      if (!form.solution.trim() || form.solution.trim().length < 15) {
        nextErrors.solution = 'Describe your proposed solution.';
      }
      if (!form.targetUsers.trim()) {
        nextErrors.targetUsers = 'Specify who your target users or customers are.';
      }
    }
    if (targetStep === 3) {
      if (form.skillsNeeded.length === 0) {
        nextErrors.skillsNeeded = 'Select at least one skill or guidance area needed.';
      }
      if (!form.budgetInr || form.budgetInr < 200) {
        nextErrors.budgetInr = 'Enter a preferred mentor budget (minimum ₹200).';
      }
      if (!form.location.trim()) {
        nextErrors.location = 'Enter your city or campus location.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveDraft = () => {
    const draftIdea: Idea = {
      ...form,
      status: form.status === 'mentor_assigned' ? 'mentor_assigned' : 'draft',
      updatedAt: new Date().toISOString(),
    };
    saveIdea(draftIdea);
    showToast('Draft saved locally! You can resume anytime.');
  };

  const handleSubmitIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(3)) return;
    const submittedIdea: Idea = {
      ...form,
      status:
        form.status === 'mentor_assigned' || form.status === 'in_progress'
          ? form.status
          : 'submitted',
      updatedAt: new Date().toISOString(),
    };
    saveIdea(submittedIdea);
    showToast('Idea submitted! Generating AI-assisted mentor matches...');
    onSubmitted(submittedIdea.id);
  };

  return (
    <div className="card">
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
          <h2 style={{ fontSize: '1.35rem' }}>
            {initialIdea?.title ? 'Update Your Innovation' : 'Add Your Idea'}
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Step {step} of 3 — Share enough context so our matching engine finds the best
            mentor for your stage and budget.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={fillExampleIdea}
          >
            <Wand2 size={14} /> Fill Sample Idea
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleSaveDraft}
          >
            <Save size={14} /> Save Draft
          </button>
          {onCancel && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onCancel}
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Stepper */}
      <div className="stepper" style={{ marginBottom: '24px' }}>
        <div className={`step-item ${step === 1 ? 'active' : step > 1 ? 'done' : ''}`}>
          <span className="step-dot">{step > 1 ? <CheckCircle2 size={14} /> : '1'}</span>
          Core Idea &amp; Pitch
        </div>
        <div className={`step-line ${step > 1 ? 'done' : ''}`} />
        <div className={`step-item ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`}>
          <span className="step-dot">{step > 2 ? <CheckCircle2 size={14} /> : '2'}</span>
          Problem &amp; Solution
        </div>
        <div className={`step-line ${step > 2 ? 'done' : ''}`} />
        <div className={`step-item ${step === 3 ? 'active' : ''}`}>
          <span className="step-dot">3</span>
          Guidance &amp; Budget
        </div>
      </div>

      <form onSubmit={handleSubmitIdea} noValidate>
        <div key={step} className="wizard-step-panel">
        {step === 1 && (
          <div>
            <div className="form-group">
              <label className="form-label" htmlFor="idea-title">
                Idea or Project Title *
              </label>
              <input
                id="idea-title"
                className="input"
                type="text"
                placeholder="e.g., GreenPulse — Smart Greywater Recycling for Hostels"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
              />
              {errors.title && <span className="form-error">{errors.title}</span>}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="idea-domain">
                  Industry or Domain *
                </label>
                <select
                  id="idea-domain"
                  className="select"
                  value={form.domain}
                  onChange={(e) => updateField('domain', e.target.value)}
                >
                  {DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="idea-stage">
                  Current Stage *
                </label>
                <select
                  id="idea-stage"
                  className="select"
                  value={form.stage}
                  onChange={(e) => updateField('stage', e.target.value as IdeaStage)}
                >
                  <option value="concept">Concept (Idea / Research)</option>
                  <option value="prototype">Prototype (Working Demo / Lab Model)</option>
                  <option value="pilot">Pilot (Testing with Real Users)</option>
                  <option value="launched">Launched (Live Product / Early Revenue)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="idea-pitch">
                Short Pitch or Summary *
              </label>
              <textarea
                id="idea-pitch"
                className="textarea"
                placeholder="In 1–2 sentences, what are you building and why does it matter?"
                value={form.pitchSummary}
                onChange={(e) => updateField('pitchSummary', e.target.value)}
              />
              <span className="form-hint">
                Example: “Low-cost modular greywater bio-filter cutting hostel water bills by 35%.”
              </span>
              {errors.pitchSummary && (
                <span className="form-error">{errors.pitchSummary}</span>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (validateStep(1)) setStep(2);
                }}
              >
                Next: Problem &amp; Solution <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="form-group">
              <label className="form-label" htmlFor="idea-problem">
                Problem Being Solved *
              </label>
              <textarea
                id="idea-problem"
                className="textarea"
                placeholder="What pain point do your users face today, and how big is it?"
                value={form.problem}
                onChange={(e) => updateField('problem', e.target.value)}
              />
              {errors.problem && <span className="form-error">{errors.problem}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="idea-solution">
                Proposed Solution *
              </label>
              <textarea
                id="idea-solution"
                className="textarea"
                placeholder="How does your product, hardware, or AI workflow solve this problem?"
                value={form.solution}
                onChange={(e) => updateField('solution', e.target.value)}
              />
              {errors.solution && <span className="form-error">{errors.solution}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="idea-users">
                Target Users or Customers *
              </label>
              <input
                id="idea-users"
                className="input"
                type="text"
                placeholder="e.g., College hostels, smallholder cotton farmers, outpatient clinics"
                value={form.targetUsers}
                onChange={(e) => updateField('targetUsers', e.target.value)}
              />
              {errors.targetUsers && (
                <span className="form-error">{errors.targetUsers}</span>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setStep(1)}
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (validateStep(2)) setStep(3);
                }}
              >
                Next: Guidance &amp; Budget <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <div className="form-group">
              <label className="form-label">
                Skills or Guidance Needed * (Select all that apply)
              </label>
              <div className="chip-group">
                {SKILL_SUGGESTIONS.map((skill) => {
                  const selected = form.skillsNeeded.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      className={`chip ${selected ? 'selected' : ''}`}
                      onClick={() => toggleSkill(skill)}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                <input
                  className="input"
                  type="text"
                  placeholder="Add custom guidance topic..."
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomSkill();
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={addCustomSkill}
                >
                  Add
                </button>
              </div>
              {errors.skillsNeeded && (
                <span className="form-error">{errors.skillsNeeded}</span>
              )}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="idea-budget">
                  Preferred Mentor Budget (INR / Session) *
                </label>
                <input
                  id="idea-budget"
                  className="input"
                  type="number"
                  min={200}
                  step={50}
                  value={form.budgetInr}
                  onChange={(e) => updateField('budgetInr', Number(e.target.value))}
                />
                <span className="form-hint">
                  Used to highlight mentors whose fees fit your student budget.
                </span>
                {errors.budgetInr && (
                  <span className="form-error">{errors.budgetInr}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="idea-language">
                  Preferred Language *
                </label>
                <select
                  id="idea-language"
                  className="select"
                  value={form.language}
                  onChange={(e) => updateField('language', e.target.value)}
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="idea-location">
                  City / Campus Location *
                </label>
                <input
                  id="idea-location"
                  className="input"
                  type="text"
                  placeholder="e.g., Bengaluru, Chennai, Pune"
                  value={form.location}
                  onChange={(e) => updateField('location', e.target.value)}
                />
                {errors.location && (
                  <span className="form-error">{errors.location}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="idea-mode">
                  Session Preference *
                </label>
                <select
                  id="idea-mode"
                  className="select"
                  value={form.mode}
                  onChange={(e) => updateField('mode', e.target.value as MeetingMode)}
                >
                  <option value="online">Online Video Call</option>
                  <option value="in-person">In-Person (Same City)</option>
                  <option value="hybrid">Either Online or In-Person</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="idea-conf">
                Optional Confidentiality Preference
              </label>
              <select
                id="idea-conf"
                className="select"
                value={form.confidentiality}
                onChange={(e) =>
                  updateField('confidentiality', e.target.value as ConfidentialityPref)
                }
              >
                <option value="mentor-only">
                  Share full details only with matched mentors
                </option>
                <option value="nda-preferred">
                  Prefer mentor acknowledgement of confidentiality
                </option>
                <option value="public">
                  Open to sharing in student showcase &amp; challenges
                </option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setStep(2)}
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button type="submit" className="btn btn-primary">
                <Sparkles size={16} /> Submit &amp; Find Mentors
              </button>
            </div>
          </div>
        )}
        </div>
      </form>
    </div>
  );
};
