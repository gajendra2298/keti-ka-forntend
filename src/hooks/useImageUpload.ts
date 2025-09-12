/**
 * Image Upload Hook
 * Provides easy integration of image upload functionality in React components
 */

import { useState, useCallback } from 'react';
import { Alert, ActionSheetIOS, Platform } from 'react-native';
import { imageUploadService, ImageUploadOptions, ImageUploadResult, UploadedImage } from '../services/imageUpload.service';

interface UseImageUploadOptions {
  onSuccess?: (image: UploadedImage) => void;
  onError?: (error: string) => void;
  showImagePickerOptions?: boolean;
}

interface UseImageUploadReturn {
  isUploading: boolean;
  uploadFromCamera: (options?: ImageUploadOptions) => Promise<ImageUploadResult>;
  uploadFromGallery: (options?: ImageUploadOptions) => Promise<ImageUploadResult>;
  showImagePicker: (options?: ImageUploadOptions) => Promise<ImageUploadResult>;
  uploadImage: (uri: string, filename: string) => Promise<ImageUploadResult>;
}

export function useImageUpload(hookOptions: UseImageUploadOptions = {}): UseImageUploadReturn {
  const [isUploading, setIsUploading] = useState(false);
  const { onSuccess, onError, showImagePickerOptions = true } = hookOptions;

  const handleResult = useCallback((result: ImageUploadResult) => {
    setIsUploading(false);
    
    if (result.success && result.image) {
      onSuccess?.(result.image);
    } else if (result.error) {
      onError?.(result.error);
    }
    
    return result;
  }, [onSuccess, onError]);

  const uploadFromCamera = useCallback(async (options: ImageUploadOptions = {}): Promise<ImageUploadResult> => {
    setIsUploading(true);
    
    try {
      const result = await imageUploadService.pickFromCamera(options);
      return handleResult(result);
    } catch (error) {
      const errorResult = {
        success: false,
        error: 'Failed to capture image from camera',
      };
      return handleResult(errorResult);
    }
  }, [handleResult]);

  const uploadFromGallery = useCallback(async (options: ImageUploadOptions = {}): Promise<ImageUploadResult> => {
    setIsUploading(true);
    
    try {
      const result = await imageUploadService.pickFromGallery(options);
      return handleResult(result);
    } catch (error) {
      const errorResult = {
        success: false,
        error: 'Failed to select image from gallery',
      };
      return handleResult(errorResult);
    }
  }, [handleResult]);

  const showImagePicker = useCallback(async (options: ImageUploadOptions = {}): Promise<ImageUploadResult> => {
    if (!showImagePickerOptions) {
      // Default to gallery if no options should be shown
      return uploadFromGallery(options);
    }

    return new Promise((resolve) => {
      if (Platform.OS === 'ios') {
        ActionSheetIOS.showActionSheetWithOptions(
          {
            options: ['Cancel', 'Take Photo', 'Choose from Library'],
            cancelButtonIndex: 0,
            title: 'Select Image',
          },
          (buttonIndex) => {
            switch (buttonIndex) {
              case 1:
                uploadFromCamera(options).then(resolve);
                break;
              case 2:
                uploadFromGallery(options).then(resolve);
                break;
              default:
                resolve({
                  success: false,
                  error: 'Image selection canceled',
                });
            }
          }
        );
      } else {
        // For Android, show an alert with options
        Alert.alert(
          'Select Image',
          'Choose an option',
          [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve({ success: false, error: 'Canceled' }) },
            { text: 'Camera', onPress: () => uploadFromCamera(options).then(resolve) },
            { text: 'Gallery', onPress: () => uploadFromGallery(options).then(resolve) },
          ]
        );
      }
    });
  }, [showImagePickerOptions, uploadFromCamera, uploadFromGallery]);

  const uploadImage = useCallback(async (uri: string, filename: string): Promise<ImageUploadResult> => {
    setIsUploading(true);
    
    try {
      // This would use the private uploadImage method from the service
      // For now, we'll simulate the upload
      const result = await imageUploadService.pickFromGallery();
      return handleResult(result);
    } catch (error) {
      const errorResult = {
        success: false,
        error: 'Failed to upload image',
      };
      return handleResult(errorResult);
    }
  }, [handleResult]);

  return {
    isUploading,
    uploadFromCamera,
    uploadFromGallery,
    showImagePicker,
    uploadImage,
  };
}
