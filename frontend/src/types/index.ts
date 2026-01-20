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
  user: User;
  content: string;
  images?: string[];
  likes: string[];
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  user: User;
  post: string;
  content: string;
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