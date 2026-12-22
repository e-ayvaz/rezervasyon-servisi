export type Config = { host: string; port: number; apiToken: string; rateLimitPerMinute: number };

const MIN_TOKEN_LENGTH = 32;

function readInteger(env: NodeJS.ProcessEnv, name: string, fallback: number, max: number): number {
  const value = Number(env[name] ?? fallback);
  if (!Number.isInteger(value) || value < 1 || value > max) throw new Error(`Geçersiz ${name}: "${env[name]}"`);
  return value;
}

/** Ortam ayarları; process.env yalnız burada okunur. Anahtar yoksa servis korumasız açılmak yerine hiç başlamaz. */
export function readConfig(env: NodeJS.ProcessEnv): Config {
  const apiToken = env.API_TOKEN ?? '';
  // Değer hata mesajına yazılmaz; loglara sızmasın.
  if (apiToken.length < MIN_TOKEN_LENGTH) throw new Error(`API_TOKEN en az ${MIN_TOKEN_LENGTH} karakter olmalı`);
  return {
    // Boş HOST da varsayılana döner; yoksa Node bütün ağ arayüzlerini dinler.
    host: env.HOST || '127.0.0.1',
    port: readInteger(env, 'PORT', 5030, 65535),
    apiToken,
    rateLimitPerMinute: readInteger(env, 'RATE_LIMIT_PER_MINUTE', 60, 1_000_000),
  };
}
