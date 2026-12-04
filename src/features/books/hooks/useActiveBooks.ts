import { useQuery } from '@tanstack/react-query';
import { useContainer } from '@infrastructure/di/container';

export const ACTIVE_BOOKS_QUERY_KEY = ['books', 'active'] as const;

export function useActiveBooks() {
  const { bookRepo } = useContainer();

  return useQuery({
    queryKey: ACTIVE_BOOKS_QUERY_KEY,
    queryFn: ({ signal }) => bookRepo.getActiveBooks(signal),
    staleTime: 5 * 60_000,
    retry: 1,
  });
}
