import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, AuthResponse } from '../types/api';

// Storage Keys
const STORAGE_KEYS = {
  AUTH_TOKEN: '@khetiwala_auth_token',
  USER_DATA: '@khetiwala_user_data',
  TOKEN_EXPIRY: '@khetiwala_token_expiry',
} as const;

// Token expiry buffer (5 minutes in milliseconds)
const TOKEN_EXPIRY_BUFFER = 5 * 60 * 1000;

export interface StoredAuthData {
  token: string;
  user: User;
  expiry: number;
}

/**
 * Save authentication data to AsyncStorage
 */
export async function saveAuthData(authResponse: AuthResponse): Promise<void> {
  try {
    // Validate required fields
    if (!authResponse.access_token) {
      throw new Error('Access token is required');
    }
    if (!authResponse.user) {
      throw new Error('User data is required');
    }
    if (!authResponse.expiresIn || authResponse.expiresIn <= 0) {
      throw new Error('Valid expiration time is required');
    }

    const expiryTime = Date.now() + (authResponse.expiresIn * 1000);
    
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, authResponse.access_token),
      AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(authResponse.user)),
      AsyncStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRY, expiryTime.toString()),
    ]);
  } catch (error) {
    console.error('Error saving auth data:', error);
    throw new Error('Failed to save authentication data');
  }
}

/**
 * Get stored authentication data
 */
export async function getAuthData(): Promise<StoredAuthData | null> {
  try {
    const [token, userData, expiry] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN),
      AsyncStorage.getItem(STORAGE_KEYS.USER_DATA),
      AsyncStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRY),
    ]);

    if (!token || !userData || !expiry) {
      return null;
    }

    const user = JSON.parse(userData) as User;
    const expiryTime = parseInt(expiry, 10);

    return {
      token,
      user,
      expiry: expiryTime,
    };
  } catch (error) {
    console.error('Error getting auth data:', error);
    return null;
  }
}

/**
 * Check if token is valid (not expired)
 */
export async function isTokenValid(): Promise<boolean> {
  try {
    const authData = await getAuthData();
    if (!authData) {
      return false;
    }

    const now = Date.now();
    const isValid = authData.expiry > (now + TOKEN_EXPIRY_BUFFER);
    
    if (!isValid) {
      // Clear expired data
      await clearAuthData();
    }

    return isValid;
  } catch (error) {
    console.error('Error checking token validity:', error);
    return false;
  }
}

/**
 * Get valid token or null if expired/invalid
 */
export async function getValidToken(): Promise<string | null> {
  try {
    const isValid = await isTokenValid();
    if (!isValid) {
      return null;
    }

    const authData = await getAuthData();
    return authData?.token || null;
  } catch (error) {
    console.error('Error getting valid token:', error);
    return null;
  }
}

/**
 * Get stored user data
 */
export async function getStoredUser(): Promise<User | null> {
  try {
    const authData = await getAuthData();
    return authData?.user || null;
  } catch (error) {
    console.error('Error getting stored user:', error);
    return null;
  }
}

/**
 * Update stored user data
 */
export async function updateStoredUser(user: User): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user));
  } catch (error) {
    console.error('Error updating stored user:', error);
    throw new Error('Failed to update user data');
  }
}

/**
 * Clear all authentication data
 */
export async function clearAuthData(): Promise<void> {
  try {
    await Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN),
      AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA),
      AsyncStorage.removeItem(STORAGE_KEYS.TOKEN_EXPIRY),
    ]);
  } catch (error) {
    console.error('Error clearing auth data:', error);
    throw new Error('Failed to clear authentication data');
  }
}

/**
 * Check if user is authenticated (has valid token)
 */
export async function isAuthenticated(): Promise<boolean> {
  return await isTokenValid();
}

/**
 * Get token expiry time
 */
export async function getTokenExpiry(): Promise<number | null> {
  try {
    const expiry = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRY);
    return expiry ? parseInt(expiry, 10) : null;
  } catch (error) {
    console.error('Error getting token expiry:', error);
    return null;
  }
}

/**
 * Refresh token expiry time
 */
export async function refreshTokenExpiry(expiresIn: number): Promise<void> {
  try {
    const expiryTime = Date.now() + (expiresIn * 1000);
    await AsyncStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRY, expiryTime.toString());
  } catch (error) {
    console.error('Error refreshing token expiry:', error);
    throw new Error('Failed to refresh token expiry');
  }
}
