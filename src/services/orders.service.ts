import { apiGet, apiPost, apiPatch, apiDelete, apiGetUnwrapped, apiPatchUnwrapped } from './api';
import { Order, CreateOrderDto, UpdateOrderDto } from '../types/api';

export class OrdersService {
  /**
   * Create a new order
   */
  static async createOrder(orderData: CreateOrderDto): Promise<Order> {
    return apiPost<Order>('/orders', orderData);
  }

  /**
   * Get all orders (Admin/Support only)
   */
  static async getAllOrders(): Promise<Order[]> {
    return apiGet<Order[]>('/orders');
  }

  /**
   * Get current user orders
   */
  static async getMyOrders(): Promise<Order[]> {
    return apiGet<Order[]>('/orders/my-orders');
  }

  /**
   * Get orders for current user as seller
   */
  static async getSellerOrders(): Promise<Order[]> {
    return apiGetUnwrapped<Order[]>('/orders/seller-orders');
  }

  /**
   * Get order by ID
   */
  static async getOrderById(id: string): Promise<Order> {
    return apiGet<Order>(`/orders/${id}`);
  }

  /**
   * Update order status (Order owner or seller)
   */
  static async updateOrderStatus(id: string, orderData: UpdateOrderDto): Promise<Order> {
    return apiPatchUnwrapped<Order>(`/orders/${id}/status`, orderData);
  }

  /**
   * Delete order (Admin only)
   */
  static async deleteOrder(id: string): Promise<{ message: string }> {
    return apiDelete<{ message: string }>(`/orders/${id}`);
  }
}
