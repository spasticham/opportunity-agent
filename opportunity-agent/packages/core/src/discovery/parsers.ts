import { load } from 'cheerio';
import { XMLParser } from 'fast-xml-parser';
import type { DiscoverySource, Opportunity, SearchConfig } from '../../../types/src/index.ts';

function normalizeText(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  const normalized = value.replace(/\s+/g, ' ').trim();
  return normalized || undefined;
}

function includesKeyword(title: string, sourceKeywords: string[], configKeywords: string[]): boolean {
  const combined = [...sourceKeywords, ...configKeywords].map((value) => value.toLowerCase());
  if (combined.length === 0) return true;
  const lower = title.toLowerCase();
  return combined.some((keyword) => lower.includes(keyword));
}

function includesLocation(location: string | undefined, config: SearchConfig, source: DiscoverySource): boolean {
  const desired = config.locations.map((value) => value.toLowerCase());
  if (desired.length === 0) return true;
  const actual = (location ?? source.defaultLocation ?? '').toLowerCase();
  return desired.some((entry) => actual.includes(entry) || entry.includes(actual));
}

function makeOpportunity(source: DiscoverySource, title: string, applicationUrl: string | undefined, location: string | undefined, sourceUrl?: string): Opportunity | null {
  const normalizedTitle = normalizeText(title);
  if (!normalizedTitle) return null;

  return {
    id: `${source.name}:${normalizedTitle}:${applicationUrl ?? source.url}`,
    organizationName: source.organizationName ?? source.name,
    organizationType: source.organizationType ?? 'startup',
    title: normalizedTitle,
    location: normalizeText(location) ?? source.defaultLocation,
    applicationUrl,
    sourceUrl: sourceUrl ?? source.url,
    outreachOnly: false
  };
}

export function parseGreenhouseBoard(body: string, source: DiscoverySource, config: SearchConfig): Opportunity[] {
  const payload = JSON.parse(body) as { jobs?: Array<{ title?: string; absolute_url?: string; location?: { name?: string } }> };
  return (payload.jobs ?? [])
    .map((job) => makeOpportunity(source, job.title ?? '', job.absolute_url, job.location?.name, source.url))
    .filter((job): job is Opportunity => Boolean(job))
    .filter((job) => includesKeyword(job.title, source.keywords, config.keywords))
    .filter((job) => includesLocation(job.location, config, source));
}

export function parseLeverBoard(body: string, source: DiscoverySource, config: SearchConfig): Opportunity[] {
  const payload = JSON.parse(body) as Array<{ text?: string; hostedUrl?: string; categories?: { location?: string } }>;
  return payload
    .map((job) => makeOpportunity(source, job.text ?? '', job.hostedUrl, job.categories?.location, source.url))
    .filter((job): job is Opportunity => Boolean(job))
    .filter((job) => includesKeyword(job.title, source.keywords, config.keywords))
    .filter((job) => includesLocation(job.location, config, source));
}

export function parseWorkableJobs(body: string, source: DiscoverySource, config: SearchConfig): Opportunity[] {
  const payload = JSON.parse(body) as { jobs?: Array<{ title?: string; url?: string; location?: { location_str?: string } }> };
  return (payload.jobs ?? [])
    .map((job) => makeOpportunity(source, job.title ?? '', job.url, job.location?.location_str, source.url))
    .filter((job): job is Opportunity => Boolean(job))
    .filter((job) => includesKeyword(job.title, source.keywords, config.keywords))
    .filter((job) => includesLocation(job.location, config, source));
}

export function parseAshbyJobs(body: string, source: DiscoverySource, config: SearchConfig): Opportunity[] {
  const payload = JSON.parse(body) as { jobs?: Array<{ title?: string; jobUrl?: string; locationName?: string }> };
  return (payload.jobs ?? [])
    .map((job) => makeOpportunity(source, job.title ?? '', job.jobUrl, job.locationName, source.url))
    .filter((job): job is Opportunity => Boolean(job))
    .filter((job) => includesKeyword(job.title, source.keywords, config.keywords))
    .filter((job) => includesLocation(job.location, config, source));
}

export function parseGenericHtml(body: string, source: DiscoverySource, config: SearchConfig): Opportunity[] {
  const $ = load(body);
  const anchors = $('a').toArray();

  return anchors
    .map((node) => {
      const element = $(node);
      const title = normalizeText(element.text());
      const href = element.attr('href');
      if (!title || !href) return null;
      const absoluteUrl = new URL(href, source.url).toString();
      return makeOpportunity(source, title, absoluteUrl, source.defaultLocation, source.url);
    })
    .filter((job): job is Opportunity => Boolean(job))
    .filter((job) => includesKeyword(job.title, source.keywords, config.keywords))
    .filter((job) => includesLocation(job.location, config, source))
    .filter((job) => /(intern|internship|analyst|fellow|apprentice|associate)/i.test(job.title));
}

export function parseRss(body: string, source: DiscoverySource, config: SearchConfig): Opportunity[] {
  const parser = new XMLParser({ ignoreAttributes: false });
  const payload = parser.parse(body) as any;
  const items = payload?.rss?.channel?.item;
  const list = Array.isArray(items) ? items : items ? [items] : [];
  return list
    .map((item: any) => makeOpportunity(source, item.title ?? '', item.link, source.defaultLocation, source.url))
    .filter((job): job is Opportunity => Boolean(job))
    .filter((job) => includesKeyword(job.title, source.keywords, config.keywords))
    .filter((job) => includesLocation(job.location, config, source));
}
