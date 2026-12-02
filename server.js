import express from 'express';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Vercel's file system is read-only except for the temp dir (which doesn't persist)
const ON_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = ON_VERCEL ? path.join(os.tmpdir(), 'latent-data') : path.join(__dirname, 'data');
const INTEREST_FILE = path.join(DATA_DIR, 'interest.json');
const PORT = process.env.PORT || 3000;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '50kb' }));
// Old join page now lives at /propose/
app.get(['/jobs', '/jobs/'], (req, res) => res.redirect(301, '/propose/'));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Event proposal form on /propose/
app.post('/api/interest', async (req, res) => {
  const name = clean(req.body?.name, 200);
  const email = clean(req.body?.email, 200);
  const org = clean(req.body?.org, 200);
  const role = clean(req.body?.role, 100);
  const message = clean(req.body?.message, 5000);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, a valid email and a message.' });
  }

  await mkdir(DATA_DIR, { recursive: true });
  let entries = [];
  try {
    entries = JSON.parse(await readFile(INTEREST_FILE, 'utf8'));
  } catch {
    /* first submission */
  }
  const entry = { name, email, org, role, message, at: new Date().toISOString() };
  entries.push(entry);
  // on Vercel, also log it so submissions show up in the project's runtime logs
  if (ON_VERCEL) console.log('[proposal]', JSON.stringify(entry));
  await writeFile(INTEREST_FILE, JSON.stringify(entries, null, 2));

  res.json({ ok: true });
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

// Vercel runs the exported app as a function; locally, start a server
if (!ON_VERCEL) {
  app.listen(PORT, () => {
    console.log(`Latent running at http://localhost:${PORT}`);
  });
}

export default app;
