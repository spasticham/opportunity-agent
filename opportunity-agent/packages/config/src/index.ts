import { readFile } from 'node:fs/promises';
import { SearchConfigSchema, type SearchConfig } from '../../types/src/index.ts';

export async function loadSearchConfig(path: string): Promise<SearchConfig> {
  const raw = await readFile(path, 'utf8');
  const parsed = JSON.parse(raw);
  return SearchConfigSchema.parse(parsed);
}
