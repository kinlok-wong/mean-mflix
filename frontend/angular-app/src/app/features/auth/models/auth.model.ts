export interface AuthUser {
  _id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  emailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterRequest {
  email: string;
  displayName: string;
  password: string;
  confirmPassword: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: true;
  data: {
    user: AuthUser;
    accessToken: string;
  };
}

export interface RegisterResponse {
  success: true;
  data: {
    user: AuthUser;
  };
}

export interface CurrentUserResponse {
  success: true;
  data: {
    user: AuthUser;
  };
}