export interface User {
  _id: string;
  username: string;
  fullname: string;
  email: string;
  profileimg?: string;
  coverimg?: string;
  bio?: string;
  link?: string;
  followers: string[];
  following: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Post {
  _id: string;
  author: User;
  content: string;
  images?: string[];
  likes: string[];
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  author: User;
  post: string;
  content: string;
  images?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  from: User;
  to: string;
  type: 'like' | 'comment' | 'follow';
  post?: string;
  read: boolean;
  createdAt: string;
}

export interface StudyGroup {
  _id: string;
  name: string;
  description: string;
  subject: string;
  admin: User;
  members: User[];
  maxMembers: number;
  isPublic: boolean;
  tags?: string[];
  meetingSchedule?: {
    day?: string;
    time?: string;
    location?: string;
  };
  isMember?: boolean;
  isAdmin?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  message: string;
  _id: string;
  username: string;
  fullname: string;
  email: string;
  profileimg?: string;
  coverimg?: string;
  followers: string[];
  following: string[];
}

export interface FileAttachment {
  name: string;
  url: string;
  type?: string;
  size?: number;
}

export interface Message {
  _id: string;
  conversation: string;
  sender: User;
  content: string;
  images?: string[];
  files?: FileAttachment[];
  messageType: 'text' | 'image' | 'file' | 'system';
  readAt?: string;
  createdAt: string;
}

export interface Conversation {
  _id: string;
  participants: User[];
  otherUser?: User; // Helper for frontend to know which user is "the other one"
  status: 'active' | 'pending' | 'blocked';
  lastMessage?: {
    content: string;
    sender: string;
    createdAt: string;
  };
  unreadCount?: number;
  isRequester?: boolean;
  requestedBy?: string;
  updatedAt: string;
}