export interface BrowserAuthPort {
  openConfirmUrl(url: string): Promise<void>;
}
