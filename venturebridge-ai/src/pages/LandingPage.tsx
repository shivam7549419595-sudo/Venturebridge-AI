import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Lightbulb,
  Play,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { HeroBridge3D } from '../components/HeroBridge3D';
import { JudgeDemo } from '../components/JudgeDemo';
import type { AppRoute } from '../components/Header';
import { useAppState } from '../context/AppStateContext';
import type { UserRole } from '../types';
import { formatInr } from '../utils/matching';

interface LandingPageProps {
  onNavigate: (route: AppRoute, preferredRole?: UserRole) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { mentors, opportunities, loginAsDemo } = useAppState();
  const [showJudgeDemo, setShowJudgeDemo] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = mainRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const targets = root.querySelectorAll('.how-step-card, .benefit-panel, #opportunities-preview .card-depth');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleQuickDemo = (role: UserRole) => {
    loginAsDemo(role);
    onNavigate('dashboard');
  };

  return (
    <main ref={mainRef}>
      {/* Hero Section with 3D Bridge Visual */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div>
              <span className="badge badge-indigo">
                <Sparkles size={14} /> VentureBridge AI • Your idea deserves its next step.
              </span>
              <h1 className="hero-title">
                Turn college innovations into{' '}
                <span>launch-ready startups.</span>
              </h1>
              <p className="hero-subtitle">
                VentureBridge AI connects student builders with domain mentors,
                upfront INR fees, and clear next-step milestones—so promising projects
                don’t stall after demo day.
              </p>

              <div className="hero-ctas">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => onNavigate('auth', 'entrepreneur')}
                >
                  Join as an Entrepreneur <ArrowRight size={18} />
                </button>
                <button
                  type="button"
                  className="btn btn-teal btn-lg"
                  onClick={() => onNavigate('auth', 'mentor')}
                >
                  Join as a Mentor
                </button>
                <button
                  type="button"
                  className="btn btn-lg"
                  onClick={() => setShowJudgeDemo(true)}
                  style={{
                    background: 'linear-gradient(135deg, var(--indigo-600), var(--purple-600))',
                    color: '#fff',
                    boxShadow: '0 8px 20px -4px rgba(124, 58, 237, 0.35)',
                  }}
                >
                  <Play size={16} fill="currentColor" /> Start 60-second demo
                </button>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '0.86rem',
                  color: 'var(--navy-700)',
                }}
              >
                <span style={{ fontWeight: 600 }}>Quick Judge Demo:</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleQuickDemo('entrepreneur')}
                >
                  Try Entrepreneur Demo
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleQuickDemo('mentor')}
                >
                  Try Mentor Demo
                </button>
              </div>
            </div>

            <HeroBridge3D />
          </div>
        </div>
      </section>

      {/* Visual "How It Works" Section */}
      <section id="how-it-works" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge badge-teal" style={{ marginBottom: '8px' }}>
                From Idea to Launch
              </span>
              <h2 className="section-title">How VentureBridge AI works</h2>
              <p className="section-subtitle">
                A clear, structured bridge from a campus prototype to expert validation
                and your next startup milestone.
              </p>
            </div>
          </div>

          <div className="how-grid">
            <div className="how-step-card">
              <div
                className="how-step-num"
                style={{ background: 'linear-gradient(135deg, #4338ca, #6d28d9)' }}
              >
                1
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Lightbulb size={18} color="var(--indigo-600)" />
                <h3 style={{ fontSize: '1.15rem' }}>Share your idea</h3>
              </div>
              <p style={{ color: 'var(--navy-700)', fontSize: '0.92rem' }}>
                Walk through our 3-step builder to outline your problem, solution,
                current stage, needed skills, and preferred INR mentor budget.
              </p>
            </div>

            <div className="how-step-card">
              <div
                className="how-step-num"
                style={{ background: 'linear-gradient(135deg, #2563eb, #4338ca)' }}
              >
                2
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Users size={18} color="var(--blue-600)" />
                <h3 style={{ fontSize: '1.15rem' }}>Get relevant mentor matches</h3>
              </div>
              <p style={{ color: 'var(--navy-700)', fontSize: '0.92rem' }}>
                Compare AI-ranked mentors with explainable match reasons, sample focus
                areas, next available slots, and transparent mentor-set INR fees.
              </p>
            </div>

            <div className="how-step-card">
              <div
                className="how-step-num"
                style={{ background: 'linear-gradient(135deg, #0d9488, #0f766e)' }}
              >
                3
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Rocket size={18} color="var(--teal-600)" />
                <h3 style={{ fontSize: '1.15rem' }}>Take the next startup step</h3>
              </div>
              <p style={{ color: 'var(--navy-700)', fontSize: '0.92rem' }}>
                Once your mentor accepts, confirm your session, complete mentor-assigned
                validation tasks, and explore matched grants or incubators.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Distinct Student Benefits & Mentor Benefits Sections */}
      <section className="section" style={{ paddingTop: '12px' }}>
        <div className="container">
          <div className="benefits-split">
            {/* Student Benefits */}
            <div className="benefit-panel benefit-panel-student">
              <div>
                <span className="badge badge-indigo" style={{ marginBottom: '12px' }}>
                  <GraduationCap size={14} /> For Student Innovators
                </span>
                <h2 style={{ fontSize: '1.45rem', marginBottom: '10px' }}>
                  Stop guessing what to do after the hackathon
                </h2>
                <p style={{ color: 'var(--navy-700)', fontSize: '0.93rem', marginBottom: '16px' }}>
                  Get structured feedback from practitioners who know your domain—with
                  every rupee visible before you send a request.
                </p>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    fontSize: '0.9rem',
                    color: 'var(--navy-800)',
                  }}
                >
                  <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <CheckCircle2 size={16} color="var(--indigo-600)" />
                    3-step idea builder with local draft saving
                  </li>
                  <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <CheckCircle2 size={16} color="var(--indigo-600)" />
                    Transparent INR fees &amp; 5% demo cost breakdown upfront
                  </li>
                  <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <CheckCircle2 size={16} color="var(--indigo-600)" />
                    Actionable mentor tasks &amp; matched grant pathways
                  </li>
                </ul>
              </div>
              <div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigate('auth', 'entrepreneur')}
                >
                  Start as an Entrepreneur <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Mentor Benefits */}
            <div className="benefit-panel benefit-panel-mentor">
              <div>
                <span className="badge badge-teal" style={{ marginBottom: '12px' }}>
                  <UserCheck size={14} /> For Industry &amp; Startup Mentors
                </span>
                <h2 style={{ fontSize: '1.45rem', marginBottom: '10px' }}>
                  Mentor high-potential teams on your own terms
                </h2>
                <p style={{ color: 'var(--navy-700)', fontSize: '0.93rem', marginBottom: '16px' }}>
                  Receive structured student briefs with match context, set your own INR
                  fee, and accept only the projects you can genuinely help.
                </p>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    fontSize: '0.9rem',
                    color: 'var(--navy-800)',
                  }}
                >
                  <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <CheckCircle2 size={16} color="var(--teal-600)" />
                    Full control over your INR session fee &amp; availability
                  </li>
                  <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <CheckCircle2 size={16} color="var(--teal-600)" />
                    Clear problem, stage &amp; skill context on every request
                  </li>
                  <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <CheckCircle2 size={16} color="var(--teal-600)" />
                    Built-in feedback &amp; milestone tracking per project
                  </li>
                </ul>
              </div>
              <div>
                <button
                  type="button"
                  className="btn btn-teal"
                  onClick={() => onNavigate('auth', 'mentor')}
                >
                  Join as a Mentor <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Mentor Profiles */}
      <section
        id="mentor-preview"
        className="section"
        style={{
          background: 'rgba(255, 255, 255, 0.55)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          borderTop: '1px solid rgba(203, 213, 225, 0.65)',
          borderBottom: '1px solid rgba(203, 213, 225, 0.65)',
        }}
      >
        <div className="container">
          <div className="section-header">
            <div>
              <span className="demo-pill" style={{ marginBottom: '8px' }}>
                Sample Demo Mentor Profiles &amp; Example INR Prices
              </span>
              <h2 className="section-title">Featured Mentors</h2>
              <p className="section-subtitle">
                Every mentor sets their own session fee in INR. You always see their
                experience, focus areas, and full cost before requesting a match.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('auth', 'entrepreneur')}
            >
              Explore All Matches <ArrowRight size={16} />
            </button>
          </div>

          <div className="grid-3">
            {mentors.slice(0, 3).map((mentor, idx) => (
              <article
                key={mentor.id}
                className={`card-depth card-stagger reveal-delay-${idx + 1}`}
              >
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
                  <div className="avatar" style={{ background: mentor.avatarColor }}>
                    {mentor.avatarInitials}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.05rem' }}>{mentor.name}</h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {mentor.role}
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: '0.88rem', color: 'var(--navy-700)', marginBottom: '14px' }}>
                  {mentor.bio}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
                  {mentor.industries.slice(0, 2).map((ind) => (
                    <span key={ind} className="badge badge-indigo">
                      {ind}
                    </span>
                  ))}
                  <span className="badge badge-amber">
                    <Star size={12} fill="currentColor" /> {mentor.sampleRating} (
                    {mentor.sampleReviewsCount} sample)
                  </span>
                </div>

                <div
                  style={{
                    borderTop: '1px solid var(--border)',
                    paddingTop: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--navy-900)' }}>
                      {formatInr(mentor.feeInr)}{' '}
                      <span style={{ fontWeight: 500, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        / {mentor.sessionDurationMins}m
                      </span>
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                      Set by mentor (Demo price)
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.78rem', color: 'var(--teal-600)', fontWeight: 600 }}>
                    <Clock size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {mentor.nextAvailableSlot}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Startup Opportunities */}
      <section id="opportunities-preview" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="demo-pill" style={{ marginBottom: '8px' }}>
                Sample Demo Opportunities
              </span>
              <h2 className="section-title">Challenges, grants &amp; incubation pathways</h2>
              <p className="section-subtitle">
                Discover sample student grants, industry challenges, and incubators
                aligned with your venture’s domain.
              </p>
            </div>
          </div>

          <div className="grid-2">
            {opportunities.map((opp) => (
              <article key={opp.id} className="card-depth">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '10px',
                  }}
                >
                  <span className="badge badge-teal">{opp.type}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <Calendar size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    Deadline: {opp.deadline}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '6px' }}>{opp.title}</h3>
                <div style={{ fontSize: '0.82rem', color: 'var(--indigo-600)', fontWeight: 600, marginBottom: '8px' }}>
                  {opp.organizer} • {opp.domain}
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--navy-700)', marginBottom: '12px' }}>
                  {opp.description}
                </p>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'var(--navy-900)',
                  }}
                >
                  <Award size={16} color="var(--teal-600)" /> {opp.rewardOrGrant}
                </div>
              </article>
            ))}
          </div>

          {/* Closing CTA Banner */}
          <div
            className="dashboard-banner"
            style={{ marginTop: '44px', marginBottom: 0 }}
          >
            <div style={{ maxWidth: '600px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', color: '#5eead4', fontSize: '0.85rem', fontWeight: 600 }}>
                <ShieldCheck size={16} /> Built for transparent student mentorship
              </div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '6px' }}>
                Experience both sides of VentureBridge AI
              </h2>
              <p style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>
                Submit a student idea, review AI-matched mentors with upfront INR fees,
                and accept requests from the Mentor workspace—no real payment or login
                required.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleQuickDemo('entrepreneur')}
              >
                <CheckCircle2 size={16} /> Enter Entrepreneur Demo
              </button>
              <button
                type="button"
                className="btn btn-teal"
                onClick={() => handleQuickDemo('mentor')}
              >
                Enter Mentor Demo
              </button>
            </div>
          </div>
        </div>
      </section>
      {showJudgeDemo && <JudgeDemo onClose={() => setShowJudgeDemo(false)} />}
    </main>
  );
};
