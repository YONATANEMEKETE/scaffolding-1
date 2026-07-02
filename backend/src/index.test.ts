import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import pg from 'pg';
import { app, pool } from './index.js';

describe('API Endpoint Contract Tests', () => {
  let container: StartedPostgreSqlContainer;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:16-alpine').start();

    // Override pool connection and env variables for the in-memory server
    process.env.DATABASE_URL = container.getConnectionUri();
    pool.options.connectionString = container.getConnectionUri();

    await pool.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        role VARCHAR(50) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }, 40000);

  afterAll(async () => {
    await pool.end();
    await container.stop();
  });

  it('GET /health returns 200 and healthy DB connection', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  it('POST /api/users returns 201 and user payload', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ email: 'api-test@test.com', role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.email).toBe('api-test@test.com');
    expect(res.body.role).toBe('admin');
  });
});
