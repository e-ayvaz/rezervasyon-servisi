import { chooseLocalToken, saveLocalToken } from '../platform/localToken.ts';

/** `npm run api` ve `npm run dev` buradan başlar. Canlıda `main.ts` çalışır ve anahtar ortamdan verilmek zorundadır. */
const token = chooseLocalToken(process.env);
process.env.API_TOKEN = token;
await import('./main.ts');
// Servis gerçekten açıldıktan sonra yazılır; port doluysa çalışan servisin anahtarı ezilmez.
saveLocalToken(token);
