import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { UserRole } from '../types';
import type { AppRoute } from '../components/Header';

interface AuthPageProps {
  initialRole: UserRole;
  onNavigate: (route: AppRoute) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialRole,
  onNavigate,
}) => {
  const { loginAsDemo, loginSimulated } = useAppState();
  const [role, setRole] = useState<UserRole>(initialRole);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [orgOrCollege, setOrgOrCollege] = useState('');
  const [error, setError] = useState('');

  const handleDemoEnter = (freshStudent = false) => {
    loginAsDemo(role, freshStudent);
    onNavigate('dashboard');
  };

  const handleSimulatedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address for the simulated sign-in.');
      return;
    }
    if (mode === 'signup' && !fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    setError('');
    const displayName =
      fullName.trim() ||
      (role === 'entrepreneur' ? 'Student Innovator' : 'Dr. Priya Nair');
    const subtitle =
      orgOrCollege.trim() ||
      (role === 'entrepreneur' ? 'Campus Founder' : 'Domain Mentor');
    loginSimulated(role, displayName, subtitle);
    onNavigate('dashboard');
  };

  return (
    <main className="section">
      <div className="container" style={{ maxWidth: '920px' }}>
        {/* Role Switcher */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '28px',
          }}
        >
          <div
            role="tablist"
            aria-label="Choose your role"
            style={{
              display: 'inline-flex',
              background: '#ffffff',
              border: '1px solid var(--border)',
              borderRadius: '14px',
              padding: '5px',
              gap: '6px',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'entrepreneur'}
              className={`btn btn-sm ${
                role === 'entrepreneur' ? 'btn-primary' : 'btn-ghost'
              }`}
              onClick={() => {
                setRole('entrepreneur');
                setError('');
              }}
            >
              <GraduationCap size={16} /> I’m an Entrepreneur
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'mentor'}
              className={`btn btn-sm ${
                role === 'mentor' ? 'btn-teal' : 'btn-ghost'
              }`}
              onClick={() => {
                setRole('mentor');
                setError('');
              }}
            >
              <UserCheck size={16} /> I’m a Mentor
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'stretch' }}>
          {/* Left: Role-specific value & Demo Entry */}
          <div
            className="card"
            style={{
              background:
                role === 'entrepreneur'
                  ? 'linear-gradient(155deg, #0f172a 0%, #312e81 100%)'
                  : 'linear-gradient(155deg, #0f172a 0%, #115e59 100%)',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <span
                className="badge"
                style={{
                  background: 'rgba(255,255,255,0.14)',
                  color: '#ffffff',
                  marginBottom: '14px',
                }}
              >
                <Sparkles size={13} />{' '}
                {role === 'entrepreneur'
                  ? 'Entrepreneur Workspace'
                  : 'Mentor Workspace'}
              </span>

              <h1 style={{ color: '#ffffff', fontSize: '1.65rem', marginBottom: '12px' }}>
                {role === 'entrepreneur'
                  ? 'Turn your student project into a launch-ready venture.'
                  : 'Guide student founders on your own schedule and INR fee.'}
              </h1>

              <p style={{ color: '#cbd5e1', fontSize: '0.94rem', marginBottom: '20px' }}>
                {role === 'entrepreneur'
                  ? 'Describe your idea in 3 guided steps, get AI-assisted mentor matches with upfront fees, and track next-step tasks.'
                  : 'Review matched student ideas, accept or decline requests, set your own session fee in INR, and assign actionable milestones.'}
              </p>

              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: '0 0 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  fontSize: '0.88rem',
                  color: '#e2e8f0',
                }}
              >
                {(role === 'entrepreneur'
                  ? [
                      'Step-by-step idea builder with draft saving',
                      'Transparent INR mentor fees before requesting',
                      'Matched grants, challenges & campus incubators',
                    ]
                  : [
                      'Full control over your session fee & availability',
                      'Pre-screened student ideas with AI match context',
                      'Built-in feedback & next-step task tracker',
                    ]
                ).map((item) => (
                  <li key={item} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={16} color="#5eead4" /> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.16)',
                borderRadius: '14px',
                padding: '16px',
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#5eead4', marginBottom: '6px' }}>
                ONE-CLICK JUDGE DEMO ENTRY
              </div>
              <p style={{ fontSize: '0.82rem', color: '#cbd5e1', marginBottom: '12px' }}>
                No password required. Explore the full prototype immediately.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ width: '100%' }}
                  onClick={() => handleDemoEnter(false)}
                >
                  {role === 'entrepreneur'
                    ? 'Enter as Demo Entrepreneur (Aarav — GreenPulse)'
                    : 'Enter as Demo Mentor (Dr. Priya Nair)'}
                  <ArrowRight size={16} />
                </button>
                {role === 'entrepreneur' && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ width: '100%', color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.2)' }}
                    onClick={() => handleDemoEnter(true)}
                  >
                    Or start fresh as a new student
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Simulated Local Sign In / Sign Up */}
          <div className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '18px',
              }}
            >
              <h2 style={{ fontSize: '1.3rem' }}>
                {mode === 'login' ? 'Sign in' : 'Create account'} as{' '}
                {role === 'entrepreneur' ? 'Entrepreneur' : 'Mentor'}
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setMode((m) => (m === 'login' ? 'signup' : 'login'));
                  setError('');
                }}
              >
                {mode === 'login' ? 'New here? Sign up' : 'Have an account? Sign in'}
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'flex-start',
                background: 'var(--amber-50)',
                border: '1px solid #fde68a',
                borderRadius: '10px',
                padding: '10px 12px',
                fontSize: '0.8rem',
                color: '#92400e',
                marginBottom: '18px',
              }}
            >
              <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                <strong>Local Prototype Simulation:</strong> This form simulates
                sign-in locally in your browser. Do not enter real passwords.
              </span>
            </div>

            <form onSubmit={handleSimulatedSubmit} noValidate>
              {mode === 'signup' && (
                <div className="form-group">
                  <label className="form-label" htmlFor="auth-name">
                    Full Name *
                  </label>
                  <input
                    id="auth-name"
                    className="input"
                    type="text"
                    placeholder={
                      role === 'entrepreneur'
                        ? 'e.g., Aarav Sharma'
                        : 'e.g., Dr. Priya Nair'
                    }
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label" htmlFor="auth-email">
                  {role === 'entrepreneur'
                    ? 'College or Personal Email *'
                    : 'Work or Mentor Email *'}
                </label>
                <input
                  id="auth-email"
                  className="input"
                  type="email"
                  placeholder={
                    role === 'entrepreneur'
                      ? 'aarav@college.edu.in'
                      : 'priya@sustainlabs.in'
                  }
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="auth-org">
                  {role === 'entrepreneur'
                    ? 'College / University (Optional)'
                    : 'Organization / Role (Optional)'}
                </label>
                <input
                  id="auth-org"
                  className="input"
                  type="text"
                  placeholder={
                    role === 'entrepreneur'
                      ? 'e.g., NIT Surathkal'
                      : 'e.g., CleanTech Advisor'
                  }
                  value={orgOrCollege}
                  onChange={(e) => setOrgOrCollege(e.target.value)}
                />
              </div>

              {error && (
                <div className="form-error" style={{ marginBottom: '12px' }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                className={`btn ${
                  role === 'entrepreneur' ? 'btn-primary' : 'btn-teal'
                }`}
                style={{ width: '100%' }}
              >
                {mode === 'login'
                  ? `Continue as ${role === 'entrepreneur' ? 'Entrepreneur' : 'Mentor'}`
                  : `Create Demo ${role === 'entrepreneur' ? 'Entrepreneur' : 'Mentor'} Profile`}
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
};
