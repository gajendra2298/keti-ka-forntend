import { apiGet, apiPost, apiPatch, apiDelete } from './api';
import { User, CreateUserDto, UpdateUserDto } from '../types/api';

export class UsersService {
  /**
   * Create a new user (Admin only)
   */
  static async createUser(userData: CreateUserDto): Promise<User> {
    return apiPost<User>('/users', userData);
  }

  /**
   * Get all users (Admin/Support only)
   */
  static async getAllUsers(): Promise<User[]> {
    return apiGet<User[]>('/users');
  }

  /**
   * Get current user profile
   */
  static async getProfile(): Promise<User> {
    return apiGet<User>('/users/profile');
  }

  /**
   * Get user by ID
   */
  static async getUserById(id: string): Promise<User> {
    return apiGet<User>(`/users/${id}`);
  }

  /**
   * Update current user profile
   */
  static async updateProfile(userData: UpdateUserDto): Promise<User> {
    return apiPatch<User>('/users/profile', userData);
  }

  /**
   * Update user (Admin only)
   */
  static async updateUser(id: string, userData: UpdateUserDto): Promise<User> {
    return apiPatch<User>(`/users/${id}`, userData);
  }

  /**
   * Delete user (Admin only)
   */
  static async deleteUser(id: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/users/${id}`);
  }
}
