import type { DiscoverySource, SearchConfig } from '../../../types/src/index.ts';

const CATEGORY_SOURCE_CATALOG: Record<string, DiscoverySource[]> = {
  software: [
    {
      name: 'Vercel Careers',
      kind: 'generic_html',
      url: 'https://vercel.com/careers',
      organizationName: 'Vercel',
      organizationType: 'startup',
      keywords: ['intern', 'internship', 'software', 'engineer']
    },
    {
      name: 'Stripe Lever',
      kind: 'lever_board',
      url: 'https://api.lever.co/v0/postings/stripe?mode=json',
      organizationName: 'Stripe',
      organizationType: 'startup',
      keywords: ['intern', 'internship', 'software', 'engineer']
    },
    {
      name: 'Cloudflare Greenhouse',
      kind: 'greenhouse_board',
      url: 'https://boards-api.greenhouse.io/v1/boards/cloudflare/jobs',
      organizationName: 'Cloudflare',
      organizationType: 'startup',
      keywords: ['intern', 'internship', 'software', 'engineer']
    }
  ],
  product: [
    {
      name: 'Notion Careers',
      kind: 'generic_html',
      url: 'https://www.notion.so/careers',
      organizationName: 'Notion',
      organizationType: 'startup',
      keywords: ['intern', 'internship', 'product']
    },
    {
      name: 'Figma Greenhouse',
      kind: 'greenhouse_board',
      url: 'https://boards-api.greenhouse.io/v1/boards/figma/jobs',
      organizationName: 'Figma',
      organizationType: 'startup',
      keywords: ['intern', 'internship', 'product']
    }
  ],
  analyst: [
    {
      name: 'Point72 Careers',
      kind: 'generic_html',
      url: 'https://careers.point72.com/',
      organizationName: 'Point72',
      organizationType: 'hedge_fund',
      keywords: ['intern', 'internship', 'analyst']
    },
    {
      name: 'Bridgewater Careers',
      kind: 'generic_html',
      url: 'https://www.bridgewater.com/careers',
      organizationName: 'Bridgewater Associates',
      organizationType: 'hedge_fund',
      keywords: ['intern', 'internship', 'analyst']
    }
  ],
  venture_capital: [
    {
      name: 'General Catalyst Careers',
      kind: 'generic_html',
      url: 'https://www.generalcatalyst.com/careers/',
      organizationName: 'General Catalyst',
      organizationType: 'venture_capital',
      keywords: ['intern', 'analyst', 'platform']
    },
    {
      name: 'Bessemer Careers',
      kind: 'generic_html',
      url: 'https://www.bvp.com/careers',
      organizationName: 'Bessemer Venture Partners',
      organizationType: 'venture_capital',
      keywords: ['intern', 'analyst', 'investment']
    }
  ],
  private_equity: [
    {
      name: 'Blackstone Careers',
      kind: 'generic_html',
      url: 'https://www.blackstone.com/careers/',
      organizationName: 'Blackstone',
      organizationType: 'private_equity',
      keywords: ['intern', 'analyst', 'private equity']
    }
  ],
  search_fund: [
    {
      name: 'Searchfunder Jobs',
      kind: 'generic_html',
      url: 'https://www.searchfunder.com/',
      organizationName: 'Searchfunder',
      organizationType: 'search_fund',
      keywords: ['intern', 'search fund', 'analyst']
    }
  ],
  consulting: [
    {
      name: 'McKinsey Careers',
      kind: 'generic_html',
      url: 'https://www.mckinsey.com/careers/search-jobs',
      organizationName: 'McKinsey & Company',
      organizationType: 'operating_team',
      keywords: ['intern', 'consulting', 'business analyst']
    },
    {
      name: 'BCG Careers',
      kind: 'generic_html',
      url: 'https://careers.bcg.com/global/en/search-results',
      organizationName: 'Boston Consulting Group',
      organizationType: 'operating_team',
      keywords: ['intern', 'consulting', 'associate']
    },
    {
      name: 'Bain Careers',
      kind: 'generic_html',
      url: 'https://www.bain.com/careers/find-a-role/',
      organizationName: 'Bain & Company',
      organizationType: 'operating_team',
      keywords: ['intern', 'consulting', 'associate consultant']
    }
  ]
};

function dedupeSources(sources: DiscoverySource[]): DiscoverySource[] {
  const seen = new Set<string>();
  return sources.filter((source) => {
    const key = `${source.kind}::${source.url}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function expandSourcesFromCategories(config: SearchConfig): DiscoverySource[] {
  const categorySources = (config.broadCategories ?? []).flatMap((category) => CATEGORY_SOURCE_CATALOG[category] ?? []);
  return dedupeSources([...(config.sources ?? []), ...categorySources]);
}

export function listSupportedBroadCategories(): string[] {
  return Object.keys(CATEGORY_SOURCE_CATALOG);
}
