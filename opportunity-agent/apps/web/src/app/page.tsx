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
        <h1>Opportunity Agent</h1>
        <p className="mb-2">Internship discovery, research, fit-matching, and outreach drafting.</p>

        <div className="stats">
          <div className="stat-card">
            <div className="stat-value">{runs.total}</div>
            <div className="stat-label">Total Runs</div>
          </div>
        </div>

        <h2>Recent Runs</h2>
        {runs.items.length === 0 && <p>No runs yet. Run the orchestrator CLI to create one.</p>}
        {runs.items.map((run: any) => (
          <div key={run.id} className="card">
            <div className="flex-between">
              <div>
                <strong>{run.id}</strong>
                {run.timestamp && <span style={{ marginLeft: 8, color: '#6b7280', fontSize: '0.85rem' }}>{new Date(run.timestamp).toLocaleString()}</span>}
              </div>
              <a href={`/runs/${run.id}`} className="btn btn-primary">View Leads</a>
            </div>
            {run.stats && (
              <div className="flex mt-2" style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                <span>Sources: {run.stats.rawOpportunities ?? '?'}</span>
                <span>Ranked: {run.stats.rankedOpportunities ?? '?'}</span>
                <span>Leads: {run.stats.leadsGenerated ?? '?'}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
