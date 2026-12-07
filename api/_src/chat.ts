import { buildLocalAdvisorChatReply } from '../../src/lib/financialEngine';
import { generateAdvisorChatReply } from '../_lib/wealthService';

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
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  let body: Record<string, unknown> = {};
  try {
    body = parseJsonBody(req.body);
  } catch {
    res.status(400).json({ error: 'Invalid JSON body' });
    return;
  }

  try {
    const { status, payload } = await generateAdvisorChatReply(body);
    res.status(status).json(payload);
  } catch (err) {
    console.error('[/api/chat] Vercel error:', err);
    res.status(200).json({
      reply: buildLocalAdvisorChatReply(String(body?.prompt || ''), []),
      source: 'deterministic-advisor',
    });
  }
}
