import type { QuizModeRef } from './campaign';

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  pointsEarned: number;
  maxPoints: number;
  correctAnswers: number;
  totalQuestions: number;
  durationSeconds: number;
  completedAtUtc: string;
}

export interface Leaderboard {
  campaignId: number;
  generatedAtUtc: string;
  entries: LeaderboardEntry[];
  quizMode: QuizModeRef;
}
