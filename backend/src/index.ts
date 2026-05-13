import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import db from './db.js';
import crypto from 'crypto';

const app = express();
app.use(cors());
app.use(express.json());

const usageTracker = (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers['x-api-key'] as string;
  if (!apiKey) return res.status(401).json({ error: 'API key required' });

  const [prefix, secret] = apiKey.split('.');
  if (!prefix || !secret) return res.status(401).json({ error: 'Invalid key format' });
  
  const hashedSecret = crypto.createHash('sha256').update(secret).digest('hex');
  const keyRecord = db.prepare('SELECT id FROM api_keys WHERE key_prefix = ? AND hashed_key = ? AND status = "active"')
    .get(prefix, hashedSecret) as { id: number } | undefined;

  if (!keyRecord) return res.status(403).json({ error: 'Invalid or inactive API key' });

  res.on('finish', () => {
    db.prepare('INSERT INTO usage_logs (api_key_id, endpoint, status_code) VALUES (?, ?, ?)')
      .run(keyRecord.id, req.path, res.statusCode);
  });
  next();
};

app.get('/api/resource', usageTracker, (req, res) => {
  res.json({ data: "Consumption recorded.", timestamp: new Date() });
});

app.post('/admin/setup-user', (req, res) => {
  const { email } = req.body;
  try {
    const user = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)')
      .run(email, 'mock_hash');
    
    const prefix = crypto.randomBytes(4).toString('hex');
    const secret = crypto.randomBytes(16).toString('hex');
    const hashedSecret = crypto.createHash('sha256').update(secret).digest('hex');

    db.prepare('INSERT INTO api_keys (user_id, key_prefix, hashed_key) VALUES (?, ?, ?)')
      .run(user.lastInsertRowid, prefix, hashedSecret);

    res.json({ userId: user.lastInsertRowid, apiKey: `${prefix}.${secret}` });
  } catch (e) {
    res.status(400).json({ error: 'User already exists' });
  }
});

app.get('/dashboard/stats/:userId', (req, res) => {
  const { userId } = req.params;
  const stats = db.prepare(`
    SELECT COUNT(*) as total_requests, COUNT(*) * 0.01 as cost
    FROM usage_logs JOIN api_keys ON usage_logs.api_key_id = api_keys.id
    WHERE api_keys.user_id = ?
  `).get(userId);

  const history = db.prepare(`
    SELECT date(timestamp) as day, COUNT(*) as count
    FROM usage_logs JOIN api_keys ON usage_logs.api_key_id = api_keys.id
    WHERE api_keys.user_id = ?
    GROUP BY day
    ORDER BY day DESC
    LIMIT 7
  `).all(userId);

  res.json({ ...stats, history });
});

app.listen(3001, '0.0.0.0', () => console.log('Server at http://0.0.0.0:3001'));
