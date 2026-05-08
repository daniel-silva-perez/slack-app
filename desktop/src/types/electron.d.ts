declare global {
  interface Window {
    electron: {
      notification(title: string, body: string): Promise<void>;
      setBadge(count: number): Promise<void>;
      platform: string;
    };
  }
}
export {};
