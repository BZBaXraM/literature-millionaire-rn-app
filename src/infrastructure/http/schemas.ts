import { z } from 'zod';

export const DifficultySchema = z.enum(['Easy', 'Medium', 'Hard']);
export const AnswerOptionSchema = z.enum(['A', 'B', 'C', 'D']);

export const CampaignBookSchema = z.object({
  id: z.number(),
  title: z.string(),
  author: z.string(),
  description: z.string(),
  coverImageUrl: z.string(),
});

export const QuizModeSchema = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  iconKey: z.string(),
  displayOrder: z.number(),
  isPreview: z.boolean(),
});

export const QuizModeRefSchema = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string(),
});

export const CampaignSummarySchema = z.object({
  campaignId: z.number(),
  startDate: z.string(),
  endDate: z.string(),
  passingScore: z.number(),
  rewardTitle: z.string(),
  questionCount: z.number(),
  imageQuestionsPerQuiz: z.number(),
  quizMode: QuizModeSchema,
  book: CampaignBookSchema.nullable(),
});

export const CampaignListSchema = z.array(CampaignSummarySchema);

export const GameQuestionSchema = z.object({
  id: z.number(),
  text: z.string(),
  optionA: z.string(),
  optionB: z.string(),
  optionC: z.string(),
  optionD: z.string(),
  difficulty: DifficultySchema,
  category: z.string(),
  imageUrl: z.string().nullable().optional(),
  imageAltText: z.string().nullable().optional(),
});

export const StartGameResponseSchema = z.object({
  sessionId: z.string(),
  questionNumber: z.number(),
  totalQuestions: z.number(),
  passingScore: z.number(),
  secondsPerQuestion: z.number(),
  questionExpiresAtUtc: z.string(),
  questionRemainingMs: z.number().nullable().optional(),
  question: GameQuestionSchema,
  attemptNumber: z.number(),
  remainingAttempts: z.number(),
  campaignId: z.number(),
  quizMode: QuizModeRefSchema,
});

export const QuizAnswerReviewSchema = z.object({
  questionNumber: z.number(),
  text: z.string(),
  imageUrl: z.string().nullable().optional(),
  imageAltText: z.string().nullable().optional(),
  correctOption: AnswerOptionSchema,
  correctAnswer: z.string(),
  selectedOption: AnswerOptionSchema.nullable(),
  selectedAnswer: z.string().nullable(),
  isCorrect: z.boolean(),
  timedOut: z.boolean(),
  explanation: z.string().nullable().optional(),
  difficulty: DifficultySchema,
  points: z.number(),
});

export const QuizResultSchema = z.object({
  campaignId: z.number(),
  leaderboardPosition: z.number().nullable(),
  correctAnswers: z.number(),
  totalQuestions: z.number(),
  passingScore: z.number(),
  passed: z.boolean(),
  rewardTitle: z.string().nullable(),
  pointsEarned: z.number(),
  maxPoints: z.number(),
  quizMode: QuizModeRefSchema,
  review: z.array(QuizAnswerReviewSchema),
});

export const AnswerResultSchema = z.object({
  questionNumber: z.number(),
  timedOut: z.boolean(),
  isGameOver: z.boolean(),
  nextQuestionNumber: z.number().nullable(),
  nextQuestion: GameQuestionSchema.nullable(),
  nextQuestionExpiresAtUtc: z.string().nullable(),
  nextQuestionRemainingMs: z.number().nullable().optional(),
  result: QuizResultSchema.nullable(),
});

export const LeaderboardEntrySchema = z.object({
  rank: z.number(),
  displayName: z.string(),
  pointsEarned: z.number(),
  maxPoints: z.number(),
  correctAnswers: z.number(),
  totalQuestions: z.number(),
  durationSeconds: z.number(),
  completedAtUtc: z.string(),
});

export const LeaderboardSchema = z.object({
  campaignId: z.number(),
  generatedAtUtc: z.string(),
  entries: z.array(LeaderboardEntrySchema),
  quizMode: QuizModeRefSchema,
});

export const QrLoginStartedSchema = z.object({
  code: z.string().min(1),
  pollSecret: z.string().min(1),
  expiresAtUtc: z.string(),
  secondsToLive: z.number(),
  appConfirmUrl: z.string().nullable().optional(),
});

export const QrLoginPollResponseSchema = z.object({
  status: z.string(),
  fullName: z.string().nullable().optional(),
  phoneNumber: z.string().nullable().optional(),
  signInTicket: z.string().nullable().optional(),
});

export const EmailLoginStatusSchema = z.object({
  enabled: z.boolean(),
});

export const EmailLoginStartedSchema = z.object({
  loginId: z.string().min(1),
  email: z.string(),
  secondsToLive: z.number(),
  resendAfterSeconds: z.number(),
});

export const EmailLoginVerifiedSchema = z.object({
  fullName: z.string(),
  email: z.string(),
  signInTicket: z.string().min(1),
});

export const ProblemDetailsSchema = z
  .object({
    code: z.string().optional(),
    detail: z.string().optional(),
    retryAfterSeconds: z.number().optional(),
    attemptsLeft: z.number().optional(),
  })
  .passthrough();
