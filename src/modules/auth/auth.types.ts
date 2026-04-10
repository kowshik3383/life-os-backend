// DTOs
export interface RegisterInput {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  token: string;
  password: string;
}

// Response Types
export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
  };
  tokens: AuthTokens;
}

export interface RegisterResponse extends AuthResponse {}
export interface LoginResponse extends AuthResponse {}

// Service Response Types
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}