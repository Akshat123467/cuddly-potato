import { analyzeWealthPlanPayload } from '../../_lib/wealthService';

interface VercelReq {
  method?: string;
  body?: unknown;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
}

function parseJsonBody(raw: unknown): Record<string, unknown> {
  if (Buffer.isBuffer(raw)) {
    return JSON.parse(raw.toString('utf8')) as Record<string, unknown>;
  }
  if (typeof raw === 'string') {
    return JSON.parse(raw) as Record<string, unknown>;
  }
  if (raw && typeof raw === 'object') {
    return raw as Record<string, unknown>;
  }
  return {};
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method && req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  let body: Record<string, unknown> = {};
  try {
    body = parseJsonBody(req.body);
  } catch {
    res.status(400).json({ ok: false, error: 'Invalid JSON body' });
    return;
  }

  const rawInputs = body?.inputs;
  if (!rawInputs || typeof rawInputs !== 'object') {
    res.status(400).json({ ok: false, error: 'Financial inputs payload is required.' });
    return;
  }

  try {
    const result = await analyzeWealthPlanPayload(rawInputs);
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to analyze wealth plan';
    res.status(500).json({ ok: false, error: message });
  }
}
