import { handleSourceRequest, parseJsonBody } from './handler.js';

export async function POST(request: Request): Promise<Response> {
  const raw = await parseJsonBody(request);
  if (raw === null) {
    if (process.env.NODE_ENV === 'production') {
      return new Response(null, { status: 404 });
    }
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const result = await handleSourceRequest(raw);
  if (result.status === 404) {
    return new Response(null, { status: 404 });
  }
  if (result.status === 200) {
    return Response.json(result.body, { status: 200 });
  }
  return Response.json(result.body ?? { error: 'Error' }, { status: result.status });
}
