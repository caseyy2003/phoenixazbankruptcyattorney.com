import { getStandardsForState } from '../../../lib/means-test/standardsRepository';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Use GET to retrieve means-test standards.' });
  }
  const { state, filingDate } = req.query;
  if (typeof state !== 'string' || typeof filingDate !== 'string') {
    return res.status(400).json({ error: 'Select a state and supported filing date.' });
  }
  const standards = getStandardsForState(state, filingDate);
  if (!standards) return res.status(400).json({ error: 'No verified tables for this state and filing date.' });
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.status(200).json(standards);
}
