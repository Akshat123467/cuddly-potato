import { verifyBillionaireHoldings } from '../../_lib/wealthService';

interface VercelReq {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const rawName = Array.isArray(req.query?.name) ? req.query?.name[0] : req.query?.name;
  const name = String(rawName || 'Elon Musk').trim();

  try {
    const result = await verifyBillionaireHoldings(name);
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Verification error';
    res.status(500).json({ ok: false, error: message });
  }
}
