'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';
import type { Paginated, Student, StudentStatus } from '@/types';

interface UseStudentsParams {
  search?: string;
  status?: StudentStatus | '';
  page?: number;
  limit?: number;
}

export function useStudents(params: UseStudentsParams) {
  const { search = '', status = '', page = 1, limit = 10 } = params;
  const [data, setData] = useState<Paginated<Student>>({ rows: [], total: 0, page: 1, limit });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/students', {
        params: { search, status: status || undefined, page, limit },
      });
      setData(res.data.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load students'));
    } finally {
      setLoading(false);
    }
  }, [search, status, page, limit]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return { data, loading, error, refetch: fetchStudents };
}

export default useStudents;
