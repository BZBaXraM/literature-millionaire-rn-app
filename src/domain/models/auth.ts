export type SignInIdentity =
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
