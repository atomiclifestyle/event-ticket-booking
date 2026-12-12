import path from 'node:path';

export interface Config {
  port: number;
  databaseFile: string;
  jwtSecret: string;
}

/** Reads configuration from the environment with development-friendly defaults. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    port: Number(env.PORT ?? 4000),
    databaseFile: path.resolve(env.DATABASE_FILE ?? './data/events.db'),
    jwtSecret: env.JWT_SECRET ?? 'dev-only-secret-change-me',
  };
}
