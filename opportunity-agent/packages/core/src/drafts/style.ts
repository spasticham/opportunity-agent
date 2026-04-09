import type { CandidateProfile, OutreachStyleProfile, RankedOpportunity, UserProfile, DraftPreview } from '../../../types/src/index.ts';

function topResumeEvidence(profile: CandidateProfile | null): string[] {
  if (!profile) return [];
  return profile.facts.slice(0, 3).map((fact) => fact.value);
}

export function createDraftPreview(params: {
  opportunity: RankedOpportunity;
  userProfile?: UserProfile;
  styleProfile?: OutreachStyleProfile;
  candidateProfile: CandidateProfile | null;
}): DraftPreview {
  const { opportunity, userProfile, styleProfile, candidateProfile } = params;
  const evidence = topResumeEvidence(candidateProfile);
  const name = userProfile?.fullName ?? '[Your Name]';
  const school = userProfile?.school ? `, a student at ${userProfile.school}` : '';
  const major = userProfile?.major ? ` studying ${userProfile.major}` : '';
  const isOutreach = opportunity.outreachOnly;

  const subject = isOutreach
    ? `Exploring opportunities at ${opportunity.organizationName}`
    : `Interest in ${opportunity.title} at ${opportunity.organizationName}`;

  const opening = isOutreach
    ? `I came across ${opportunity.organizationName} and was impressed by the work your team is doing.`
    : `I'm writing about the ${opportunity.title} role${opportunity.location ? ` in ${opportunity.location}` : ''}.`;

  const intro = `My name is ${name}${school}${major}.`;

  const evidenceBlock = evidence.length
    ? `Relevant highlights from my background: ${evidence.join('. ')}.`
    : '';

  const fitBlock = opportunity.fitReasons.length
    ? `I believe this could be a strong fit because: ${opportunity.fitReasons.filter((r) => !r.startsWith('matches excluded')).slice(0, 3).join('; ')}.`
    : '';

  const closing = isOutreach
    ? `I'd welcome the chance to learn more about your team and any upcoming opportunities.`
    : `I'd love to discuss how my background aligns with this role.`;

  const body = [
    `Hi ${opportunity.organizationName} team,`,
    '',
    opening,
    '',
    intro,
    evidenceBlock,
    fitBlock,
    '',
    closing,
    '',
    `Best,`,
    name
  ].filter((line) => line !== undefined && line !== '').join('\n');

  return {
    subject,
    body,
    explanation: [
      `generated from opportunity: ${opportunity.title}`,
      `organization: ${opportunity.organizationName}`,
      `resume evidence used: ${evidence.length}`,
      `fit reasons used: ${opportunity.fitReasons.length}`,
      `outreach-only: ${isOutreach}`
    ],
    hallucinationRiskScore: 0,
    validationWarnings: []
  };
}
