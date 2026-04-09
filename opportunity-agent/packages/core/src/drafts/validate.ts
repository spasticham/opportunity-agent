import type { DraftPreview, OutreachStyleProfile } from '../../../types/src/index.ts';

const FORBIDDEN_PATTERNS = [
  /i('m| am) passionate about/i,
  /i('ve| have) been following/i,
  /dream company/i,
  /i('d| would) love the opportunity/i,
  /perfect fit/i,
  /thrilled to apply/i,
  /since i was a child/i,
  /always wanted to/i
];

export function validateDraft(draft: DraftPreview, styleProfile?: OutreachStyleProfile): DraftPreview {
  const warnings: string[] = [];
  let riskScore = 0;

  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(draft.body) || pattern.test(draft.subject)) {
      warnings.push(`contains forbidden pattern: ${pattern.source}`);
      riskScore += 0.15;
    }
  }

  const userBanned = styleProfile?.doNotUsePhrases ?? [];
  for (const phrase of userBanned) {
    if (draft.body.toLowerCase().includes(phrase.toLowerCase()) || draft.subject.toLowerCase().includes(phrase.toLowerCase())) {
      warnings.push(`contains user-banned phrase: "${phrase}"`);
      riskScore += 0.1;
    }
  }

  if (draft.body.includes('[Name]') || draft.body.includes('[Company]') || draft.body.includes('[Your Name]')) {
    warnings.push('contains unresolved placeholder');
    riskScore += 0.2;
  }

  if (draft.body.length < 50) {
    warnings.push('draft body is very short');
    riskScore += 0.1;
  }

  if (draft.body.length > 2000) {
    warnings.push('draft body is very long');
    riskScore += 0.05;
  }

  return {
    ...draft,
    hallucinationRiskScore: Math.min(1, riskScore),
    validationWarnings: [...(draft.validationWarnings ?? []), ...warnings]
  };
}
