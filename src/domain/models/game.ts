import type { QuizModeRef } from './campaign';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type AnswerOption = 'A' | 'B' | 'C' | 'D';

export const ANSWER_OPTIONS: readonly AnswerOption[] = ['A', 'B', 'C', 'D'];

export interface GameQuestion {
  id: number;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  difficulty: Difficulty;
  category: string;
  imageUrl?: string | null;
  imageAltText?: string | null;
}

export interface StartGameInput {
  signInTicket?: string;
  fullName?: string;
  phoneNumber?: string;
  campaignId?: number;
}

export interface StartGameResponse {
  sessionId: string;
  questionNumber: number;
  totalQuestions: number;
  passingScore: number;
  secondsPerQuestion: number;
  questionExpiresAtUtc: string;
  questionRemainingMs?: number | null;
  question: GameQuestion;
  attemptNumber: number;
  remainingAttempts: number;
  campaignId: number;
  quizMode: QuizModeRef;
}

export interface QuizAnswerReview {
  questionNumber: number;
  text: string;
  imageUrl?: string | null;
  imageAltText?: string | null;
  correctOption: AnswerOption;
  correctAnswer: string;
  selectedOption: AnswerOption | null;
  selectedAnswer: string | null;
  isCorrect: boolean;
  timedOut: boolean;
  explanation?: string | null;
  difficulty: Difficulty;
  points: number;
}

export interface QuizResult {
  campaignId: number;
  leaderboardPosition: number | null;
  correctAnswers: number;
  totalQuestions: number;
  passingScore: number;
  passed: boolean;
  rewardTitle: string | null;
  pointsEarned: number;
  maxPoints: number;
  quizMode: QuizModeRef;
  review: QuizAnswerReview[];
  coinsAwarded?: number;
  coinBalance?: number;
}

export interface AnswerResult {
  questionNumber: number;
  timedOut: boolean;
  isGameOver: boolean;
  nextQuestionNumber: number | null;
  nextQuestion: GameQuestion | null;
  nextQuestionExpiresAtUtc: string | null;
  nextQuestionRemainingMs?: number | null;
  result: QuizResult | null;
}

export type ExpiredReason = 'SESSION_NOT_FOUND' | 'UNEXPECTED_QUESTION' | 'GAME_OVER' | 'OTHER';
