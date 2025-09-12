import { apiGetUnwrapped, apiPostUnwrapped, apiPatchUnwrapped, apiDeleteUnwrapped } from './api';
import { Product, CreateProductDto, UpdateProductDto } from '../types/api';

export class ProductsService {
  /**
   * Create a new product
   */
  static async createProduct(productData: CreateProductDto): Promise<Product> {
    return apiPostUnwrapped<Product>('/products', productData);
  }

  /**
   * Get all products
   */
  static async getAllProducts(): Promise<Product[]> {
    return apiGetUnwrapped<Product[]>('/products');
  }

  /**
   * Get current user products
   */
  static async getMyProducts(): Promise<Product[]> {
    return apiGetUnwrapped<Product[]>('/products/my-products');
  }

  /**
   * Get product by ID
   */
  static async getProductById(id: string): Promise<Product> {
    return apiGetUnwrapped<Product>(`/products/${id}`);
  }

  /**
   * Update product
   */
  static async updateProduct(id: string, productData: UpdateProductDto): Promise<Product> {
    return apiPatchUnwrapped<Product>(`/products/${id}`, productData);
  }

  /**
   * Delete product (Admin only)
   */
  static async deleteProduct(id: string): Promise<{ message: string }> {
    return apiDeleteUnwrapped<{ message: string }>(`/products/${id}`);
  }
}
