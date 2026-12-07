import {
  cachedLiveIndex,
  fetchLiveBillionaireIndex,
  readDiskFallbackPayload,
} from '../../_lib/liveService';

interface VercelReq {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface VercelRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const refresh = req.query?.refresh === '1' || req.query?.force === 'true';
    const data = await fetchLiveBillionaireIndex(refresh);
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=1800');
    res.status(200).json({ ok: true, ...data });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to compute net worth data';
    const fallback = cachedLiveIndex.data || readDiskFallbackPayload();
    if (fallback) {
      res.status(200).json({ ok: true, cachedFallback: true, ...fallback });
    } else {
      res.status(502).json({ ok: false, error: message });
    }
  }
}
