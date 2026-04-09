import Nav from '../../../components/Nav';
import { fetchRun, fetchLeads } from '../../../lib/api';

export const dynamic = 'force-dynamic';

function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 6 ? 'score score-high' : score >= 3 ? 'score score-mid' : 'score score-low';
  return <span className={cls}>{score}</span>;
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge-${status}`}>{status}</span>;
}

export default async function RunPage({ params }: { params: { id: string } }) {
  let run: any = null;
  let leads: any = { items: [] };
  try { run = await fetchRun(params.id); } catch {}
  try { leads = await fetchLeads(params.id); } catch {}

  if (!run) return (<><Nav /><div className="container"><h1>Run not found</h1></div></>);

  const stats = run.stats || {};
  const items = leads.items || [];
  const approved = items.filter((l: any) => l.status === 'approved').length;
  const rejected = items.filter((l: any) => l.status === 'rejected').length;
  const pending = items.filter((l: any) => l.status === 'pending').length;

  return (
    <>
      <Nav />
      <div className="container">
        <div className="flex-between mb-2">
          <h1>Run: {params.id}</h1>
          <a href={`/api-proxy/runs/${params.id}/export/csv`} className="btn btn-outline">Export CSV</a>
        </div>

        <div className="stats">
          <div className="stat-card"><div className="stat-value">{stats.rawOpportunities ?? '?'}</div><div className="stat-label">Raw Opps</div></div>
          <div className="stat-card"><div className="stat-value">{stats.rankedOpportunities ?? '?'}</div><div className="stat-label">Ranked</div></div>
          <div className="stat-card"><div className="stat-value">{items.length}</div><div className="stat-label">Leads</div></div>
          <div className="stat-card"><div className="stat-value">{approved}</div><div className="stat-label">Approved</div></div>
          <div className="stat-card"><div className="stat-value">{pending}</div><div className="stat-label">Pending</div></div>
          <div className="stat-card"><div className="stat-value">{rejected}</div><div className="stat-label">Rejected</div></div>
        </div>

        <h2>Leads</h2>
        {items.length === 0 && <p>No leads in this run.</p>}
        {items.map((lead: any) => (
          <div key={lead.id} className="card">
            <div className="flex-between">
              <div>
                <ScoreBadge score={lead.opportunity?.fitScore ?? 0} />
                {' '}
                <strong>{lead.opportunity?.organizationName}</strong> — {lead.opportunity?.title}
                {lead.opportunity?.location && <span style={{ color: '#6b7280', fontSize: '0.85rem' }}> ({lead.opportunity.location})</span>}
              </div>
              <StatusBadge status={lead.status} />
            </div>
            <div className="mt-2" style={{ fontSize: '0.85rem' }}>
              <div><strong>Subject:</strong> {lead.draft?.subject}</div>
              <pre style={{ marginTop: 8 }}>{lead.draft?.body}</pre>
              {lead.draft?.validationWarnings?.length > 0 && (
                <div style={{ color: '#dc2626', marginTop: 4 }}>⚠ {lead.draft.validationWarnings.join(', ')}</div>
              )}
              {lead.opportunity?.fitReasons?.length > 0 && (
                <div style={{ color: '#6b7280', marginTop: 4 }}>Fit: {lead.opportunity.fitReasons.join(' · ')}</div>
              )}
            </div>
            {lead.opportunity?.applicationUrl && (
              <div className="mt-2"><a href={lead.opportunity.applicationUrl} target="_blank" rel="noopener noreferrer">Apply →</a></div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
