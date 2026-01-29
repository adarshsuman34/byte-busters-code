
export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // URL for displaying the image
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
}
