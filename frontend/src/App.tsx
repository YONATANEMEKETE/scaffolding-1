import React from 'react';
import { User } from '@scaffolding-1/shared';

export default function App() {
  const mockUser: User = {
    id: 'usr_abc123',
    email: 'frontend-dev@company.com',
    role: 'user',
    createdAt: new Date().toISOString(),
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Frontend App</h1>
      <p>Shared user type loaded successfully:</p>
      <pre>{JSON.stringify(mockUser, null, 2)}</pre>
    </div>
  );
}
