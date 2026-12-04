import {
  type HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr';
import type {
  GameTimerHubCallbacks,
  GameTimerHubPort,
  GameTimerHubSubscription,
  QuestionExpiredEvent,
  TimerSyncEvent,
} from '@domain/ports/gameTimerHub';

/**
 * SignalR adapter for the backend's /api/hubs/game endpoint.
 * Works on iOS, Android and Web via React Native's built-in WebSocket + fetch transport.
 */
export function createSignalRGameTimerHub(apiBaseUrl: string): GameTimerHubPort {
  const hubUrl = `${apiBaseUrl.replace(/\/+$/, '')}/api/hubs/game`;

  return {
    subscribe(sessionId: string, callbacks: GameTimerHubCallbacks): GameTimerHubSubscription {
      let disposed = false;
      callbacks.onConnectionStateChange('connecting');

      const connection: HubConnection = new HubConnectionBuilder()
        .withUrl(hubUrl)
        .withAutomaticReconnect([0, 1000, 2000, 4000])
        .configureLogging(LogLevel.Warning)
        .build();

      connection.on('TimerSync', (tick: TimerSyncEvent) => {
        if (disposed || tick.sessionId !== sessionId) return;
        callbacks.onConnectionStateChange('live');
        callbacks.onTimerSync(tick);
      });

      connection.on('QuestionExpired', (evt: QuestionExpiredEvent) => {
        if (disposed || evt.sessionId !== sessionId) return;
        callbacks.onQuestionExpired(evt);
      });

      connection.on('SessionEnded', (evt: { sessionId: string; reason: string }) => {
        if (disposed || evt.sessionId !== sessionId) return;
        callbacks.onSessionEnded(evt.reason);
      });

      connection.onreconnecting(() => {
        if (!disposed) callbacks.onConnectionStateChange('reconnecting');
      });

      connection.onreconnected(() => {
        if (disposed) return;
        callbacks.onConnectionStateChange('live');
        void connection.invoke('JoinSession', sessionId).catch(() => {
          if (!disposed) callbacks.onConnectionStateChange('fallback');
        });
      });

      connection.onclose(() => {
        if (!disposed) callbacks.onConnectionStateChange('fallback');
      });

      void connection
        .start()
        .then(() => {
          if (disposed) return;
          return connection.invoke('JoinSession', sessionId);
        })
        .then(() => {
          if (!disposed) callbacks.onConnectionStateChange('live');
        })
        .catch(() => {
          if (!disposed) callbacks.onConnectionStateChange('fallback');
        });

      return {
        async resync() {
          if (disposed) return;
          if (connection.state === HubConnectionState.Connected) {
            try {
              await connection.invoke('JoinSession', sessionId);
            } catch {
              if (!disposed) callbacks.onConnectionStateChange('fallback');
            }
          }
        },
        async dispose() {
          disposed = true;
          try {
            if (connection.state === HubConnectionState.Connected) {
              await connection.invoke('LeaveSession', sessionId).catch(() => undefined);
            }
            await connection.stop();
          } catch {
            // Ignore shutdown errors on teardown.
          }
        },
      };
    },
  };
}
