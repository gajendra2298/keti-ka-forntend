import { apiGet, apiPost, apiPatch, apiDelete } from './api';
import { Cart, AddToCartDto, UpdateCartItemDto } from '../types/api';

export class CartService {
  /**
   * Get user cart
   */
  static async getCart(): Promise<Cart> {
    return apiGet<Cart>('/cart');
  }

  /**
   * Add item to cart
   */
  static async addToCart(itemData: AddToCartDto): Promise<Cart> {
    return apiPost<Cart>('/cart/add', itemData);
  }

  /**
   * Update cart item
   */
  static async updateCartItem(itemId: string, itemData: UpdateCartItemDto): Promise<Cart> {
    return apiPatch<Cart>(`/cart/items/${itemId}`, itemData);
  }

  /**
   * Remove item from cart
   */
  static async removeFromCart(itemId: string): Promise<Cart> {
    return apiDelete<Cart>(`/cart/items/${itemId}`);
  }

  /**
   * Clear entire cart
   */
  static async clearCart(): Promise<Cart> {
    return apiDelete<Cart>('/cart/clear');
  }
}
