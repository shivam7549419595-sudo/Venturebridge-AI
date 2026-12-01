import {
  PLATFORM_FEE_RATE,
  STAGE_LABELS,
  type Idea,
  type MatchResult,
  type MentorProfile,
} from '../types';

export function computePlatformFee(mentorFeeInr: number): number {
  return Math.round(mentorFeeInr * PLATFORM_FEE_RATE);
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function matchMentorsToIdea(
  idea: Idea,
  mentors: MentorProfile[],
): MatchResult[] {
  return mentors
    .map((mentor) => {
      let score = 38; // Base compatibility score
      const reasons: string[] = [];

      // 1. Domain / Industry match (up to +26)
      if (mentor.industries.includes(idea.domain)) {
        score += 26;
        reasons.push(`Direct ${idea.domain} domain expertise`);
      } else {
        reasons.push(`Cross-domain perspective (${mentor.industries[0]})`);
      }

      // 2. Stage alignment (+14)
      if (mentor.preferredStages.includes(idea.stage)) {
        score += 14;
        reasons.push(`Guides ${STAGE_LABELS[idea.stage]}-stage startups`);
      }

      // 3. Skills / Guidance needed overlap (up to +14)
      const normalizedSkills = idea.skillsNeeded.map((s) => s.toLowerCase());
      const matchedSkills = mentor.expertise.filter((exp) =>
        normalizedSkills.some(
          (skill) =>
            exp.toLowerCase().includes(skill) ||
            skill.includes(exp.toLowerCase()),
        ),
      );

      if (matchedSkills.length > 0) {
        score += Math.min(14, 7 * matchedSkills.length);
        reasons.push(`Matches needed skills: ${matchedSkills.slice(0, 2).join(', ')}`);
      }

      // 4. Budget fit (+10 / +4)
      let budgetFit: MatchResult['budgetFit'] = 'within';
      if (mentor.feeInr <= idea.budgetInr) {
        score += 10;
        reasons.push(
          `Fee (${formatInr(mentor.feeInr)}) fits your ${formatInr(idea.budgetInr)} budget`,
        );
      } else if (mentor.feeInr <= idea.budgetInr * 1.25) {
        score += 4;
        budgetFit = 'stretch';
        reasons.push(
          `Slightly above budget (${formatInr(mentor.feeInr)} vs ${formatInr(idea.budgetInr)})`,
        );
      } else {
        budgetFit = 'above';
      }

      // 5. Language & Mode (+8)
      if (mentor.languages.includes(idea.language)) {
        score += 5;
        reasons.push(`Speaks ${idea.language}`);
      }
      if (mentor.mode === 'hybrid' || mentor.mode === idea.mode) {
        score += 3;
      }

      const clampedScore = Math.min(98, Math.max(45, score));

      return {
        mentor,
        score: clampedScore,
        reasons: reasons.slice(0, 4),
        budgetFit,
      };
    })
    .sort((a, b) => b.score - a.score);
}
