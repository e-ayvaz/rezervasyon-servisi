import { test } from 'node:test';
import assert from 'node:assert/strict';
import { postJson } from '../../src/shared/http/postJson.ts';

const connectionError = { error: { code: 'CONNECTION_ERROR', message: 'Service unreachable' } };
const rejected = { code: 'INPUT_INVALID', message: 'x', field: 'seat' };

const cases: [name: string, respond: () => Promise<Response>, expected: object][] = [
  ['başarılı yanıtın verisi döner', async () => Response.json({ success: true, data: { seat: '12A' }, error: null }), { data: { seat: '12A' } }],
  ['API hatası aynen döner', async () => Response.json({ success: false, data: null, error: rejected }, { status: 422 }), { error: rejected }],
  ['ağ hatası', async () => { throw new TypeError('fetch failed'); }, connectionError],
  ['JSON olmayan yanıt', async () => new Response('<html>', { status: 502 }), connectionError],
  ['ortak zarfta olmayan yanıt', async () => Response.json({}), connectionError],
];
for (const [name, respond, expected] of cases) {
  test(`istek: ${name}`, async (t) => {
    const fetchMock = t.mock.method(globalThis, 'fetch', respond);
    assert.deepEqual(await postJson('/v1/seat-change', { seat: '12A' }), expected);
    const [path, options] = fetchMock.mock.calls[0]!.arguments as unknown as [string, RequestInit];
    assert.deepEqual([path, options.method, options.body], ['/v1/seat-change', 'POST', '{"seat":"12A"}']);
    assert.ok(options.signal, 'süre sınırı var');
  });
}
