export interface User {
  id: string;
  name: string;
  email: string;
  firstName: string;
  lastName: string;
  username?: string;
  accessToken?: string;
  provider?: string;
  idToken?: string;
}

export interface LoginResponse {
  success: boolean;
  user?: User;
  error?: string;
}

export interface NewsItem {
  article_id: string;
  title: string;
  description: string;
  link: string;
  image_url?: string;
  pubDate: string;
  source_id: string;
}

export interface ChatMessage {
  type: 'user' | 'bot';
  content: string;
}

export interface ChatSession {
  id: number;
  sessionId: string | null;
  name: string;
  messages: ChatMessage[];
  isLoading: boolean;
}