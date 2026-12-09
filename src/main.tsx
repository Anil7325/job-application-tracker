import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const statuses = ['Saved', 'Applied', 'Interviewing', 'Offer', 'Closed'] as const;
type Status = typeof statuses[number];
type Application = { id: string; company: string; role: string; status: Status; createdAt: string };

async function request<T>(path = '', method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch('/api/applications' + path, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data;
}

function App() {
  const [entries, setEntries] = useState<Application[]>([]);
  const [filter, setFilter] = useState<Status | 'All'>('All');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    request<Application[]>()
      .then(setEntries)
      .catch(() => setError('Could not load applications. Check that the API is running, then refresh.'))
      .finally(() => setLoading(false));
  }, []);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const entry = await request<Application>('', 'POST', { company, role });
      setEntries((previous) => [entry, ...previous]);
      setCompany('');
      setRole('');
      setFilter('All');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not add application.');
    } finally {
      setBusy(false);
    }
  }

  async function update(id: string, status: Status) {
    setBusy(true);
    setError('');
    try {
      const entry = await request<Application>('/' + id, 'PATCH', { status });
      setEntries((previous) => previous.map((item) => item.id === id ? entry : item));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not update application.');
    } finally {
      setBusy(false);
    }
  }

  const visible = entries.filter((entry) => filter === 'All' || entry.status === filter);

  return (
    <main>
      <header>
        <h1>Job applications</h1>
        <p>Keep track of the roles you’re pursuing.</p>
      </header>
      <form onSubmit={add}>
        <label>Company<input required maxLength={100} value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Acme" /></label>
        <label>Role<input required maxLength={100} value={role} onChange={(e) => setRole(e.target.value)} placeholder="Full-Stack Engineer" /></label>
        <button disabled={loading || busy}>Add application</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      <section aria-labelledby="list-title">
        <div className="toolbar">
          <h2 id="list-title">Applications <span>{visible.length}</span></h2>
          <label>Status filter
            <select value={filter} onChange={(e) => setFilter(e.target.value as Status | 'All')}>
              <option>All</option>{statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
        </div>
        {loading ? <p role="status">Loading applications…</p> : visible.length === 0 ? <p className="empty">No applications to show.</p> : (
          <ul>
            {visible.map((entry) => (
              <li key={entry.id}>
                <div><strong>{entry.role}</strong><p>{entry.company}</p></div>
                <select aria-label={'Status for ' + entry.role + ' at ' + entry.company} disabled={busy} value={entry.status}
                  onChange={(e) => void update(entry.id, e.target.value as Status)}>
                  {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
