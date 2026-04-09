import Nav from '../../../components/Nav';
import { fetchRun, fetchLeads } from '../../../lib/api';

export const dynamic = 'force-dynamic';

function ScoreBadge({ score }: { score: number }) {
  const cls = score >= 6 ? 'score score-high' : score >= 3 ? 'score score-mid' : 'score score-low';
  return <span className={cls} style={{ marginRight: 8 }}>{score}</span>;
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge-${status}`}>{status}</span>;
}

export default async function RunPage({ params }: { params: { id: string } }) {
  let run: any = null;
  let leads: any = { items: [] };
  try { run = await fetchRun(params.id); } catch {}
  try { leads = await fetchLeads(params.id); } catch {}

  if (!run) return (<><Nav /><div className="container"><div className="empty-state"><h1>Run not found</h1></div></div></>);

  const stats = run.stats || {};
  const items = leads.items || [];
  const approved = items.filter((l: any) => l.status === 'approved').length;
  const rejected = items.filter((l: any) => l.status === 'rejected').length;
  const pending = items.filter((l: any) => l.status === 'pending').length;

  return (
    <>
      <Nav />
      <div className="container">
        <div className="flex-between mb-4">
          <div>
            <h1>{params.id}</h1>
            <p className="subtitle" style={{ marginBottom: 0 }}>
              {run.timestamp ? new Date(run.timestamp).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
            </p>
          </div>
          <a href={`/api-proxy/runs/${params.id}/export/csv`} className="btn btn-outline">↓ Export CSV</a>
        </div>

        <div className="stats">
          <div className="stat-card"><div className="stat-value">{stats.rawOpportunities ?? '—'}</div><div className="stat-label">Raw</div></div>
          <div className="stat-card"><div className="stat-value">{stats.rankedOpportunities ?? '—'}</div><div className="stat-label">Ranked</div></div>
          <div className="stat-card"><div className="stat-value">{items.length}</div><div className="stat-label">Leads</div></div>
          <div className="stat-card"><div className="stat-value">{approved}</div><div className="stat-label">Approved</div></div>
          <div className="stat-card"><div className="stat-value">{pending}</div><div className="stat-label">Pending</div></div>
          <div className="stat-card"><div className="stat-value">{rejected}</div><div className="stat-label">Rejected</div></div>
        </div>

        <h2>Leads</h2>
        {items.length === 0 && <div className="empty-state"><p>No leads in this run.</p></div>}
        {items.map((lead: any) => (
          <div key={lead.id} className="card">
            <div className="flex-between">
              <div style={{ flex: 1 }}>
                <div className="flex" style={{ alignItems: 'baseline' }}>
                  <ScoreBadge score={lead.opportunity?.fitScore ?? 0} />
                  <span className="org-name">{lead.opportunity?.organizationName}</span>
                  <span className="role-title" style={{ marginLeft: 6 }}>— {lead.opportunity?.title}</span>
                </div>
                {lead.opportunity?.location && (
                  <div className="location-text" style={{ marginTop: 2, marginLeft: 28 }}>{lead.opportunity.location}</div>
                )}
              </div>
              <StatusBadge status={lead.status} />
            </div>

            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                {lead.draft?.subject}
              </div>
              <pre>{lead.draft?.body}</pre>
            </div>

            {lead.draft?.validationWarnings?.length > 0 && (
              <div className="draft-warning">⚠ {lead.draft.validationWarnings.join(', ')}</div>
            )}

            {lead.opportunity?.fitReasons?.length > 0 && (
              <div className="fit-reasons">{lead.opportunity.fitReasons.join(' · ')}</div>
            )}

            {lead.opportunity?.applicationUrl && (
              <div style={{ marginTop: 10 }}>
                <a href={lead.opportunity.applicationUrl} target="_blank" rel="noopener noreferrer" className="apply-link">
                  Apply →
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
