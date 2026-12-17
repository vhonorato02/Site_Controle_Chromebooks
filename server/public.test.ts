// @vitest-environment node
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApiHandler, publicGuard } from './http';

const HOST = 'chromebooks.example';
let server: Server | undefined;

afterEach(async () => {
  await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
  server = undefined;
});

async function start() {
  const connect = vi.fn(async () => null);
  const handler = createApiHandler(publicGuard(), connect);
  server = createServer((req, res) => void handler(req, res, () => res.writeHead(404).end()));
  await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
  return { port: (server!.address() as AddressInfo).port, connect };
}

function post(port: number, path: string, body: unknown, headers: Record<string, string> = {}) {
  return fetch(`http://127.0.0.1:${port}${path}`, {
    method: 'POST',
    headers: {
      'X-Forwarded-Host': HOST,
      Origin: `https://${HOST}`,
      'Content-Type': 'application/json',
      'X-ChromeControl': 'workspace',
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

describe('API publicada', () => {
  it('atende a mesma origem sem login nem código', async () => {
    const { port, connect } = await start();
    const response = await post(port, '/api/workspace', { action: 'load' });
    expect(response.status).toBe(503); // passou do portão; o banco do teste não existe
    expect(connect).toHaveBeenCalledOnce();
  });

  it('recusa outra origem', async () => {
    const { port, connect } = await start();
    const response = await post(port, '/api/workspace', { action: 'load' }, { Origin: 'https://evil.example' });
    expect(response.status).toBe(403);
    expect(connect).not.toHaveBeenCalled();
  });

  it('não expõe mais a rota de liberação', async () => {
    const { port } = await start();
    expect((await post(port, '/api/balcao', { code: 'x' })).status).toBe(404);
  });
});
