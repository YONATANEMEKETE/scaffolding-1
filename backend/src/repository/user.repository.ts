import pg from 'pg';
import { User } from '@scaffolding-1/shared';

export class UserRepository {
  constructor(private pool: pg.Pool) {}

  async createUser(email: string, role: 'admin' | 'user'): Promise<User> {
    const res = await this.pool.query(
      'INSERT INTO users (email, role) VALUES ($1, $2) RETURNING id, email, role, created_at',
      [email, role]
    );
    const row = res.rows[0];
    return {
      id: String(row.id),
      email: row.email,
      role: row.role,
      createdAt: row.created_at.toISOString(),
    };
  }
}
