import type { AxiosInstance } from 'axios';
import type { Leaderboard } from '@domain/models/leaderboard';
import type { LeaderboardLimit, LeaderboardRepository } from '@domain/ports/leaderboardRepository';
import { LeaderboardSchema } from './schemas';

export function createHttpLeaderboardRepository(client: AxiosInstance): LeaderboardRepository {
  return {
    async getLeaderboard(
      campaignId: number,
      limit: LeaderboardLimit,
      signal?: AbortSignal,
    ): Promise<Leaderboard> {
      const { data } = await client.get<unknown>(`/api/campaigns/${campaignId}/leaderboard`, {
        params: limit === 'all' ? undefined : { limit },
        signal,
      });
      return LeaderboardSchema.parse(data);
    },
  };
}
