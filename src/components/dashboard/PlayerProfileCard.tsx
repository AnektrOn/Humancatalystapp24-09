import React, { useState } from 'react';
import { Camera, Star, Zap } from 'lucide-react';
import { uploadAvatar } from '../../utils/simpleDatabase';

interface PlayerProfileCardProps {
  userData: any;
  userStats: any;
  onRefresh: () => void;
}

export default function PlayerProfileCard({ userData, userStats, onRefresh }: PlayerProfileCardProps) {
  const [uploading, setUploading] = useState(false);

  // Extract data
  const profile = userData?.profile;
  const displayName = profile?.display_name || profile?.first_name || 'Learner';
  const avatarUrl = profile?.avatar_url;
  const title = userStats?.title || 'Novice';
  const level = userStats?.level || 1;
  const xp = userStats?.xp || 0;

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const success = await uploadAvatar(file);
      if (success) {
        onRefresh(); // Refresh dashboard data to show new avatar
      }
    } catch (error) {
      console.error('Avatar upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg h-full">
      <div className="flex flex-col h-full">
        {/* Profile Image */}
        <div className="relative mb-6 mx-auto">
          <div className="w-32 h-32 rounded-2xl overflow-hidden bg-gradient-to-br from-amber-100 to-orange-200 border-4 border-white shadow-lg">
            {avatarUrl ? (
              <img 
                src={avatarUrl} 
                alt={displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-4xl font-bold text-amber-600">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              </div>
            )}
          </div>
          
          {/* Upload Button */}
          <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-amber-600 transition-colors shadow-lg">
            <Camera className="w-4 h-4 text-white" />
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
          
          {uploading && (
            <div className="absolute inset-0 bg-black/20 rounded-2xl flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>

        {/* Profile Info */}
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-1">
            {displayName}
          </h3>
          <div className="flex items-center justify-center gap-2 text-amber-600 mb-2">
            <Star className="w-4 h-4" />
            <span className="text-sm font-medium">{title}</span>
          </div>
        </div>

        {/* Level & XP Info */}
        <div className="mt-auto">
          <div className="bg-amber-500 text-white rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Zap className="w-5 h-5" />
              <span className="text-sm font-medium">Level {level}</span>
            </div>
            <div className="text-2xl font-bold">
              {xp.toLocaleString()} XP
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
