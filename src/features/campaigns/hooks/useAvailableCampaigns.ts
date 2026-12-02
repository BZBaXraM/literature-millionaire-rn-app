import { useQuery } from '@tanstack/react-query';
import type { CampaignSummary } from '@domain/models/campaign';
import { useContainer } from '@infrastructure/di/container';

export const CAMPAIGNS_QUERY_KEY = ['campaigns', 'available'] as const;

export function useAvailableCampaigns() {
  const { campaignRepo } = useContainer();

  return useQuery<CampaignSummary[], Error>({
    queryKey: CAMPAIGNS_QUERY_KEY,
    queryFn: ({ signal }) => campaignRepo.getAvailable(signal),
    staleTime: 60_000,
    retry: 1,
  });
}
