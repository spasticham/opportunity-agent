import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadSearchConfig } from '../packages/config/src/index.ts';
import { discoverOpportunities, parseResume } from '../packages/core/src/index.ts';
import { expandSourcesFromCategories, listSupportedBroadCategories } from '../packages/core/src/discovery/source-discovery.ts';
import { rankOpportunities } from '../packages/core/src/fit-matching/rank.ts';
import { createDraftPreview } from '../packages/core/src/drafts/style.ts';
import { validateDraft } from '../packages/core/src/drafts/validate.ts';
import type { Lead } from '../packages/types/src/index.ts';

function getArg(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function log(stage: string, msg: string) {
  console.log(`[${new Date().toISOString()}] [${stage}] ${msg}`);
}

async function main() {
  const configPath = getArg('--config');
  const resumePath = getArg('--resume');
  const emailStylePath = getArg('--email-style');
  const outputDirArg = getArg('--output-dir') ?? './outputs/latest-run';
  const dryRun = process.argv.includes('--dry-run');

  if (!configPath) throw new Error('Missing --config');
  if (!dryRun && !resumePath) throw new Error('Missing --resume unless --dry-run');

  const outputDir = resolve(outputDirArg);
  await mkdir(outputDir, { recursive: true });

  log('config', 'Loading search config...');
  const config = await loadSearchConfig(resolve(configPath));

  log('sources', 'Expanding sources...');
  const expandedSources = expandSourcesFromCategories(config);
  log('sources', `${expandedSources.length} sources`);

  log('resume', 'Parsing resume...');
  const resumeText = resumePath ? await readFile(resolve(resumePath), 'utf8') : '';
  const profile = resumePath ? await parseResume(resumeText) : null;

  log('style', 'Loading outreach style...');
  const emailStyleText = emailStylePath ? await readFile(resolve(emailStylePath), 'utf8') : '';
  const styleProfile = {
    sampleEmailText: emailStyleText || config.outreachStyleProfile?.sampleEmailText || '',
    toneDescriptors: config.outreachStyleProfile?.toneDescriptors ?? [],
    doNotUsePhrases: config.outreachStyleProfile?.doNotUsePhrases ?? [],
    notes: config.outreachStyleProfile?.notes
  };

  log('discovery', 'Discovering opportunities...');
  const rawOpportunities = dryRun ? [] : await discoverOpportunities(config);
  log('discovery', `${rawOpportunities.length} raw opportunities`);

  log('ranking', 'Ranking...');
  const ranked = rankOpportunities(rawOpportunities, config, profile);
  log('ranking', `${ranked.length} after ranking (removed ${rawOpportunities.length - ranked.length})`);

  log('drafts', 'Generating drafts...');
  const leads: Lead[] = ranked.map((opportunity, i) => {
    const raw = createDraftPreview({ opportunity, userProfile: config.userProfile, styleProfile, candidateProfile: profile });
    const validated = validateDraft(raw, styleProfile);
    return { id: `lead-${i + 1}`, opportunity, draft: validated, status: 'pending' as const };
  });
  log('drafts', `${leads.length} leads with drafts`);

  const warnCount = leads.filter((l) => l.draft.validationWarnings.length > 0).length;
  const avgRisk = leads.length ? leads.reduce((s, l) => s + l.draft.hallucinationRiskScore, 0) / leads.length : 0;

  log('output', 'Writing files...');
  await writeFile(resolve(outputDir, 'run-summary.json'), JSON.stringify({
    dryRun, timestamp: new Date().toISOString(),
    supportedBroadCategories: listSupportedBroadCategories(),
    config: { ...config, outreachStyleProfile: styleProfile },
    expandedSources, profile,
    stats: { rawOpportunities: rawOpportunities.length, rankedOpportunities: ranked.length, leadsGenerated: leads.length, draftsWithWarnings: warnCount, averageHallucinationRisk: avgRisk }
  }, null, 2));
  await writeFile(resolve(outputDir, 'expanded-sources.json'), JSON.stringify(expandedSources, null, 2));
  await writeFile(resolve(outputDir, 'candidate-profile.json'), JSON.stringify(profile, null, 2));
  await writeFile(resolve(outputDir, 'outreach-style-profile.json'), JSON.stringify(styleProfile, null, 2));
  await writeFile(resolve(outputDir, 'opportunities.json'), JSON.stringify(ranked, null, 2));
  await writeFile(resolve(outputDir, 'leads.json'), JSON.stringify(leads, null, 2));

  const csvH = 'id,organization,title,location,fitScore,applicationUrl,draftSubject,status,warnings';
  const csvR = leads.map((l) => [
    l.id,
    `"${l.opportunity.organizationName.replace(/"/g, '""')}"`,
    `"${l.opportunity.title.replace(/"/g, '""')}"`,
    `"${(l.opportunity.location ?? '').replace(/"/g, '""')}"`,
    l.opportunity.fitScore,
    l.opportunity.applicationUrl ?? '',
    `"${l.draft.subject.replace(/"/g, '""')}"`,
    l.status,
    l.draft.validationWarnings.length
  ].join(','));
  await writeFile(resolve(outputDir, 'leads-export.csv'), [csvH, ...csvR].join('\n'));

  const lines = [
    '=== Opportunity Agent Run Summary ===',
    `Date: ${new Date().toISOString()}`,
    `Dry run: ${dryRun}`, '',
    '--- Config ---',
    `Categories: ${config.broadCategories.join(', ') || '(none)'}`,
    `Keywords: ${config.keywords.join(', ') || '(none)'}`,
    `Locations: ${config.locations.join(', ') || '(none)'}`,
    `Style: ${config.userProfile?.searchStyle ?? 'broad'}`, '',
    '--- Pipeline ---',
    `Sources: ${expandedSources.length}`,
    `Raw opportunities: ${rawOpportunities.length}`,
    `After ranking: ${ranked.length}`,
    `Leads: ${leads.length}`,
    `Warnings: ${warnCount}`,
    `Avg risk: ${avgRisk.toFixed(3)}`, '',
    '--- Top Leads ---'
  ];
  for (const l of leads.slice(0, 30)) {
    lines.push(`  [${l.opportunity.fitScore}] ${l.opportunity.organizationName} — ${l.opportunity.title}${l.opportunity.location ? ` (${l.opportunity.location})` : ''}`);
    if (l.draft.validationWarnings.length) lines.push(`    ⚠ ${l.draft.validationWarnings.join(', ')}`);
  }
  if (leads.length > 30) lines.push(`  ... and ${leads.length - 30} more`);
  lines.push('', `Output: ${outputDir}`);
  await writeFile(resolve(outputDir, 'summary.txt'), lines.join('\n'));

  log('done', `${leads.length} leads written to ${outputDir}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
