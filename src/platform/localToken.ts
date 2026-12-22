import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

/**
 * Yalnız yerel geliştirme: API ile ekran ayrı terminallerde başlasa da aynı anahtarı kullanır.
 * Dosya git'e girmez. Adı `.env.` ile başlar; Vite bu dosyaları tarayıcıya vermez.
 */
export const LOCAL_TOKEN_FILE = '.env.api-token';

export function readLocalToken(file = LOCAL_TOKEN_FILE): string {
  try {
    return readFileSync(file, 'utf8').trim();
  } catch {
    return '';
  }
}

/** Elle verilen anahtar önceliklidir; yoksa kayıtlı olan, o da yoksa yeni bir anahtar kullanılır. */
export const chooseLocalToken = (env: NodeJS.ProcessEnv, file = LOCAL_TOKEN_FILE): string => env.API_TOKEN || readLocalToken(file) || randomUUID();

export const saveLocalToken = (token: string, file = LOCAL_TOKEN_FILE): void => writeFileSync(file, `${token}\n`, { mode: 0o600 });
