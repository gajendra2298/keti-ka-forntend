import { apiGet, apiPost, apiPatch, apiDelete } from './api';
import { Address, CreateAddressDto, UpdateAddressDto } from '../types/api';

export class AddressesService {
  /**
   * Create a new address
   */
  static async createAddress(addressData: CreateAddressDto): Promise<Address> {
    return apiPost<Address>('/addresses', addressData);
  }

  /**
   * Get all addresses for the current user
   */
  static async getAllAddresses(): Promise<Address[]> {
    console.log('AddressesService.getAllAddresses: Making API call to /addresses');
    const response = await apiGet<any>('/addresses');
    console.log('AddressesService.getAllAddresses: Raw response:', response);
    
    // Handle different response formats
    if (response && response.data && Array.isArray(response.data)) {
      console.log('AddressesService.getAllAddresses: Using response.data');
      return response.data;
    } else if (Array.isArray(response)) {
      console.log('AddressesService.getAllAddresses: Using direct response');
      return response;
    } else {
      console.log('AddressesService.getAllAddresses: No valid data found, returning empty array');
      return [];
    }
  }

  /**
   * Get active address for the current user
   */
  static async getActiveAddress(): Promise<Address | null> {
    console.log('AddressesService.getActiveAddress: Making API call to /addresses/active');
    const result = await apiGet<Address | null>('/addresses/active');
    console.log('AddressesService.getActiveAddress: API response:', result);
    return result;
  }

  /**
   * Get address by ID
   */
  static async getAddressById(id: string): Promise<Address> {
    return apiGet<Address>(`/addresses/${id}`);
  }

  /**
   * Update address by ID
   */
  static async updateAddress(id: string, addressData: UpdateAddressDto): Promise<Address> {
    return apiPatch<Address>(`/addresses/${id}`, addressData);
  }

  /**
   * Delete address by ID
   */
  static async deleteAddress(id: string): Promise<void> {
    console.log('AddressesService.deleteAddress: Deleting address with ID:', id);
    console.log('AddressesService.deleteAddress: Making API call to:', `/addresses/${id}`);
    const response = await apiDelete<void>(`/addresses/${id}`);
    console.log('AddressesService.deleteAddress: API response:', response);
    return response;
  }

  /**
   * Set address as active
   */
  static async setActiveAddress(id: string): Promise<Address> {
    return apiPatch<Address>(`/addresses/${id}/set-active`);
  }
}
