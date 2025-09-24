import { supabase } from '@/integrations/supabase/client';
import { UnifiedProfileService } from './unifiedProfileService';

// ========================================
// AVATAR UPLOAD SERVICE
// ========================================
// Comprehensive avatar upload service with robust error handling
// Replaces all inconsistent avatar upload implementations

export interface AvatarUploadResult {
  success: boolean;
  avatarUrl?: string;
  error?: string;
  errorCode?: string;
}

export interface AvatarValidationResult {
  isValid: boolean;
  error?: string;
  errorCode?: string;
}

export interface AvatarUploadOptions {
  maxSizeBytes?: number;
  allowedTypes?: string[];
  quality?: number;
  resize?: {
    width: number;
    height: number;
  };
}

export class AvatarUploadService {
  // Default configuration
  private static readonly DEFAULT_OPTIONS: Required<AvatarUploadOptions> = {
    maxSizeBytes: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    quality: 0.8,
    resize: {
      width: 400,
      height: 400
    }
  };

  /**
   * Validate file before upload
   */
  static validateFile(file: File, options: AvatarUploadOptions = {}): AvatarValidationResult {
    const config = { ...this.DEFAULT_OPTIONS, ...options };

    // Check if file exists
    if (!file) {
      return {
        isValid: false,
        error: 'No file selected',
        errorCode: 'NO_FILE'
      };
    }

    // Check file type
    if (!config.allowedTypes.includes(file.type)) {
      return {
        isValid: false,
        error: `File type not supported. Allowed types: ${config.allowedTypes.join(', ')}`,
        errorCode: 'INVALID_TYPE'
      };
    }

    // Check file size
    if (file.size > config.maxSizeBytes) {
      const maxSizeMB = Math.round(config.maxSizeBytes / (1024 * 1024));
      return {
        isValid: false,
        error: `File too large. Maximum size: ${maxSizeMB}MB`,
        errorCode: 'FILE_TOO_LARGE'
      };
    }

    // Check if file is actually an image
    if (!file.type.startsWith('image/')) {
      return {
        isValid: false,
        error: 'File is not an image',
        errorCode: 'NOT_IMAGE'
      };
    }

    return { isValid: true };
  }

