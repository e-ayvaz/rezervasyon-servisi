import { readConfig } from '../platform/config.ts';
import { buildApp } from './buildApp.ts';

const { host, port, ...security } = readConfig(process.env);
const app = buildApp({ ...security, log: true });

const SHUTDOWN_LIMIT_MS = 10_000;

// Kapanırken yeni istek alınmaz, başlamış istekler yanıtlanır. Yarım kalan istek kapanmayı süresiz bekletemez.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    setTimeout(() => process.exit(1), SHUTDOWN_LIMIT_MS).unref();
    void app.close();
  });
}

await app.listen({ host, port });
