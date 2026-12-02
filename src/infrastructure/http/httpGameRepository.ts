import { isAxiosError, type AxiosInstance } from 'axios';
import type {
  AnswerOption,
  AnswerResult,
  StartGameInput,
  StartGameResponse,
} from '@domain/models/game';
import type { GameRepository } from '@domain/ports/gameRepository';
import {
  QuestionTimeRemainingError,
  SessionInvalidError,
  classifyExpiredReason,
  mapGameStartFailure,
} from '@domain/rules/errorClassifier';
import { AnswerResultSchema, ProblemDetailsSchema, StartGameResponseSchema } from './schemas';

function mapSessionError(err: unknown): never {
  if (isAxiosError(err) && err.response) {
    const status = err.response.status;
    const parsedProblem = ProblemDetailsSchema.safeParse(err.response.data);
    const code = parsedProblem.success ? parsedProblem.data.code : undefined;

    if (status === 409 && code === 'QUESTION_TIME_REMAINING') {
      throw new QuestionTimeRemainingError();
    }
    if (status === 404 || status === 409) {
      throw new SessionInvalidError(classifyExpiredReason(status, code));
    }
  }
  throw err;
}

export function createHttpGameRepository(client: AxiosInstance): GameRepository {
  return {
    async start(input: StartGameInput): Promise<StartGameResponse> {
      try {
        const { data } = await client.post<unknown>('/api/game/start', input);
        return StartGameResponseSchema.parse(data);
      } catch (err) {
        if (isAxiosError(err)) {
          const parsedProblem = ProblemDetailsSchema.safeParse(err.response?.data);
          throw mapGameStartFailure(
            err.response?.status,
            parsedProblem.success ? parsedProblem.data.code : undefined,
          );
        }
        throw mapGameStartFailure(undefined, undefined);
      }
    },

    async submitAnswer(
      sessionId: string,
      questionId: number,
      selectedOption: AnswerOption,
    ): Promise<AnswerResult> {
      try {
        const { data } = await client.post<unknown>(
          `/api/game/${encodeURIComponent(sessionId)}/answer`,
          { questionId, selectedOption },
        );
        return AnswerResultSchema.parse(data);
      } catch (err) {
        mapSessionError(err);
      }
    },

    async submitTimeout(sessionId: string, questionId: number): Promise<AnswerResult> {
      try {
        const { data } = await client.post<unknown>(
          `/api/game/${encodeURIComponent(sessionId)}/timeout`,
          { questionId },
        );
        return AnswerResultSchema.parse(data);
      } catch (err) {
        mapSessionError(err);
      }
    },
  };
}
