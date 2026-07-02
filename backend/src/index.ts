import express, { Express } from 'express';
import pg from 'pg';
import { env } from './config.js';
import { UserRepository } from './repository/user.repository.js';

export const app: Express = express();
app.use(express.json());

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
});

const userRepo = new UserRepository(pool);

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

app.post('/api/users', async (req, res) => {
  const { email, role } = req.body;
  if (!email || !role) {
    return res.status(400).json({ error: 'Missing parameters' });
  }
  try {
    const user = await userRepo.createUser(email, role);
    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

if (env.NODE_ENV !== 'test') {
  app.listen(env.PORT, () => {
    console.log(`Server listening on port ${env.PORT}`);
  });
}
