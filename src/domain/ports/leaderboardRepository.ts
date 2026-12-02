import type { Leaderboard } from '../models/leaderboard';

export type LeaderboardLimit = 5 | 'all';

export interface LeaderboardRepository {
  getLeaderboard(
    campaignId: number,
    limit: LeaderboardLimit,
    signal?: AbortSignal,
  ): Promise<Leaderboard>;
}
