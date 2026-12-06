import { buildApp } from './app';
import { env } from './config/env';

const app = buildApp();

async function start(): Promise<void> {
  try {
    await app.listen({ port: env.port, host: '0.0.0.0' });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

start();
