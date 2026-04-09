import type { CandidateProfile, DiscoverySource, Opportunity, SearchConfig } from '../../types/src/index.ts';
import { fetchText } from './discovery/fetch.js';
import {
  parseAshbyJobs,
  parseGenericHtml,
  parseGreenhouseBoard,
  parseLeverBoard,
  parseRss,
  parseWorkableJobs
} from './discovery/parsers.js';
import { expandSourcesFromCategories } from './discovery/source-discovery.js';

function inferKeywordsFromResume(lines: string[]): string[] {
  const joined = lines.join(' ').toLowerCase();
  const keywordMap: Array<[RegExp, string]> = [
    [/python|java|javascript|typescript|react|node|sql/, 'software'],
    [/product|roadmap|user research|growth/, 'product'],
    [/finance|valuation|modeling|markets|investment/, 'analyst'],
    [/consulting|case competition|strategy/, 'consulting']
  ];

  return keywordMap.filter(([pattern]) => pattern.test(joined)).map(([, keyword]) => keyword);
}

export async function parseResume(rawText: string): Promise<CandidateProfile> {
  const lines = rawText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return {
    summary: lines.slice(0, 3).join(' '),
    facts: lines.slice(0, 10).map((value) => ({
      type: 'RAW_RESUME_LINE',
      value,
      confidence: 0.6
    })),
    bestFitRoles: ['intern', 'analyst', 'research'],
    inferredKeywords: inferKeywordsFromResume(lines)
  };
}

function dedupeOpportunities(items: Opportunity[]): Opportunity[] {
  const seen = new Set<string>();
  const output: Opportunity[] = [];

  for (const item of items) {
    const key = [item.organizationName.toLowerCase(), item.title.toLowerCase(), item.applicationUrl ?? ''].join('::');
    if (seen.has(key)) continue;
    seen.add(key);
    output.push(item);
  }

  return output;
}

async function discoverFromSource(source: DiscoverySource, config: SearchConfig): Promise<Opportunity[]> {
  const body = await fetchText(source.url);

  switch (source.kind) {
    case 'greenhouse_board':
      return parseGreenhouseBoard(body, source, config);
    case 'lever_board':
      return parseLeverBoard(body, source, config);
    case 'workable_jobs':
      return parseWorkableJobs(body, source, config);
    case 'ashby_jobs':
      return parseAshbyJobs(body, source, config);
    case 'generic_html':
    default:
      if (/^\s*</.test(body) && /<rss|<feed/i.test(body)) {
        return parseRss(body, source, config);
      }
      return parseGenericHtml(body, source, config);
  }
}

export async function discoverOpportunities(config: SearchConfig): Promise<Opportunity[]> {
  const sources = expandSourcesFromCategories(config);

  if (sources.length === 0) {
    return config.keywords.map((keyword, index) => ({
      id: `stub-${index + 1}`,
      organizationName: `${keyword} Labs`,
      organizationType: config.organizationTypes[0] ?? 'startup',
      title: `${keyword} Internship`,
      location: config.locations[0],
      sourceUrl: 'https://example.com',
      outreachOnly: false
    }));
  }

  const allResults = await Promise.allSettled(sources.map((source) => discoverFromSource(source, config)));
  const opportunities = allResults.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
  return dedupeOpportunities(opportunities);
}
