import type { IncomingMessage, ServerResponse } from 'node:http';
import { createKioskDatabase } from './database';
import { createApiHandler, publicGuard } from './http';

// Função da Vercel (Build Output API): reaproveita o mesmo handler do balcão local, trocando
// a checagem de 127.0.0.1 pela checagem de mesma origem. Sem login nem código de liberação.
const handler = createApiHandler(publicGuard(), createKioskDatabase(process.env));

export default function workspace(req: IncomingMessage, res: ServerResponse) {
  return handler(req, res, () => {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ ok: false, error: 'Não encontrado.' }));
  });
}
