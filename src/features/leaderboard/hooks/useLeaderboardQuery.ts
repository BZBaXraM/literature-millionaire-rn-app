import { useQuery } from '@tanstack/react-query';
import type { Leaderboard } from '@domain/models/leaderboard';
import type { LeaderboardLimit } from '@domain/ports/leaderboardRepository';
import { useContainer } from '@infrastructure/di/container';

export function useLeaderboardQuery(campaignId: number | null, limit: LeaderboardLimit) {
  const { leaderboardRepo } = useContainer();

  return useQuery<Leaderboard, Error>({
    queryKey: ['leaderboard', campaignId, limit],
    queryFn: ({ signal }) => leaderboardRepo.getLeaderboard(campaignId!, limit, signal),
    enabled: campaignId !== null && campaignId > 0,
    staleTime: 15_000,
    retry: 1,
  });
}
