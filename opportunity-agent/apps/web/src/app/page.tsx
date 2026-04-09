import Nav from '../components/Nav';
import { fetchRuns } from '../lib/api';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let runs = { items: [] as any[], total: 0 };
  try { runs = await fetchRuns(); } catch {}

  return (
    <>
      <Nav />
      <div className="container">
        <h1>Dashboard</h1>
        <p className="subtitle">Your internship discovery runs at a glance.</p>

        <div className="stats">
          <div className="stat-card">
            <div className="stat-value">{runs.total}</div>
            <div className="stat-label">Total Runs</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{runs.items.reduce((s: number, r: any) => s + (r.stats?.leadsGenerated ?? 0), 0)}</div>
            <div className="stat-label">Total Leads</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{runs.items.reduce((s: number, r: any) => s + (r.stats?.rankedOpportunities ?? 0), 0)}</div>
            <div className="stat-label">Opportunities</div>
          </div>
        </div>

        <h2>Recent Runs</h2>
        {runs.items.length === 0 && (
          <div className="empty-state">
            <p>No runs yet.</p>
            <p style={{ fontSize: '0.85rem' }}>Run the orchestrator CLI to create your first search.</p>
          </div>
        )}
        {runs.items.map((run: any) => (
          <div key={run.id} className="card">
            <div className="flex-between">
              <div>
                <span className="org-name">{run.id}</span>
                {run.timestamp && (
                  <span className="location-text" style={{ marginLeft: 12 }}>
                    {new Date(run.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </div>
              <a href={`/runs/${run.id}`} className="btn btn-primary">View Leads</a>
            </div>
            {run.stats && (
              <div className="flex mt-2" style={{ gap: 16 }}>
                <span className="location-text">Sources: {run.stats.rawOpportunities ?? '—'}</span>
                <span className="location-text">Ranked: {run.stats.rankedOpportunities ?? '—'}</span>
                <span className="location-text">Leads: {run.stats.leadsGenerated ?? '—'}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
