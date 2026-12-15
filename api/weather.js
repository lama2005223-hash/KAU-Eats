// Vercel serverless function: GET /api/weather
// Keeps OPENWEATHER_API_KEY on the server. Responses are cached at the edge for 15 minutes.
import { handleWeatherRequest } from './_weatherCore.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' });
  }
  const result = await handleWeatherRequest(process.env.OPENWEATHER_API_KEY);
  if (result.status === 200) {
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=300');
  }
  return res.status(result.status).json(result.body);
}
