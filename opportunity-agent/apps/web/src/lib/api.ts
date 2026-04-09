const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function fetchRuns() {
  const res = await fetch(`${API}/api/runs`, { cache: 'no-store' });
  return res.json();
}

export async function fetchRun(id: string) {
  const res = await fetch(`${API}/api/runs/${id}`, { cache: 'no-store' });
  return res.json();
}

export async function fetchLeads(runId: string) {
  const res = await fetch(`${API}/api/runs/${runId}/leads`, { cache: 'no-store' });
  return res.json();
}

export async function fetchLead(runId: string, leadId: string) {
  const res = await fetch(`${API}/api/runs/${runId}/leads/${leadId}`, { cache: 'no-store' });
  return res.json();
}

export async function reviewLead(runId: string, leadId: string, body: { status: string; editedSubject?: string; editedBody?: string }) {
  const res = await fetch(`${API}/api/runs/${runId}/leads/${leadId}/review`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return res.json();
}

export async function fetchProfile(runId: string) {
  const res = await fetch(`${API}/api/runs/${runId}/profile`, { cache: 'no-store' });
  return res.json();
}

export async function exportCsv(runId: string) {
  const res = await fetch(`${API}/api/runs/${runId}/export/csv`);
  return res.text();
}

export async function uploadResume(text: string, filename?: string) {
  const res = await fetch(`${API}/api/resume/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, filename })
  });
  return res.json();
}

export async function uploadConfig(config: any) {
  const res = await fetch(`${API}/api/config/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config)
  });
  return res.json();
}
