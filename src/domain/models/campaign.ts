export interface CampaignBook {
  id: number;
  title: string;
  author: string;
  description: string;
  coverImageUrl: string;
}

export interface QuizMode {
  id: number;
  slug: string;
  title: string;
  description: string;
  iconKey: string;
  displayOrder: number;
  isPreview: boolean;
}

export interface QuizModeRef {
  id: number;
  slug: string;
  title: string;
}

export interface CampaignSummary {
  campaignId: number;
  startDate: string;
  endDate: string;
  passingScore: number;
  rewardTitle: string;
  questionCount: number;
  imageQuestionsPerQuiz: number;
  quizMode: QuizMode;
  book: CampaignBook | null;
  rewardCoins?: number;
  coinsPerPoint?: number;
  maxRewardCoins?: number;
}
