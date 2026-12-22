import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apiClient } from '../../src/shared/http/apiClient.ts';

const PATH = '/v1/seats/7';
const seat = { seat: '12A' };
const connectionError = { error: { code: 'CONNECTION_ERROR', message: 'Service unreachable' } };
const rejected = { code: 'INPUT_INVALID', message: 'x', field: 'seat' };

const methods: [method: string, send: () => Promise<unknown>, body: string | undefined][] = [
  ['GET', () => apiClient.get(PATH), undefined],
  ['POST', () => apiClient.post(PATH, seat), '{"seat":"12A"}'],
  ['PUT', () => apiClient.put(PATH, seat), '{"seat":"12A"}'],
  ['PATCH', () => apiClient.patch(PATH, seat), '{"seat":"12A"}'],
  ['DELETE', () => apiClient.delete(PATH), undefined],
];
for (const [method, send, body] of methods) {
  test(`istek: ${method} doğru metot ve gövdeyle gider`, async (t) => {
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({ success: true, data: seat, error: null }));
    assert.deepEqual(await send(), { data: seat });
    const [path, options] = fetchMock.mock.calls[0]!.arguments as unknown as [string, RequestInit];
    assert.deepEqual([path, options.method, options.body], [PATH, method, body]);
    // Gövdesiz istekte JSON başlığı gönderilirse Fastify boş gövdeyi 400 ile reddeder.
    assert.equal(new Headers(options.headers).get('content-type'), body ? 'application/json' : null);
    assert.ok(options.signal, 'süre sınırı var');
  });
}

const responses: [name: string, respond: () => Promise<Response>, expected: object][] = [
  ['verisiz başarılı yanıt hata sayılmaz', async () => Response.json({ success: true, data: null, error: null }), { data: null }],
  ['API hatası aynen döner', async () => Response.json({ success: false, data: null, error: rejected }, { status: 422 }), { error: rejected }],
  ['ağ hatası', async () => { throw new TypeError('fetch failed'); }, connectionError],
  ['JSON olmayan yanıt', async () => new Response('<html>', { status: 502 }), connectionError],
  ['ortak zarfta olmayan yanıt', async () => Response.json({}), connectionError],
];
for (const [name, respond, expected] of responses) {
  test(`yanıt: ${name}`, async (t) => {
    t.mock.method(globalThis, 'fetch', respond);
    assert.deepEqual(await apiClient.get(PATH), expected);
  });
}
