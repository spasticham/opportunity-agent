# Opportunity Agent

A production-quality, configurable internship/opportunity discovery, research, fit-matching, and cold outreach drafting system.

## What it does

1. Accepts a search config with broad categories, keywords, locations, and your profile
2. Expands categories into real job board sources automatically
3. Discovers opportunities from Greenhouse, Lever, Workable, Ashby, and generic career pages
4. Parses your resume and infers domain keywords
5. Ranks and filters opportunities by fit score (title match, location, resume alignment)
6. Generates personalized email drafts grounded in your resume and the opportunity
7. Validates drafts for hallucination risk and forbidden patterns
8. Exports leads as JSON, CSV, and human-readable summary
9. Provides a web UI for reviewing leads and managing settings
10. Provides an API for programmatic access

## Quick Start

```bash
cd opportunity-agent
pnpm install --prod=false
cp .env.example .env

# Run the full pipeline
pnpm exec tsx scripts/orchestrator.ts \
  --config ./inputs/search.example.json \
  --resume ./inputs/resume.example.txt \
  --email-style ./inputs/email-style.example.txt \
  --output-dir ./outputs/latest-run

# Start the API (reads from outputs/)
pnpm --filter @opportunity-agent/api dev

# Start the web UI
pnpm --filter @opportunity-agent/web dev
```

## Broad Categories

Instead of manually listing every company URL, just pick categories:

- `software` — Vercel, Stripe, Cloudflare
- `product` — Notion, Figma
- `analyst` — Point72, Bridgewater
- `venture_capital` — General Catalyst, Bessemer
- `private_equity` — Blackstone
- `search_fund` — Searchfunder
- `consulting` — McKinsey, BCG, Bain

You can also add custom sources alongside categories.

## Personalization

The search config accepts:
- `userProfile`: your name, school, major, graduation year, roles wanted/excluded, search style
- `outreachStyleProfile`: sample email text, tone descriptors, banned phrases
- Resume file via `--resume`
- Email style file via `--email-style`

## Pipeline Stages

1. Config validation
2. Source expansion from broad categories
3. Resume parsing and keyword inference
4. Outreach style loading
5. Opportunity discovery (parallel fetching)
6. Ranking and filtering (fit scoring)
7. Draft generation (personalized per lead)
8. Draft validation (hallucination risk, forbidden patterns)
9. Output writing (JSON, CSV, summary)

## Outputs

- `run-summary.json` — full pipeline metadata and stats
- `opportunities.json` — ranked opportunities
- `leads.json` — leads with drafts and validation
- `leads-export.csv` — spreadsheet-ready export
- `summary.txt` — human-readable summary
- `candidate-profile.json` — parsed resume profile
- `expanded-sources.json` — resolved source list

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/api/runs` | List runs |
| GET | `/api/runs/:id` | Run detail |
| GET | `/api/runs/:id/leads` | Leads for a run |
| GET | `/api/runs/:id/leads/:leadId` | Single lead |
| POST | `/api/runs/:id/leads/:leadId/review` | Approve/reject/edit a lead |
| GET | `/api/runs/:id/opportunities` | Opportunities for a run |
| GET | `/api/runs/:id/profile` | Candidate profile |
| GET | `/api/runs/:id/export/csv` | CSV download |
| GET | `/api/runs/:id/summary` | Plain text summary |
| POST | `/api/resume/upload` | Upload resume text |
| POST | `/api/config/upload` | Upload search config |

## Web UI

- Dashboard with run history
- Run detail with lead cards, fit scores, draft previews
- Settings page for profile, search preferences, resume, and email style

## Safety

- Emails are never auto-sent
- LinkedIn automation is permanently disabled
- All facts are grounded in resume and public sources
- Drafts are validated for hallucination risk
- Human review is required before any draft is used
