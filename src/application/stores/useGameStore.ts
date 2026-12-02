import { create } from 'zustand';
import type { QuizModeRef } from '@domain/models/campaign';
import type {
  AnswerOption,
  AnswerResult,
  ExpiredReason,
  GameQuestion,
  QuizResult,
  StartGameResponse,
} from '@domain/models/game';

export type GameStatus = 'idle' | 'starting' | 'playing' | 'finished' | 'expired';

export type QuestionPhase = 'open' | 'sending' | 'retrying' | 'closed';

export interface GameSessionState {
  status: GameStatus;
  sessionId: string | null;
  campaignId: number | null;
  quizMode: QuizModeRef | null;
  questionNumber: number;
  totalQuestions: number;
  passingScore: number;
  secondsPerQuestion: number;
  question: GameQuestion | null;
  deadlineMs: number | null;
  phase: QuestionPhase;
  selectedOption: AnswerOption | null;
  timedOut: boolean;
  inFlight: boolean;
  timeoutSentForQuestionId: number | null;
  retryAttempt: number;
  sendError: string | null;
  result: QuizResult | null;
  error: string | null;
  errorCode: string | null;
  expiredReason: ExpiredReason | null;
  expiredMessage: string | null;
}

export interface GameStore extends GameSessionState {
  beginStarting: () => void;
  startSucceeded: (response: StartGameResponse, deadlineMs: number | null) => void;
  startFailed: (error: string, errorCode: string | null) => void;
  beginSendingAnswer: (option: AnswerOption) => void;
  answerSucceeded: (option: AnswerOption, timedOut: boolean) => void;
  answerFailedRecoverable: (message: string) => void;
  beginSendingTimeout: (questionId: number, attempt: number) => void;
  timeoutSucceeded: () => void;
  timeoutFailedRetryable: (attempt: number, message: string) => void;
  applyAdvance: (answerResult: AnswerResult, nextDeadlineMs: number | null) => void;
  markExpired: (reason: ExpiredReason, message: string) => void;
  clearStartError: () => void;
  reset: () => void;
}

const initialState: GameSessionState = {
  status: 'idle',
  sessionId: null,
  campaignId: null,
  quizMode: null,
  questionNumber: 0,
  totalQuestions: 0,
  passingScore: 0,
  secondsPerQuestion: 30,
  question: null,
  deadlineMs: null,
  phase: 'open',
  selectedOption: null,
  timedOut: false,
  inFlight: false,
  timeoutSentForQuestionId: null,
  retryAttempt: 0,
  sendError: null,
  result: null,
  error: null,
  errorCode: null,
  expiredReason: null,
  expiredMessage: null,
};

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,

  beginStarting: () =>
    set({
      ...initialState,
      status: 'starting',
      inFlight: true,
    }),

  startSucceeded: (response, deadlineMs) =>
    set({
      ...initialState,
      status: 'playing',
      sessionId: response.sessionId,
      campaignId: response.campaignId,
      quizMode: response.quizMode,
      questionNumber: response.questionNumber,
      totalQuestions: response.totalQuestions,
      passingScore: response.passingScore,
      secondsPerQuestion: response.secondsPerQuestion,
      question: response.question,
      deadlineMs,
      phase: 'open',
      inFlight: false,
    }),

  startFailed: (error, errorCode) =>
    set({
      ...initialState,
      status: 'idle',
      inFlight: false,
      error,
      errorCode,
    }),

  beginSendingAnswer: (option) =>
    set({
      inFlight: true,
      phase: 'sending',
      selectedOption: option,
      sendError: null,
    }),

  answerSucceeded: (option, timedOut) =>
    set({
      inFlight: false,
      phase: 'closed',
      selectedOption: option,
      timedOut,
      sendError: null,
    }),

  answerFailedRecoverable: (message) =>
    set({
      inFlight: false,
      phase: 'open',
      selectedOption: null,
      sendError: message,
    }),

  beginSendingTimeout: (questionId, attempt) =>
    set({
      inFlight: true,
      timeoutSentForQuestionId: questionId,
      phase: attempt === 0 ? 'sending' : 'retrying',
      selectedOption: null,
      retryAttempt: attempt,
      sendError: attempt > 0 ? 'Şəbəkə xətası. Yenidən cəhd edilir…' : null,
    }),

  timeoutSucceeded: () =>
    set({
      inFlight: false,
      phase: 'closed',
      selectedOption: null,
      timedOut: true,
      sendError: null,
    }),

  timeoutFailedRetryable: (attempt, message) =>
    set({
      inFlight: false,
      phase: 'retrying',
      retryAttempt: attempt,
      sendError: message,
    }),

  applyAdvance: (answerResult, nextDeadlineMs) =>
    set((state) => {
      if (
        answerResult.isGameOver ||
        !answerResult.nextQuestion ||
        !answerResult.nextQuestionExpiresAtUtc
      ) {
        return {
          ...state,
          status: 'finished',
          question: null,
          deadlineMs: null,
          phase: 'closed',
          inFlight: false,
          result: answerResult.result ?? {
            campaignId: state.campaignId ?? 0,
            leaderboardPosition: null,
            correctAnswers: 0,
            totalQuestions: state.totalQuestions,
            passingScore: state.passingScore,
            passed: false,
            rewardTitle: null,
            pointsEarned: 0,
            maxPoints: 0,
            quizMode: state.quizMode ?? { id: 0, slug: '', title: '' },
            review: [],
          },
        };
      }

      return {
        ...state,
        questionNumber: answerResult.nextQuestionNumber ?? state.questionNumber + 1,
        question: answerResult.nextQuestion,
        deadlineMs: nextDeadlineMs,
        phase: 'open',
        selectedOption: null,
        timedOut: false,
        inFlight: false,
        timeoutSentForQuestionId: null,
        retryAttempt: 0,
        sendError: null,
      };
    }),

  markExpired: (reason, message) =>
    set((state) => ({
      ...initialState,
      status: 'expired',
      campaignId: state.campaignId,
      quizMode: state.quizMode,
      expiredReason: reason,
      expiredMessage: message,
    })),

  clearStartError: () => set({ error: null, errorCode: null }),

  reset: () => set({ ...initialState }),
}));
