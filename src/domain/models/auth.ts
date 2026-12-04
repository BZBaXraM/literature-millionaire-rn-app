export type SignInIdentity =
  | {
      method: 'email';
      fullName: string;
      email: string;
      signInTicket: string;
      playerToken?: string | null;
    }
  | {
      method: 'dev';
      fullName: string;
      phoneNumber: string;
      playerToken?: string | null;
    };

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
