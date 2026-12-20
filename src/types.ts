export interface Genre {
  ID: string;
  Name: string;
}

export interface Artist {
  ID: string;
  UserID: string;
  Nickname: string;
  AvatarURL: string;
  AudioURL: string;
  Description: string;
  Genres: Genre[];
  CreatedAt: string;
}

export interface NewsItem {
  id: string;
  artist_id: string;
  title: string;
  content: string;
  image_url: string;
  audio_url: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'EXPIRED';
  created_at: string;
}

export interface UserProfile {
  id: string;
  nickname: string;
  created_at: string;
  artist?: Artist | null;
}

export interface LogMessage {
  time: string;
  text: string;
  type: 'success' | 'error' | 'info';
}
