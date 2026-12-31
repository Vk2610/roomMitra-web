export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  profilePictureUrl: string | null;
  emailVerified: boolean;
  phoneVerified?: boolean;
  hasPassword?: boolean;
  createdAt: string;
}

export interface AuthPayload {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  profilePictureUrl?: string | null;
}

export interface CityInfo {
  name: string;
  isActive: boolean;
  note: string;
}
