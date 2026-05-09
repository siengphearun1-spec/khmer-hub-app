export type Platform = 'TikTok' | 'Facebook' | 'YouTube' | 'Instagram' | 'Telegram';

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  type: 'text' | 'image' | 'video';
  content: string;
  mediaUrl?: string;
  likes: number;
  comments: number;
  shares: number;
  tags: string[];
  createdAt: number;
  category: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  role: 'user' | 'admin';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
