import type { AnswerOption, AnswerResult, StartGameInput, StartGameResponse } from '../models/game';

export interface GameRepository {
  start(input: StartGameInput): Promise<StartGameResponse>;
  submitAnswer(
    sessionId: string,
    questionId: number,
    selectedOption: AnswerOption,
  ): Promise<AnswerResult>;
  submitTimeout(sessionId: string, questionId: number): Promise<AnswerResult>;
}
