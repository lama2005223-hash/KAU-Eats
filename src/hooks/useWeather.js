import { useCallback, useEffect, useState } from 'react';
import { getJeddahWeather } from '../services/weatherService.js';

/** Loads Jeddah weather once (15-minute cache) and exposes loading/error/retry. */
export default function useWeather() {
  const [state, setState] = useState({ status: 'loading', data: null, source: null, fetchedAt: null, errorCode: null });

  const load = useCallback(async (force = false) => {
    setState((s) => ({ ...s, status: 'loading', errorCode: null }));
    try {
      const res = await getJeddahWeather({ force });
      setState({ status: 'success', data: res.data, source: res.source, fetchedAt: res.fetchedAt, errorCode: null });
    } catch (err) {
      setState({ status: 'error', data: null, source: null, fetchedAt: null, errorCode: err.code || 'WEATHER_UNAVAILABLE' });
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(false);
  }, [load]);

  return { ...state, retry: () => load(true) };
}
