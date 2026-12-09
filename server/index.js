import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';

const dataDir = new URL('./data/', import.meta.url);
const dataFile = new URL('applications.json', dataDir);
const tempFile = new URL('applications.tmp', dataDir);
const statuses = ['Saved', 'Applied', 'Interviewing', 'Offer', 'Closed'];
mkdirSync(dataDir, { recursive: true });
let applications = [];
try {
  applications = JSON.parse(readFileSync(dataFile, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

function save(next) {
  writeFileSync(tempFile, JSON.stringify(next, null, 2));
  renameSync(tempFile, dataFile);
  applications = next;
}

function send(response, code, data) {
  response.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

async function readBody(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 4096) {
      const error = new Error('Request too large.');
      error.status = 413;
      throw error;
    }
  }
  const data = JSON.parse(body);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new SyntaxError();
  return data;
}

createServer(async (request, response) => {
  const path = request.url;
  const method = request.method;
  try {
    if (path === '/api/applications' && method === 'GET') return send(response, 200, applications);

    if (path === '/api/applications' && method === 'POST') {
      const input = await readBody(request);
      const company = typeof input.company === 'string' ? input.company.trim() : '';
      const role = typeof input.role === 'string' ? input.role.trim() : '';
      if (!company || !role || company.length > 100 || role.length > 100) {
        return send(response, 400, { error: 'Company and role must each contain 1–100 characters.' });
      }
      const application = { id: randomUUID(), company, role, status: 'Saved', createdAt: new Date().toISOString() };
      save([application, ...applications]);
      return send(response, 201, application);
    }

    const match = /^\/api\/applications\/([a-f0-9-]+)$/.exec(path);
    if (match && method === 'PATCH') {
      const { status } = await readBody(request);
      if (!statuses.includes(status)) return send(response, 400, { error: 'Invalid status.' });
      const current = applications.find((entry) => entry.id === match[1]);
      if (!current) return send(response, 404, { error: 'Application not found.' });
      const updated = { ...current, status };
      save(applications.map((entry) => entry.id === updated.id ? updated : entry));
      return send(response, 200, updated);
    }
    return send(response, 404, { error: 'Route not found.' });
  } catch (error) {
    if (error instanceof SyntaxError) return send(response, 400, { error: 'Expected a JSON object.' });
    if (error.status === 413) return send(response, 413, { error: error.message });
    console.error(error);
    return send(response, 500, { error: 'Could not save or load applications.' });
  }
}).listen(Number(process.env.PORT ?? 3001), '127.0.0.1', () => console.log('Tracker API ready'));
