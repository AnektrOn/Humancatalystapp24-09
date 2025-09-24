// src/components/gamification/PlayerRankCard.tsx
import React, { useState, useRef } from 'react';
import { useDashboard } from '../../contexts/DashboardContext';
import { calculateLevelFromXp } from '../../utils/levelUtils';
import { Camera, Upload, X, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { validateAvatarFile, rateLimiter, handleError } from '@/utils/validation';

const PlayerRankCardComponent = () => {
  const { profile, progress, loading } = useDashboard();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  if (loading || !profile || !progress) {
    return (
      <div className="bg-zinc-900 rounded-2xl overflow-hidden relative shadow-lg h-80 animate-pulse">
        <div className="w-full h-full bg-gray-600" />
        <div className="absolute bottom-0 left-0 p-5">
          <div className="h-6 bg-gray-500 rounded w-32 mb-2" />
          <div className="h-4 bg-gray-500 rounded w-24 mb-3" />
          <div className="h-6 bg-gray-500 rounded w-20" />
        </div>
      </div>
    );
  }

  const totalXp = progress.total_xp || 0;
  const currentLevel = calculateLevelFromXp(totalXp);
  // Use username if available, otherwise fall back to display_name or email
  const username = (profile as any).username || profile.display_name || profile.email?.split('@')[0] || 'Catalyst User';

  const handleAvatarClick = () => {
    setIsUploadModalOpen(true);
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Rate limiting check
    const userId = profile?.id || 'anonymous';
    if (!rateLimiter.isAllowed(`avatar-upload-${userId}`, 3, 60000)) { // 3 uploads per minute
      toast({
        title: "Too many uploads",
        description: "Please wait before uploading another image.",
        variant: "destructive"
      });
      return;
    }

    // Validate file with enhanced security
    const validation = validateAvatarFile(file);
    if (!validation.valid) {
      toast({
        title: "Upload failed",
        description: validation.error,
        variant: "destructive"
      });
      return;
    }

    await uploadAvatar(file);
  };

  const uploadAvatar = async (file: File) => {
    setIsUploading(true);
    
    try {
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('User not authenticated');
      }

      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/avatar.${fileExt}`;

      // Upload file to Supabase storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, {
          upsert: true,
          cacheControl: '3600'
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update user profile with new avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: urlData.publicUrl })
        .eq('id', user.id);

      if (updateError) {
        throw updateError;
      }

      toast({
        title: "Avatar updated!",
        description: "Your profile picture has been successfully updated.",
        variant: "default"
      });

      // Close modal and reset file input
      setIsUploadModalOpen(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Refresh the page to show new avatar
      window.location.reload();

    } catch (error) {
      handleError(error, 'Avatar upload');
      toast({
        title: "Upload failed",
        description: "Failed to upload avatar. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <div className="player-card bg-zinc-900 rounded-2xl overflow-hidden relative shadow-lg h-80 group">
        {/* Avatar image */}
        <img 
          src={profile.avatar_url || "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=1887&auto=format&fit=crop"} 
          alt={username} 
          className="w-full h-full object-cover" 
        />
        
        {/* Upload Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <button 
            onClick={handleAvatarClick}
            className="cursor-pointer bg-white/20 backdrop-blur-sm rounded-full p-3 hover:bg-white/30 transition-colors"
          >
            <Camera className="w-6 h-6 text-white" />
          </button>
        </div>
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
        
        <div className="player-info absolute bottom-0 left-0 p-5 text-white">
          <h3 className="font-bold text-lg">{username}</h3>
          <p className="text-sm font-medium text-white/90 mb-3">
            Lvl {currentLevel.level} {currentLevel.title}
          </p>
          <div className="bg-zinc-700/80 rounded-full px-4 py-1.5 inline-block backdrop-blur-sm">
            <span className="font-semibold text-sm">
              {totalXp.toLocaleString()} XP
            </span>
          </div>
        </div>
      </div>

      {/* Avatar Upload Modal */}
      <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Update Profile Picture
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">
                Choose a new profile picture. Supported formats: JPEG, PNG, GIF, WebP (max 5MB)
              </p>
              
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-gray-400 transition-colors">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                
                <div className="text-center">
                  <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">
                    Click to select an image
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      'Select Image'
                    )}
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setIsUploadModalOpen(false)}
                disabled={isUploading}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export const PlayerRankCard = React.memo(PlayerRankCardComponent);
