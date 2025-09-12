/**
 * Image Upload Service
 * Handles image selection, compression, and upload to server
 */

import * as ImagePicker from 'expo-image-picker';
import { API_CONFIG } from '../config/api';
import { apiPostUnwrapped } from './api';

export interface ImageUploadOptions {
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
  allowsEditing?: boolean;
  aspect?: [number, number];
}

export interface UploadedImage {
  id: string;
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

export interface ImageUploadResult {
  success: boolean;
  image?: UploadedImage;
  error?: string;
}

class ImageUploadService {
  /**
   * Request camera and media library permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      // Request camera permissions
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      
      // Request media library permissions
      const mediaLibraryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      return cameraPermission.status === 'granted' && mediaLibraryPermission.status === 'granted';
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  /**
   * Pick image from camera
   */
  async pickFromCamera(options: ImageUploadOptions = {}): Promise<ImageUploadResult> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return {
          success: false,
          error: 'Camera and media library permissions are required',
        };
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options.allowsEditing ?? true,
        aspect: options.aspect ?? [1, 1],
        quality: options.quality ?? API_CONFIG.UPLOAD.COMPRESSION_QUALITY,
        base64: false,
      });

      if (result.canceled) {
        return {
          success: false,
          error: 'Image selection canceled',
        };
      }

      const asset = result.assets[0];
      if (!asset) {
        return {
          success: false,
          error: 'No image selected',
        };
      }

      return await this.uploadImage(asset.uri, asset.fileName || 'camera_image.jpg');
    } catch (error) {
      console.error('Error picking image from camera:', error);
      return {
        success: false,
        error: 'Failed to capture image',
      };
    }
  }

  /**
   * Pick image from gallery
   */
  async pickFromGallery(options: ImageUploadOptions = {}): Promise<ImageUploadResult> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return {
          success: false,
          error: 'Media library permission is required',
        };
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: options.allowsEditing ?? true,
        aspect: options.aspect ?? [1, 1],
        quality: options.quality ?? API_CONFIG.UPLOAD.COMPRESSION_QUALITY,
        base64: false,
      });

      if (result.canceled) {
        return {
          success: false,
          error: 'Image selection canceled',
        };
      }

      const asset = result.assets[0];
      if (!asset) {
        return {
          success: false,
          error: 'No image selected',
        };
      }

      return await this.uploadImage(asset.uri, asset.fileName || 'gallery_image.jpg');
    } catch (error) {
      console.error('Error picking image from gallery:', error);
      return {
        success: false,
        error: 'Failed to select image',
      };
    }
  }

  /**
   * Upload image to server
   */
  private async uploadImage(uri: string, filename: string): Promise<ImageUploadResult> {
    try {
      // Create FormData
      const formData = new FormData();
      
      // Add image file
      formData.append('image', {
        uri,
        type: 'image/jpeg',
        name: filename,
      } as any);

      // Upload to server
      const response = await apiPostUnwrapped<UploadedImage>('/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return {
        success: true,
        image: response,
      };
    } catch (error: any) {
      console.error('Error uploading image:', error);
      return {
        success: false,
        error: error.message || 'Failed to upload image',
      };
    }
  }

  /**
   * Show image picker options (camera or gallery)
   */
  async showImagePickerOptions(options: ImageUploadOptions = {}): Promise<ImageUploadResult> {
    return new Promise((resolve) => {
      // This would typically show an action sheet
      // For now, we'll default to gallery
      this.pickFromGallery(options).then(resolve);
    });
  }

  /**
   * Validate image file
   */
  private validateImage(uri: string, filename: string): { valid: boolean; error?: string } {
    // Check file size (this would need to be implemented with file system access)
    // For now, we'll assume the image picker handles size limits
    
    // Check file type
    const allowedTypes = API_CONFIG.UPLOAD.ALLOWED_TYPES;
    const fileExtension = filename.split('.').pop()?.toLowerCase();
    
    if (!fileExtension || !allowedTypes.includes(`image/${fileExtension}`)) {
      return {
        valid: false,
        error: 'Invalid file type. Please select a JPEG or PNG image.',
      };
    }

    return { valid: true };
  }

  /**
   * Compress image if needed
   */
  private async compressImage(uri: string, options: ImageUploadOptions): Promise<string> {
    // ImagePicker already handles compression with the quality parameter
    // Additional compression logic can be added here if needed
    return uri;
  }
}

// Export singleton instance
export const imageUploadService = new ImageUploadService();
export default imageUploadService;
