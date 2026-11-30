// POST /api/push/test  (Authorization: Bearer <SYNC_TOKEN>)
// Sends one test notification to every device that has turned on reminders.
import * as webpush from 'web-push';
import { requireBearer } from '../../server/auth.js';
import { readJson, updateJson } from '../../server/github.js';
import { configureWebPush } from '../../server/reminders.js';

export default async function handler(req, res) {
  if (!requireBearer(req, res, 'SYNC_TOKEN')) return;
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method not allowed' });
  }
  try {
    configureWebPush();
    const { data: state } = await readJson('push.json', { subscriptions: [], sent: {} });
    const subscriptions = state.subscriptions || [];
    const dropped = new Set();
    let sent = 0;
    const report = [];
    for (const sub of subscriptions) {
      const info = { timeZone: sub.timeZone, addedAt: sub.createdAt, endpointHost: new URL(sub.endpoint).host };
      try {
        await webpush.sendNotification(
          sub,
          JSON.stringify({ title: 'HabitGrid', body: 'Test notification: reminders are working.', tag: 'habitgrid-test', url: '/' }),
          { TTL: 300 },
        );
        sent++;
        report.push({ ...info, result: 'accepted by push service' });
      } catch (err) {
        if (err.statusCode === 404 || err.statusCode === 410) dropped.add(sub.endpoint);
        else console.error('test push failed:', err.message);
        report.push({ ...info, result: err.statusCode ? `rejected (HTTP ${err.statusCode})` : `not sent: ${err.message}` });
      }
    }
    if (dropped.size) {
      await updateJson('push.json', { subscriptions: [], sent: {} }, (cur) => ({
        ...cur,
        subscriptions: (cur.subscriptions || []).filter((s) => !dropped.has(s.endpoint)),
        sent: cur.sent || {},
      }), 'Remove expired reminder devices');
    }
    return res.status(200).json({ devices: subscriptions.length, sent, removedDevices: dropped.size, report });
  } catch (err) {
    console.error('test route failed:', err.message);
    return res.status(500).json({ error: 'Could not send the test. Please try again.' });
  }
}
