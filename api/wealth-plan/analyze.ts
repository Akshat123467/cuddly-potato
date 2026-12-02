import { analyzeWealthPlanPayload } from '../_lib/wealthService';

interface VercelReq {
  method?: string;
  body?: unknown;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method && req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  let body: Record<string, unknown> = {};
  try {
    if (typeof req.body === 'string') {
      body = JSON.parse(req.body) as Record<string, unknown>;
    } else if (req.body && typeof req.body === 'object') {
      body = req.body as Record<string, unknown>;
    }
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
