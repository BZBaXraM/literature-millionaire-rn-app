export interface TimerSyncEvent {
  sessionId: string;
  questionId: number;
  questionNumber: number;
  totalSeconds: number;
  remainingMs: number;
  serverUtcNow: string;
  expiresAtUtc: string;
  isExpired: boolean;
}

export interface QuestionExpiredEvent {
  sessionId: string;
  questionId: number;
  questionNumber: number;
  serverUtcNow: string;
}

export type TimerHubConnectionState = 'connecting' | 'live' | 'reconnecting' | 'fallback';

export interface GameTimerHubCallbacks {
  onTimerSync: (tick: TimerSyncEvent) => void;
  onQuestionExpired: (event: QuestionExpiredEvent) => void;
  onSessionEnded: (reason: string) => void;
  onConnectionStateChange: (state: TimerHubConnectionState) => void;
}

export interface GameTimerHubSubscription {
  resync: () => Promise<void>;
  dispose: () => Promise<void>;
}

export interface GameTimerHubPort {
  subscribe(sessionId: string, callbacks: GameTimerHubCallbacks): GameTimerHubSubscription;
}
