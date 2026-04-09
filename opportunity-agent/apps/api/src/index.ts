import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const OUTPUTS_DIR = resolve(process.env.OUTPUTS_DIR || './outputs');
const INPUTS_DIR = resolve(process.env.INPUTS_DIR || './inputs');

// Health
app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'opportunity-agent-api' });
});

// List runs
app.get('/api/runs', async (_req, res) => {
  try {
    const entries = await readdir(OUTPUTS_DIR, { withFileTypes: true });
    const dirs = entries.filter((e) => e.isDirectory()).map((e) => e.name).sort().reverse();
    const runs = [];
    for (const dir of dirs) {
      try {
        const raw = await readFile(join(OUTPUTS_DIR, dir, 'run-summary.json'), 'utf8');
        const summary = JSON.parse(raw);
        runs.push({ id: dir, timestamp: summary.timestamp, stats: summary.stats });
      } catch { runs.push({ id: dir, timestamp: null, stats: null }); }
    }
    res.json({ items: runs, total: runs.length });
  } catch { res.json({ items: [], total: 0 }); }
});

// Get run detail
app.get('/api/runs/:id', async (req, res) => {
  try {
    const raw = await readFile(join(OUTPUTS_DIR, req.params.id, 'run-summary.json'), 'utf8');
    res.json(JSON.parse(raw));
  } catch { res.status(404).json({ error: 'Run not found' }); }
});

// List leads for a run
app.get('/api/runs/:id/leads', async (req, res) => {
  try {
    const raw = await readFile(join(OUTPUTS_DIR, req.params.id, 'leads.json'), 'utf8');
    res.json({ items: JSON.parse(raw) });
  } catch { res.status(404).json({ error: 'Leads not found' }); }
});

// Get single lead
app.get('/api/runs/:id/leads/:leadId', async (req, res) => {
  try {
    const raw = await readFile(join(OUTPUTS_DIR, req.params.id, 'leads.json'), 'utf8');
    const leads = JSON.parse(raw);
    const lead = leads.find((l: any) => l.id === req.params.leadId);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    res.json(lead);
  } catch { res.status(404).json({ error: 'Run not found' }); }
});

// Review a lead (approve/reject/edit)
app.post('/api/runs/:id/leads/:leadId/review', async (req, res) => {
  try {
    const filePath = join(OUTPUTS_DIR, req.params.id, 'leads.json');
    const raw = await readFile(filePath, 'utf8');
    const leads = JSON.parse(raw);
    const idx = leads.findIndex((l: any) => l.id === req.params.leadId);
    if (idx === -1) return res.status(404).json({ error: 'Lead not found' });
    const { status, editedSubject, editedBody } = req.body;
    if (!['approved', 'rejected', 'edited'].includes(status)) {
      return res.status(400).json({ error: 'status must be approved, rejected, or edited' });
    }
    leads[idx].status = status;
    if (status === 'edited') {
      if (editedSubject) leads[idx].draft.subject = editedSubject;
      if (editedBody) leads[idx].draft.body = editedBody;
    }
    await writeFile(filePath, JSON.stringify(leads, null, 2));
    res.json(leads[idx]);
  } catch { res.status(500).json({ error: 'Failed to update lead' }); }
});

// Get opportunities for a run
app.get('/api/runs/:id/opportunities', async (req, res) => {
  try {
    const raw = await readFile(join(OUTPUTS_DIR, req.params.id, 'opportunities.json'), 'utf8');
    res.json({ items: JSON.parse(raw) });
  } catch { res.status(404).json({ error: 'Opportunities not found' }); }
});

// Get candidate profile for a run
app.get('/api/runs/:id/profile', async (req, res) => {
  try {
    const raw = await readFile(join(OUTPUTS_DIR, req.params.id, 'candidate-profile.json'), 'utf8');
    res.json(JSON.parse(raw));
  } catch { res.status(404).json({ error: 'Profile not found' }); }
});

// CSV export
app.get('/api/runs/:id/export/csv', async (req, res) => {
  try {
    const csv = await readFile(join(OUTPUTS_DIR, req.params.id, 'leads-export.csv'), 'utf8');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="leads-${req.params.id}.csv"`);
    res.send(csv);
  } catch { res.status(404).json({ error: 'CSV not found' }); }
});

// Upload resume (store as text)
app.post('/api/resume/upload', async (req, res) => {
  try {
    const { text, filename } = req.body;
    if (!text) return res.status(400).json({ error: 'text is required' });
    await mkdir(INPUTS_DIR, { recursive: true });
    const dest = join(INPUTS_DIR, filename || 'resume.txt');
    await writeFile(dest, text);
    res.json({ ok: true, path: dest });
  } catch { res.status(500).json({ error: 'Failed to save resume' }); }
});

// Upload search config
app.post('/api/config/upload', async (req, res) => {
  try {
    await mkdir(INPUTS_DIR, { recursive: true });
    const dest = join(INPUTS_DIR, 'search.json');
    await writeFile(dest, JSON.stringify(req.body, null, 2));
    res.json({ ok: true, path: dest });
  } catch { res.status(500).json({ error: 'Failed to save config' }); }
});

// Get summary text
app.get('/api/runs/:id/summary', async (req, res) => {
  try {
    const txt = await readFile(join(OUTPUTS_DIR, req.params.id, 'summary.txt'), 'utf8');
    res.type('text/plain').send(txt);
  } catch { res.status(404).json({ error: 'Summary not found' }); }
});

const port = Number(process.env.API_PORT || 3001);
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