  /**
   * Process and optimize image file
   */
  private static async processImage(file: File, options: AvatarUploadOptions = {}): Promise<File> {
    const config = { ...this.DEFAULT_OPTIONS, ...options };

    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        try {
          // Calculate new dimensions maintaining aspect ratio
          let { width, height } = config.resize;
          const aspectRatio = img.width / img.height;

          if (aspectRatio > 1) {
            height = width / aspectRatio;
          } else {
            width = height * aspectRatio;
          }

          canvas.width = width;
          canvas.height = height;

          // Draw and compress image
          ctx?.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const processedFile = new File([blob], file.name, {
                  type: file.type,
                  lastModified: Date.now()
                });
                resolve(processedFile);
              } else {
                reject(new Error('Failed to process image'));
              }
            },
            file.type,
            config.quality
          );
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => {
        reject(new Error('Invalid image file'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Generate unique filename for avatar
   */
  private static generateFileName(userId: string, originalFile: File): string {
    const timestamp = Date.now();
    const fileExt = originalFile.name.split('.').pop() || 'jpg';
    return `${userId}/avatar-${timestamp}.${fileExt}`;
  }

  /**
   * Upload avatar with comprehensive error handling
   */
  static async uploadAvatar(
    file: File, 
    options: AvatarUploadOptions = {}
  ): Promise<AvatarUploadResult> {
    try {
      // Step 1: Validate file
      const validation = this.validateFile(file, options);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.error,
          errorCode: validation.errorCode
        };
      }

      // Step 2: Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        return {
          success: false,
          error: 'User not authenticated',
          errorCode: 'AUTH_ERROR'
        };
      }

      // Step 3: Process image (resize, compress)
      let processedFile: File;
      try {
        processedFile = await this.processImage(file, options);
      } catch (processError) {
        console.warn('Image processing failed, using original file:', processError);
        processedFile = file;
      }

      // Step 4: Generate filename
      const fileName = this.generateFileName(user.id, processedFile);

      // Step 5: Check if avatars bucket exists and is accessible
      try {
        const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
        if (bucketError) {
          throw new Error(`Storage access error: ${bucketError.message}`);
        }

        const avatarsBucket = buckets?.find(bucket => bucket.name === 'avatars');
        if (!avatarsBucket) {
          throw new Error('Avatars storage bucket not found');
        }
      } catch (bucketError) {
        return {
          success: false,
          error: 'Storage service unavailable',
          errorCode: 'STORAGE_ERROR'
        };
      }

      // Step 6: Upload file to storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, processedFile, {
          upsert: true,
          cacheControl: '3600',
          contentType: processedFile.type
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        
        // Handle specific upload errors
        if (uploadError.message.includes('quota')) {
          return {
            success: false,
            error: 'Storage quota exceeded',
            errorCode: 'QUOTA_EXCEEDED'
          };
        }
        
        if (uploadError.message.includes('permission')) {
          return {
            success: false,
            error: 'Permission denied',
            errorCode: 'PERMISSION_DENIED'
          };
        }

        return {
          success: false,
          error: `Upload failed: ${uploadError.message}`,
          errorCode: 'UPLOAD_ERROR'
        };
      }

      // Step 7: Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      if (!publicUrl) {
        return {
          success: false,
          error: 'Failed to generate public URL',
          errorCode: 'URL_ERROR'
        };
      }

      // Step 8: Update profile with new avatar URL
      const updateSuccess = await UnifiedProfileService.updateProfile(user.id, {
        avatar_url: publicUrl
      });

      if (!updateSuccess) {
        // If profile update fails, try to clean up the uploaded file
        try {
          await supabase.storage
            .from('avatars')
            .remove([fileName]);
        } catch (cleanupError) {
          console.error('Failed to cleanup uploaded file:', cleanupError);
        }

        return {
          success: false,
          error: 'Failed to update profile',
          errorCode: 'PROFILE_UPDATE_ERROR'
        };
      }

      return {
        success: true,
        avatarUrl: publicUrl
      };

    } catch (error) {
      console.error('Avatar upload error:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: `Upload failed: ${errorMessage}`,
        errorCode: 'UNKNOWN_ERROR'
      };
    }
  }

  /**
   * Delete avatar
   */
  static async deleteAvatar(): Promise<AvatarUploadResult> {
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        return {
          success: false,
          error: 'User not authenticated',
          errorCode: 'AUTH_ERROR'
        };
      }

      // Get current profile to find avatar URL
      const profile = await UnifiedProfileService.getProfile(user.id);
      if (!profile?.avatar_url) {
        return {
          success: false,
          error: 'No avatar to delete',
          errorCode: 'NO_AVATAR'
        };
      }

      // Extract filename from URL
      const urlParts = profile.avatar_url.split('/');
      const fileName = urlParts[urlParts.length - 1];
      const fullPath = `${user.id}/${fileName}`;

      // Delete from storage
      const { error: deleteError } = await supabase.storage
        .from('avatars')
        .remove([fullPath]);

      if (deleteError) {
        console.error('Delete error:', deleteError);
        // Continue with profile update even if storage delete fails
      }

      // Update profile to remove avatar URL
      const updateSuccess = await UnifiedProfileService.updateProfile(user.id, {
        avatar_url: null
      });

      if (!updateSuccess) {
        return {
          success: false,
          error: 'Failed to update profile',
          errorCode: 'PROFILE_UPDATE_ERROR'
        };
      }

      return {
        success: true
      };

    } catch (error) {
      console.error('Avatar delete error:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: `Delete failed: ${errorMessage}`,
        errorCode: 'UNKNOWN_ERROR'
      };
    }
  }

  /**
   * Get user-friendly error message
   */
  static getErrorMessage(errorCode: string): string {
    const errorMessages: Record<string, string> = {
      'NO_FILE': 'Please select a file to upload',
      'INVALID_TYPE': 'Please select a valid image file (JPEG, PNG, or WebP)',
      'FILE_TOO_LARGE': 'File is too large. Please select a smaller image',
      'NOT_IMAGE': 'Selected file is not an image',
      'AUTH_ERROR': 'Please log in to upload an avatar',
      'STORAGE_ERROR': 'Storage service is temporarily unavailable',
      'QUOTA_EXCEEDED': 'Storage quota exceeded. Please contact support',
      'PERMISSION_DENIED': 'Permission denied. Please try again',
      'UPLOAD_ERROR': 'Upload failed. Please try again',
      'URL_ERROR': 'Failed to generate image URL',
      'PROFILE_UPDATE_ERROR': 'Failed to update profile',
      'NO_AVATAR': 'No avatar to delete',
      'UNKNOWN_ERROR': 'An unexpected error occurred'
    };

    return errorMessages[errorCode] || 'An unknown error occurred';
  }

  /**
   * Check if storage is available
   */
  static async isStorageAvailable(): Promise<boolean> {
    try {
      const { data: buckets, error } = await supabase.storage.listBuckets();
      return !error && buckets?.some(bucket => bucket.name === 'avatars') || false;
    } catch {
      return false;
    }
  }

  /**
   * Get storage usage info
   */
  static async getStorageInfo(): Promise<{ used: number; limit: number; available: boolean }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { used: 0, limit: 0, available: false };
      }

      // List user's files to calculate usage
      const { data: files, error } = await supabase.storage
        .from('avatars')
        .list(user.id);

      if (error) {
        return { used: 0, limit: 0, available: false };
      }

      const used = files?.reduce((total, file) => total + (file.metadata?.size || 0), 0) || 0;
      const limit = 100 * 1024 * 1024; // 100MB limit (adjust as needed)

      return {
        used,
        limit,
        available: used < limit
      };
    } catch {
      return { used: 0, limit: 0, available: false };
    }
  }
}

export default AvatarUploadService;
