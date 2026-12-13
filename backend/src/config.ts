import path from 'node:path';

export interface Config {
  port: number;
  databaseFile: string;
  jwtSecret: string;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    port: Number(env.PORT ?? 4000),
    databaseFile: path.resolve(env.DATABASE_FILE ?? './data/events.db'),
    jwtSecret: env.JWT_SECRET ?? 'dev-only-secret-change-me',
  };
}
