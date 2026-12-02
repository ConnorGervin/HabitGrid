// POST /api/reset  (Authorization: Bearer <SYNC_TOKEN>)
// Empties the stored habit document. This is a plain overwrite, not a merge, so deleted
// habits can't be pulled back in by another device's copy.
import { requireBearer } from '../server/auth.js';
import { updateJson } from '../server/github.js';
import { emptyDoc } from '../shared/doc.js';

export default async function handler(req, res) {
  if (!requireBearer(req, res, 'SYNC_TOKEN')) return;
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method not allowed' });
  }
  try {
    await updateJson('habits.json', emptyDoc(), () => emptyDoc(), 'Clear all habit data');
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('reset failed:', err.message);
    return res.status(500).json({ error: 'Could not clear the server copy. Nothing was deleted on this device.' });
  }
}
