import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import pg from 'pg';
import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { UserRepository } from './user.repository.js';

describe('UserRepository Integration', () => {
  let container: StartedPostgreSqlContainer;
  let pool: pg.Pool;
  let repo: UserRepository;

  beforeAll(async () => {
    // Spin up container - set a 30s timeout to allow image download if not cached
    container = await new PostgreSqlContainer('postgres:16-alpine').start();
    pool = new pg.Pool({ connectionString: container.getConnectionUri() });

    // Seed the database schema manually
    await pool.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        role VARCHAR(50) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    repo = new UserRepository(pool);
  }, 40000); // 40s timeout tolerance for container spin-up

  afterAll(async () => {
    await pool.end();
    await container.stop();
  });

  it('inserts and returns a user model successfully', async () => {
    const user = await repo.createUser('test@example.com', 'user');
    expect(user.id).toBeDefined();
    expect(user.email).toBe('test@example.com');
    expect(user.role).toBe('user');
  });
});
