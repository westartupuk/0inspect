import type { IncomingMessage } from 'node:http';
import { handleSourceRequest } from './handler.js';

// Minimal shape we need from the Next Pages Router req/res. We avoid a hard dep
// on `next` types so this compiles standalone.
interface NextApiLikeRequest extends IncomingMessage {
  method?: string;
  body?: unknown;
}

interface NextApiLikeResponse {
  status: (code: number) => NextApiLikeResponse;
  json: (body: unknown) => void;
  end: (chunk?: unknown) => void;
}

export default async function handler(
  req: NextApiLikeRequest,
  res: NextApiLikeResponse,
): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    res.status(404).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  let body: unknown = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ error: 'Invalid JSON body' });
      return;
    }
  }
  if (body === undefined || body === null) {
    body = await readRawBody(req);
  }

  const result = await handleSourceRequest(body);
  if (result.status === 404) {
    res.status(404).end();
    return;
  }
  res.status(result.status).json(result.body ?? {});
}

async function readRawBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', (chunk: string) => {
      data += chunk;
    });
    req.on('end', () => {
      if (!data) return resolve(null);
      try {
        resolve(JSON.parse(data));
      } catch {
        resolve(null);
      }
    });
    req.on('error', () => resolve(null));
  });
}
