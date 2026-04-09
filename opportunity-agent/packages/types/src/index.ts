import { z } from 'zod';

export const OrganizationTypeSchema = z.enum([
  'startup',
  'hedge_fund',
  'private_equity',
  'venture_capital',
  'search_fund',
  'search_fund_partner',
  'investment_firm',
  'operating_team'
]);

export const BroadCategorySchema = z.enum([
  'software',
  'product',
  'analyst',
  'venture_capital',
  'private_equity',
  'search_fund',
  'consulting'
]);

export const DiscoverySourceSchema = z.object({
  name: z.string(),
  kind: z.enum(['greenhouse_board', 'lever_board', 'workable_jobs', 'ashby_jobs', 'generic_html']).default('generic_html'),
  url: z.string().url(),
  organizationName: z.string().optional(),
  organizationType: OrganizationTypeSchema.optional(),
  defaultLocation: z.string().optional(),
  keywords: z.array(z.string()).default([])
});

export const UserProfileSchema = z.object({
  fullName: z.string().optional(),
  graduationYear: z.number().int().optional(),
  major: z.string().optional(),
  school: z.string().optional(),
  workAuthorization: z.string().optional(),
  targetCategories: z.array(BroadCategorySchema).default([]),
  preferredLocations: z.array(z.string()).default([]),
  rolesWanted: z.array(z.string()).default([]),
  rolesExcluded: z.array(z.string()).default([]),
  companyTypesPrioritized: z.array(z.string()).default([]),
  searchStyle: z.enum(['broad', 'selective']).default('broad')
});

export const OutreachStyleProfileSchema = z.object({
  sampleEmailText: z.string().default(''),
  toneDescriptors: z.array(z.string()).default([]),
  doNotUsePhrases: z.array(z.string()).default([]),
  notes: z.string().optional()
});

export const SearchConfigSchema = z.object({
  broadCategories: z.array(BroadCategorySchema).default([]),
  keywords: z.array(z.string()).default([]),
  locations: z.array(z.string()).default([]),
  organizationTypes: z.array(OrganizationTypeSchema).default(['startup']),
  includeOutreachOnly: z.boolean().default(true),
  graduationYear: z.number().int().optional(),
  workAuthorization: z.string().optional(),
  notes: z.string().optional(),
  sources: z.array(DiscoverySourceSchema).default([]),
  userProfile: UserProfileSchema.optional(),
  outreachStyleProfile: OutreachStyleProfileSchema.optional()
});

export const ResumeFactSchema = z.object({
  type: z.string(),
  value: z.string(),
  evidence: z.string().optional(),
  confidence: z.number().min(0).max(1).default(0.5)
});

export const CandidateProfileSchema = z.object({
  summary: z.string(),
  facts: z.array(ResumeFactSchema),
  bestFitRoles: z.array(z.string()).default([]),
  inferredKeywords: z.array(z.string()).default([])
});

export const OpportunitySchema = z.object({
  id: z.string(),
  organizationName: z.string(),
  organizationType: OrganizationTypeSchema,
  title: z.string(),
  location: z.string().optional(),
  applicationUrl: z.string().url().optional(),
  sourceUrl: z.string().url().optional(),
  outreachOnly: z.boolean().default(false)
});

export const RankedOpportunitySchema = OpportunitySchema.extend({
  fitScore: z.number(),
  fitReasons: z.array(z.string())
});

export const DraftPreviewSchema = z.object({
  subject: z.string(),
  body: z.string(),
  explanation: z.array(z.string()),
  hallucinationRiskScore: z.number().min(0).max(1).default(0),
  validationWarnings: z.array(z.string()).default([])
});

export const LeadSchema = z.object({
  id: z.string(),
  opportunity: RankedOpportunitySchema,
  draft: DraftPreviewSchema,
  status: z.enum(['pending', 'approved', 'rejected', 'edited']).default('pending')
});

export type BroadCategory = z.infer<typeof BroadCategorySchema>;
export type DiscoverySource = z.infer<typeof DiscoverySourceSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export type OutreachStyleProfile = z.infer<typeof OutreachStyleProfileSchema>;
export type SearchConfig = z.infer<typeof SearchConfigSchema>;
export type CandidateProfile = z.infer<typeof CandidateProfileSchema>;
export type Opportunity = z.infer<typeof OpportunitySchema>;
export type RankedOpportunity = z.infer<typeof RankedOpportunitySchema>;
export type DraftPreview = z.infer<typeof DraftPreviewSchema>;
export type Lead = z.infer<typeof LeadSchema>;
