
export interface FileData {
  name: string;
  content: string;
  type: string;
  size: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Summary {
  overview: string;
  keyPoints: string[];
  actionItems: string[];
}

export enum AppTab {
  SUMMARY = 'summary',
  CHAT = 'chat',
  LIVE = 'live'
}
