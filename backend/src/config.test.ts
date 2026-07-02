import { describe, it, expect, vi } from 'vitest';

describe('Environment Config', () => {
  it('should pass if all required env vars are present', async () => {
    // Reset modules to reload config file with mock env
    vi.resetModules();
    process.env.DATABASE_URL = 'postgresql://localhost:5432/test';
    process.env.PORT = '4000';

    const { env } = await import('./config.js');
    expect(env.PORT).toBe(4000);
    expect(env.DATABASE_URL).toBe('postgresql://localhost:5432/test');
  });

  it('should crash on startup if required variables are missing', async () => {
    vi.resetModules();
    delete process.env.DATABASE_URL;

    const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {
      throw new Error('process.exit called');
    });

    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(import('./config.js')).rejects.toThrow('process.exit called');
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(consoleErrorSpy).toHaveBeenCalled();

    exitSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });
});
