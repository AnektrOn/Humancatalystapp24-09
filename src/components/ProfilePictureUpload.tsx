import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Upload, User, Trash2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { AvatarUploadService, type AvatarUploadResult } from '@/services/avatarUploadService';

interface ProfilePictureUploadProps {
  currentAvatarUrl?: string;
  onAvatarUpdate: (avatarUrl: string) => void;
  disabled?: boolean;
}

export const ProfilePictureUpload: React.FC<ProfilePictureUploadProps> = ({
  currentAvatarUrl,
  onAvatarUpdate,
  disabled = false
}) => {
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check storage availability on mount
  useEffect(() => {
    const checkStorage = async () => {
      const available = await AvatarUploadService.isStorageAvailable();
      setStorageAvailable(available);
      if (!available) {
        setError('Avatar storage is currently unavailable');
      }
    };
    checkStorage();
  }, []);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Clear previous errors
    setError(null);

    // Check if storage is available
    if (!storageAvailable) {
      toast.error('Avatar storage is currently unavailable');
      return;
    }

    setUploading(true);

    try {
      const result: AvatarUploadResult = await AvatarUploadService.uploadAvatar(file);

      if (result.success && result.avatarUrl) {
        onAvatarUpdate(result.avatarUrl);
        toast.success('Profile picture updated successfully!');
      } else {
        const errorMessage = result.errorCode 
          ? AvatarUploadService.getErrorMessage(result.errorCode)
          : result.error || 'Upload failed';
        
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error('Unexpected error during upload:', error);
      const errorMessage = 'An unexpected error occurred during upload';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteAvatar = async () => {
    if (!currentAvatarUrl) return;

    setDeleting(true);
    setError(null);

    try {
      const result: AvatarUploadResult = await AvatarUploadService.deleteAvatar();

      if (result.success) {
        onAvatarUpdate('');
        toast.success('Profile picture removed successfully!');
      } else {
        const errorMessage = result.errorCode 
          ? AvatarUploadService.getErrorMessage(result.errorCode)
          : result.error || 'Delete failed';
        
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error('Unexpected error during delete:', error);
      const errorMessage = 'An unexpected error occurred during deletion';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Error Display */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Avatar Display */}
      <div className="relative">
        <Avatar className="w-24 h-24">
          <AvatarImage src={currentAvatarUrl} />
          <AvatarFallback>
            <User className="w-12 h-12" />
          </AvatarFallback>
        </Avatar>
        
        {/* Upload Progress Indicator */}
        {(uploading || deleting) && (
          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
          </div>
        )}
      </div>
      
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      {/* Action Buttons */}
      <div className="flex flex-col gap-2 w-full">
        <Button
          onClick={handleUploadClick}
          disabled={uploading || deleting || disabled || !storageAvailable}
          variant="outline"
          className="gap-2"
        >
          <Upload className="w-4 h-4" />
          {uploading ? 'Uploading...' : 'Upload Photo'}
        </Button>
        
        {currentAvatarUrl && (
          <Button
            onClick={handleDeleteAvatar}
            disabled={uploading || deleting || disabled}
            variant="destructive"
            size="sm"
            className="gap-2"
          >
            <Trash2 className="w-4 h-4" />
            {deleting ? 'Removing...' : 'Remove Photo'}
          </Button>
        )}
      </div>
      
      {/* Help Text */}
      <div className="text-sm text-muted-foreground text-center space-y-1">
        <p>Recommended: Square image, at least 200x200px</p>
        <p>Max file size: 5MB</p>
        <p>Supported formats: JPEG, PNG, WebP</p>
        {!storageAvailable && (
          <p className="text-red-600 font-medium">Storage temporarily unavailable</p>
        )}
      </div>
    </div>
  );
};