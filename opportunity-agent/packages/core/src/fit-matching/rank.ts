import type { CandidateProfile, RankedOpportunity, Opportunity, SearchConfig } from '../../../types/src/index.ts';

function scoreTitle(title: string, desired: string[], excluded: string[]): { score: number; reasons: string[] } {
  const lower = title.toLowerCase();
  let score = 0;
  const reasons: string[] = [];

  if (/(intern|internship|student|campus|undergraduate|new grad|new graduate|analyst program|co-op|coop)/i.test(title)) {
    score += 4;
    reasons.push('title suggests student or internship role');
  }

  for (const wanted of desired) {
    if (lower.includes(wanted.toLowerCase())) {
      score += 3;
      reasons.push(`matches desired role: ${wanted}`);
    }
  }

  for (const blocked of excluded) {
    if (lower.includes(blocked.toLowerCase())) {
      score -= 6;
      reasons.push(`matches excluded role term: ${blocked}`);
    }
  }

  if (/(senior|staff|principal|director|manager|lead|vp|head of)/i.test(title)) {
    score -= 6;
    reasons.push('title appears too senior');
  }

  return { score, reasons };
}

function scoreLocation(location: string | undefined, preferredLocations: string[]): { score: number; reasons: string[] } {
  if (!location || preferredLocations.length === 0) return { score: 0, reasons: [] };
  const lower = location.toLowerCase();
  if (lower.includes('remote')) return { score: 2, reasons: ['remote role'] };
  const matched = preferredLocations.find((entry) => lower.includes(entry.toLowerCase()) || entry.toLowerCase().includes(lower));
  return matched ? { score: 2, reasons: [`matches preferred location: ${matched}`] } : { score: 0, reasons: [] };
}

function scoreResumeFit(title: string, profile: CandidateProfile | null): { score: number; reasons: string[] } {
  if (!profile) return { score: 0, reasons: [] };
  const lower = title.toLowerCase();
  const matched = profile.inferredKeywords.filter((keyword) => lower.includes(keyword.toLowerCase()));
  return {
    score: matched.length * 2,
    reasons: matched.map((keyword) => `resume suggests fit for ${keyword}`)
  };
}

export function rankOpportunities(opportunities: Opportunity[], config: SearchConfig, profile: CandidateProfile | null): RankedOpportunity[] {
  const desired = config.userProfile?.rolesWanted ?? [];
  const excluded = config.userProfile?.rolesExcluded ?? [];
  const preferredLocations = config.userProfile?.preferredLocations?.length ? config.userProfile.preferredLocations : config.locations;
  const isSelective = config.userProfile?.searchStyle === 'selective';

  return opportunities
    .map((item) => {
      const titleScore = scoreTitle(item.title, desired, excluded);
      const locationScore = scoreLocation(item.location, preferredLocations);
      const resumeScore = scoreResumeFit(item.title, profile);
      const fitScore = titleScore.score + locationScore.score + resumeScore.score;
      return {
        ...item,
        fitScore,
        fitReasons: [...titleScore.reasons, ...locationScore.reasons, ...resumeScore.reasons]
      };
    })
    .filter((item) => isSelective ? item.fitScore >= 2 : item.fitScore > -3)
    .sort((a, b) => b.fitScore - a.fitScore || a.organizationName.localeCompare(b.organizationName));
}
