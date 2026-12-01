import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Package,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import type { Idea, MatchResult } from '../types';
import { computePlatformFee, formatInr } from '../utils/matching';

interface BookingModalProps {
  idea: Idea;
  match: MatchResult;
  onClose: () => void;
  onConfirm: (params: {
    bookingType: 'single' | 'package';
    selectedSlot: string;
    noteToMentor: string;
  }) => void;
}

function getMentorShortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts[0]?.toLowerCase() === 'dr.' && parts[1]) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0] ?? fullName;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  idea,
  match,
  onClose,
  onConfirm,
}) => {
  const { mentor, score, reasons } = match;
  const shortName = getMentorShortName(mentor.name);
  const [bookingType, setBookingType] = useState<'single' | 'package'>('single');
  const [selectedSlot, setSelectedSlot] = useState(mentor.nextAvailableSlot);
  const [noteToMentor, setNoteToMentor] = useState(
    `Hi ${shortName}, we’re building "${idea.title}" (${idea.stage} stage) and would love guidance on ${idea.skillsNeeded.slice(0, 2).join(' & ') || 'our next milestone'}.`,
  );

  const slotOptions = [
    mentor.nextAvailableSlot,
    'Thu, 6:00 PM IST',
    'Sat, 4:30 PM IST',
  ];

  const baseFee =
    bookingType === 'package' && mentor.packagePriceInr
      ? mentor.packagePriceInr
      : mentor.feeInr;
  const platformFee = computePlatformFee(baseFee);
  const total = baseFee + platformFee;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="modal-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div className="avatar" style={{ background: mentor.avatarColor }}>
              {mentor.avatarInitials}
            </div>
            <div>
              <h2 id="booking-modal-title" style={{ fontSize: '1.25rem' }}>
                {mentor.name}
              </h2>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {mentor.role} • {mentor.yearsExperience} yrs exp
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Match & Sample Rating */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
          <span className="badge badge-teal">{score}% AI Match</span>
          <span className="badge badge-amber">
            <Star size={12} fill="currentColor" /> {mentor.sampleRating} (
            {mentor.sampleReviewsCount} sample reviews)
          </span>
          <span className="badge badge-navy">
            {mentor.mode === 'hybrid'
              ? 'Online or In-Person'
              : mentor.mode === 'online'
                ? 'Online Video'
                : 'In-Person'}{' '}
            • {mentor.location}
          </span>
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--navy-700)', marginBottom: '14px' }}>
          {mentor.bio}
        </p>

        {/* Match Reasons */}
        <div
          style={{
            background: 'var(--teal-50)',
            border: '1px solid #99f6e4',
            borderRadius: '12px',
            padding: '12px 14px',
            marginBottom: '16px',
          }}
        >
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--teal-600)', marginBottom: '6px' }}>
            Why {shortName} matches {idea.title || 'your idea'}:
          </div>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.84rem', color: 'var(--navy-800)' }}>
            {reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>

        {/* Sample Focus Areas */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--navy-800)', marginBottom: '6px' }}>
            Sample Focus Areas
          </div>
          <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.84rem', color: 'var(--navy-700)' }}>
            {mentor.focusAreas.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>

        {/* Session vs Package Choice */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '8px' }}>
            Choose Session Option (Mentor-Set Demo Prices)
          </div>
          <div className="grid-2" style={{ gap: '10px' }}>
            <button
              type="button"
              onClick={() => setBookingType('single')}
              style={{
                textAlign: 'left',
                padding: '12px',
                borderRadius: '12px',
                border:
                  bookingType === 'single'
                    ? '2px solid var(--indigo-600)'
                    : '1px solid var(--border)',
                background: bookingType === 'single' ? 'var(--indigo-50)' : '#fff',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                Single 1:1 Session
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <Clock size={12} style={{ verticalAlign: 'middle' }} />{' '}
                {mentor.sessionDurationMins} mins
              </div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '6px', color: 'var(--indigo-600)' }}>
                {formatInr(mentor.feeInr)}
              </div>
            </button>

            {mentor.packageName && mentor.packagePriceInr ? (
              <button
                type="button"
                onClick={() => setBookingType('package')}
                style={{
                  textAlign: 'left',
                  padding: '12px',
                  borderRadius: '12px',
                  border:
                    bookingType === 'package'
                      ? '2px solid var(--indigo-600)'
                      : '1px solid var(--border)',
                  background: bookingType === 'package' ? 'var(--indigo-50)' : '#fff',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Package size={14} /> {mentor.packageName}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {mentor.packageIncludes?.slice(0, 2).join(' • ')}
                </div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '6px', color: 'var(--indigo-600)' }}>
                  {formatInr(mentor.packagePriceInr)}
                </div>
              </button>
            ) : null}
          </div>
        </div>

        {/* Slot & Note */}
        <div className="form-group">
          <label className="form-label" htmlFor="slot-select">
            <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Preferred Session Slot
          </label>
          <select
            id="slot-select"
            className="select"
            value={selectedSlot}
            onChange={(e) => setSelectedSlot(e.target.value)}
          >
            {slotOptions.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="note-mentor">
            Note to Mentor
          </label>
          <textarea
            id="note-mentor"
            className="textarea"
            style={{ minHeight: '70px' }}
            value={noteToMentor}
            onChange={(e) => setNoteToMentor(e.target.value)}
          />
        </div>

        {/* Transparent Cost Breakdown */}
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid var(--border)',
            borderRadius: '14px',
            padding: '14px 16px',
            marginBottom: '18px',
          }}
        >
          <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Transparent Cost Breakdown</span>
            <span className="demo-pill">Example Demo Price</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '4px' }}>
            <span>Mentor Fee (set directly by {shortName})</span>
            <strong>{formatInr(baseFee)}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '8px', color: 'var(--text-muted)' }}>
            <span>Platform Facilitation Fee (5% demo)</span>
            <span>{formatInr(platformFee)}</span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1rem',
              fontWeight: 800,
              paddingTop: '8px',
              borderTop: '1px solid var(--border)',
            }}
          >
            <span>Estimated Total (upon mentor acceptance)</span>
            <span style={{ color: 'var(--indigo-600)' }}>{formatInr(total)}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            <Info size={13} /> No real payment is processed in this prototype.
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              onConfirm({
                bookingType,
                selectedSlot,
                noteToMentor,
              })
            }
          >
            <CheckCircle2 size={16} /> Send Match Request
          </button>
        </div>

        <div style={{ marginTop: '10px', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
          <ShieldCheck size={13} /> Mentor reviews your idea summary and accepts before the session is confirmed.
        </div>
      </div>
    </div>
  );
};
