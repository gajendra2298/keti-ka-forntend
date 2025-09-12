import { apiGet, apiPost, apiPatch, apiDelete } from './api';
import { RentalRequest, CreateRentalRequestDto, UpdateRentalRequestDto, RentalStats } from '../types/api';

export class RentalRequestsService {
  /**
   * Create a new rental request
   */
  static async createRentalRequest(requestData: CreateRentalRequestDto): Promise<RentalRequest> {
    return apiPost<RentalRequest>('/rental-requests', requestData);
  }

  /**
   * Get rental requests made by the current user
   */
  static async getMyRequests(): Promise<RentalRequest[]> {
    return apiGet<RentalRequest[]>('/rental-requests/my-requests');
  }

  /**
   * Get rental requests for products owned by the current user
   */
  static async getMyProductRequests(): Promise<RentalRequest[]> {
    return apiGet<RentalRequest[]>('/rental-requests/my-products');
  }

  /**
   * Get rental statistics for the current user
   */
  static async getRentalStats(): Promise<RentalStats> {
    return apiGet<RentalStats>('/rental-requests/stats');
  }

  /**
   * Get rental request by ID
   */
  static async getRentalRequest(id: string): Promise<RentalRequest> {
    return apiGet<RentalRequest>(`/rental-requests/${id}`);
  }

  /**
   * Update rental request
   */
  static async updateRentalRequest(id: string, requestData: UpdateRentalRequestDto): Promise<RentalRequest> {
    return apiPatch<RentalRequest>(`/rental-requests/${id}`, requestData);
  }

  /**
   * Delete rental request (only pending requests)
   */
  static async deleteRentalRequest(id: string): Promise<void> {
    return apiDelete<void>(`/rental-requests/${id}`);
  }
}
