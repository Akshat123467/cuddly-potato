import { buildLocalAdvisorChatReply } from '../src/lib/financialEngine';
import { generateAdvisorChatReply } from './_lib/wealthService';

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
    res.status(405).json({ error: 'Method not allowed' });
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
