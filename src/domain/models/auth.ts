export type SignInIdentity =
  | {
      method: 'qrlog';
      fullName: string;
      phoneNumber: string;
      signInTicket: string;
    }
  | {
      method: 'email';
      fullName: string;
      email: string;
      signInTicket: string;
    }
  | {
      method: 'dev';
      fullName: string;
      phoneNumber: string;
    };

export interface QrLoginStarted {
  code: string;
  pollSecret: string;
  expiresAtUtc: string;
  secondsToLive: number;
  appConfirmUrl: string | null;
}

export type QrLoginPollResult =
  | { status: 'pending' }
  | {
      status: 'confirmed';
      fullName: string;
      phoneNumber: string;
      signInTicket: string;
    }
  | { status: 'expired' };

export interface EmailLoginStarted {
  loginId: string;
  email: string;
  secondsToLive: number;
  resendAfterSeconds: number;
}

export interface EmailLoginVerified {
  fullName: string;
  email: string;
  signInTicket: string;
}
