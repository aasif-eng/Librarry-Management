'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';
import type { Seat } from '@/types';

export function useSeats() {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSeats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/seats');
      setSeats(res.data.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load seats'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSeats();
  }, [fetchSeats]);

  return { seats, loading, error, refetch: fetchSeats };
}

export default useSeats;
