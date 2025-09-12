import { apiGet, apiPost, apiPatch, apiDelete } from './api';
import { Notification, CreateNotificationDto } from '../types/api';

export class NotificationsService {
  /**
   * Create a new notification
   */
  static async createNotification(notificationData: CreateNotificationDto): Promise<Notification> {
    return apiPost<Notification>('/notifications', notificationData);
  }

  /**
   * Get user notifications
   */
  static async getUserNotifications(params?: {
    limit?: number;
    skip?: number;
  }): Promise<Notification[]> {
    const queryParams = new URLSearchParams();
    
    if (params?.limit) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params?.skip) {
      queryParams.append('skip', params.skip.toString());
    }

    const url = queryParams.toString() 
      ? `/notifications?${queryParams.toString()}`
      : '/notifications';

    return apiGet<Notification[]>(url);
  }

  /**
   * Get unread notifications
   */
  static async getUnreadNotifications(): Promise<Notification[]> {
    return apiGet<Notification[]>('/notifications/unread');
  }

  /**
   * Get unread notifications count
   */
  static async getUnreadCount(): Promise<{ count: number }> {
    return apiGet<{ count: number }>('/notifications/unread-count');
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(id: string): Promise<Notification> {
    return apiPatch<Notification>(`/notifications/${id}/read`);
  }

  /**
   * Mark all notifications as read
   */
  static async markAllAsRead(): Promise<void> {
    return apiPatch<void>('/notifications/mark-all-read');
  }

  /**
   * Delete notification
   */
  static async deleteNotification(id: string): Promise<void> {
    return apiDelete<void>(`/notifications/${id}`);
  }

  /**
   * Delete all notifications
   */
  static async deleteAllNotifications(): Promise<void> {
    return apiDelete<void>('/notifications/all');
  }
}
