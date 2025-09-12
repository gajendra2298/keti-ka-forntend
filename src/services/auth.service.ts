import { apiPostUnwrapped, apiGetUnwrapped } from './api';
import { LoginDto, SignupDto, AuthResponse, RefreshTokenResponse, User } from '../types/api';

export class AuthService {
  /**
   * User login
   */
  static async login(credentials: LoginDto): Promise<AuthResponse> {
    return apiPostUnwrapped<AuthResponse>('/auth/login', credentials);
  }

  /**
   * User registration
   */
  static async signup(userData: SignupDto): Promise<AuthResponse> {
    return apiPostUnwrapped<AuthResponse>('/auth/signup', userData);
  }

  /**
   * Refresh access token
   */
  static async refreshToken(): Promise<RefreshTokenResponse> {
    return apiPostUnwrapped<RefreshTokenResponse>('/auth/refresh');
  }

  /**
   * Get current user profile
   */
  static async getProfile(): Promise<User> {
    return apiGetUnwrapped<User>('/auth/profile');
  }

  /**
   * Test authentication endpoint
   */
  static async testAuth(): Promise<{ message: string; user: any }> {
    return apiGetUnwrapped<{ message: string; user: any }>('/auth/test');
  }
}
