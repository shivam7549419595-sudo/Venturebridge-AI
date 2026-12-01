import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Filter,
  GitCompare,
  Package,
  Sparkles,
  Star,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { DOMAINS, LANGUAGES, type Idea, type MatchResult } from '../types';
import { formatInr, matchMentorsToIdea } from '../utils/matching';
import { BookingModal } from './BookingModal';
import { MentorComparePanel } from './MentorComparePanel';

interface MentorRecommendationsProps {
  idea: Idea;
  onRequestSent: () => void;
}

export const MentorRecommendations: React.FC<MentorRecommendationsProps> = ({
  idea,
  onRequestSent,
}) => {
  const { mentors, requests, requestMentorMatch } = useAppState();

  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [maxFee, setMaxFee] = useState<number>(3000);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(true);
  const [selectedMatch, setSelectedMatch] = useState<MatchResult | null>(null);
  const [showCompare, setShowCompare] = useState<boolean>(false);

  const allMatches = useMemo(
    () => matchMentorsToIdea(idea, mentors),
    [idea, mentors],
  );

  const filteredMatches = useMemo(() => {
    return allMatches.filter(({ mentor }) => {
      if (onlyAvailable && !mentor.isAvailable) return false;
      if (domainFilter !== 'all' && !mentor.industries.includes(domainFilter)) {
        return false;
      }
      if (languageFilter !== 'all' && !mentor.languages.includes(languageFilter)) {
        return false;
      }
      if (mentor.feeInr > maxFee) return false;
      return true;
    });
  }, [allMatches, domainFilter, languageFilter, maxFee, onlyAvailable]);

  const activePendingRequest = requests.find(
    (r) => r.ideaId === idea.id && r.status === 'pending',
  );

  return (
    <div>
      {/* Filters Bar */}
      <div className="card" style={{ marginBottom: '20px', padding: '18px 20px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
            <Filter size={16} color="var(--indigo-600)" />
            AI-Assisted Mentor Matches for “{idea.title || 'Your Idea'}”
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {filteredMatches.length >= 2 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowCompare(true)}
              >
                <GitCompare size={14} /> Compare Mentors
              </button>
            )}
            <span className="demo-pill">Sample Demo Mentors &amp; Example INR Prices</span>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            alignItems: 'end',
          }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="filter-domain">
              Domain
            </label>
            <select
              id="filter-domain"
              className="select"
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
            >
              <option value="all">All Domains</option>
              {DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="filter-lang">
              Language
            </label>
            <select
              id="filter-lang"
              className="select"
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
            >
              <option value="all">All Languages</option>
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="filter-fee">
              Max Session Fee: {formatInr(maxFee)}
            </label>
            <input
              id="filter-fee"
              type="range"
              min={500}
              max={3000}
              step={100}
              value={maxFee}
              onChange={(e) => setMaxFee(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--indigo-600)' }}
            />
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.86rem',
              fontWeight: 600,
              cursor: 'pointer',
              paddingBottom: '8px',
            }}
          >
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
            />
            Available now only
          </label>
        </div>
      </div>

      {/* Results */}
      {filteredMatches.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '36px 20px' }}>
          <h3 style={{ marginBottom: '6px' }}>No mentors match your current filters</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '14px' }}>
            Try increasing the maximum INR fee or switching Domain / Language to “All”.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setDomainFilter('all');
              setLanguageFilter('all');
              setMaxFee(3000);
              setOnlyAvailable(false);
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {filteredMatches.map((match, idx) => {
            const { mentor, score, reasons, budgetFit } = match;
            const isRequested = activePendingRequest?.mentorId === mentor.id;
            const isAssigned = idea.assignedMentorId === mentor.id;

            return (
              <article
                key={mentor.id}
                className="card-depth card-stagger"
                style={{ animationDelay: `${idx * 0.08}s` }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '12px',
                    marginBottom: '12px',
                  }}
                >
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div className="avatar" style={{ background: mentor.avatarColor }}>
                      {mentor.avatarInitials}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.08rem' }}>{mentor.name}</h3>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {mentor.role} • {mentor.yearsExperience} yrs exp
                      </div>
                    </div>
                  </div>
                  <span className="badge badge-teal">
                    <Sparkles size={12} /> {score}% Match
                  </span>
                </div>

                <p style={{ fontSize: '0.88rem', color: 'var(--navy-700)', marginBottom: '12px' }}>
                  {mentor.bio}
                </p>

                {/* Match Reasons */}
                <div
                  style={{
                    background: 'var(--bg-warm)',
                    border: '1px solid var(--border)',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    marginBottom: '12px',
                  }}
                >
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--indigo-600)', marginBottom: '4px' }}>
                    AI Match Reasons
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '0.8rem', color: 'var(--navy-800)' }}>
                    {reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>

                {/* Focus & Rating */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                  {mentor.expertise.slice(0, 3).map((exp) => (
                    <span key={exp} className="badge badge-indigo">
                      {exp}
                    </span>
                  ))}
                  <span className="badge badge-amber">
                    <Star size={11} fill="currentColor" /> {mentor.sampleRating} (
                    {mentor.sampleReviewsCount} sample)
                  </span>
                </div>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  <strong>Sample focus:</strong> {mentor.focusAreas[0]}
                </div>

                {/* Pricing & Slot Box */}
                <div
                  style={{
                    borderTop: '1px solid var(--border)',
                    paddingTop: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                      <span style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--navy-900)' }}>
                        {formatInr(mentor.feeInr)}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        / {mentor.sessionDurationMins} mins
                      </span>
                      {budgetFit === 'within' && (
                        <span className="badge badge-teal">Fits budget</span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      Fee set by mentor • Example demo price
                    </div>
                    {mentor.packageName && mentor.packagePriceInr && (
                      <div style={{ fontSize: '0.77rem', color: 'var(--indigo-600)', fontWeight: 600, marginTop: '4px' }}>
                        <Package size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {mentor.packageName}: {formatInr(mentor.packagePriceInr)}
                      </div>
                    )}
                    <div style={{ fontSize: '0.78rem', color: 'var(--teal-600)', fontWeight: 600, marginTop: '4px' }}>
                      <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      Next slot: {mentor.nextAvailableSlot}
                    </div>
                  </div>

                  {isAssigned ? (
                    <span className="badge badge-teal" style={{ padding: '8px 12px' }}>
                      <CheckCircle2 size={14} /> Assigned Mentor
                    </span>
                  ) : isRequested ? (
                    <span className="badge badge-amber" style={{ padding: '8px 12px' }}>
                      Request Pending Acceptance
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setSelectedMatch(match)}
                    >
                      View Profile &amp; Request
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedMatch && (
        <BookingModal
          idea={idea}
          match={selectedMatch}
          onClose={() => setSelectedMatch(null)}
          onConfirm={({ bookingType, selectedSlot, noteToMentor }) => {
            requestMentorMatch({
              ideaId: idea.id,
              mentorId: selectedMatch.mentor.id,
              bookingType,
              selectedSlot,
              noteToMentor,
              matchScore: selectedMatch.score,
              matchReasons: selectedMatch.reasons,
            });
            setSelectedMatch(null);
            onRequestSent();
          }}
        />
      )}

      {showCompare && (
        <MentorComparePanel
          matches={filteredMatches}
          onSelect={(match) => {
            setSelectedMatch(match);
            setShowCompare(false);
          }}
          onClose={() => setShowCompare(false)}
        />
      )}
    </div>
  );
};
