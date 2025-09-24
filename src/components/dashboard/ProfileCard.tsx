import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { UnifiedProfileService, type ProfileData } from '@/services/unifiedProfileService';

interface ProfileCardData {
  display_name: string;
  title: string;
  level: number;
  total_xp: number;
  dashboard_image_url: string | null;
  avatar_url: string | null;
}

// Level thresholds data (from the JSON you provided)
const LEVEL_THRESHOLDS = [
  { level: 0, title: "Uninitiated", xp_threshold: 0 },
  { level: 1, title: "Spark of Inquiry", xp_threshold: 1000 },
  { level: 2, title: "Seeker of Fragments", xp_threshold: 2500 },
  { level: 3, title: "Mindful Observer", xp_threshold: 4500 },
  { level: 4, title: "Newborn Awakened", xp_threshold: 7000 },
  { level: 5, title: "Stellar Apprentice", xp_threshold: 10000 },
  { level: 6, title: "Acolyte of Insight", xp_threshold: 13500 },
  { level: 7, title: "Thought Collector", xp_threshold: 17500 },
  { level: 8, title: "Habit Architect", xp_threshold: 22000 },
  { level: 9, title: "Pattern Weaver", xp_threshold: 27000 },
  { level: 10, title: "Nexus Initiate", xp_threshold: 33000 },
  { level: 11, title: "Thought Catalyst", xp_threshold: 40000 },
  { level: 12, title: "Mind Sculptor", xp_threshold: 48000 },
  { level: 13, title: "Stellar Cartographer", xp_threshold: 57000 },
  { level: 14, title: "Knowledge Engineer", xp_threshold: 67000 },
  { level: 15, title: "Guardian of Lore", xp_threshold: 78000 },
  { level: 16, title: "Will Shaper", xp_threshold: 90000 },
  { level: 17, title: "Reality Prober", xp_threshold: 103000 },
  { level: 18, title: "Insight Forger", xp_threshold: 117000 },
  { level: 19, title: "Nexus Adept", xp_threshold: 132000 },
  { level: 20, title: "Cosmic Shaper", xp_threshold: 150000 },
  // Add more levels as needed...
];

// Function to calculate level and title from total XP
const calculateLevelAndTitle = (totalXp: number): { level: number; title: string } => {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalXp >= LEVEL_THRESHOLDS[i].xp_threshold) {
      return {
        level: LEVEL_THRESHOLDS[i].level,
        title: LEVEL_THRESHOLDS[i].title
      };
    }
  }
  return { level: 0, title: "Uninitiated" };
};

export const ProfileCard: React.FC = () => {
  const [data, setData] = useState<ProfileCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        console.error('User error:', userError);
        setError('User not authenticated');
        return;
      }

      // Get profile data using unified service
      const profileData = await UnifiedProfileService.getProfile(user.id);

      console.log('🔍 ProfileCard - Raw profile data from database:', profileData);

      // Get user progress data (the real XP data)
      const { data: progressData, error: progressError } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user.id)
        .single();

      console.log('🔍 ProfileCard - Raw progress data from database:', progressData);

      if (!profileData) {
        console.error('Profile not found');
        // Use fallback data
        setData({
          display_name: 'User',
          title: 'Uninitiated',
          level: 0,
          total_xp: 0,
          dashboard_image_url: null,
          avatar_url: null,
        });
        return;
      }

      // Use XP data from user_progress table (the real data)
      const totalXp = progressData?.total_xp || 0;
      const currentLevel = progressData?.current_level || 1;
      const { level, title } = calculateLevelAndTitle(totalXp);

      const processedData = {
        display_name: profileData.display_name || 'User',
        title: title,
        level: currentLevel, // Use the level from user_progress
        total_xp: totalXp, // Use XP from user_progress
        dashboard_image_url: (profileData as any)?.dashboard_image_url || null,
        avatar_url: profileData.avatar_url,
      };

      console.log('🔍 ProfileCard - Processed data being set:', processedData);
      setData(processedData);
    } catch (err) {
      console.error('Error in fetchProfileData:', err);
      setError('Failed to load profile data');
      
      // Set fallback data on error
      setData({
        display_name: 'User',
        title: 'Uninitiated',
        level: 0,
        total_xp: 0,
        dashboard_image_url: null,
        avatar_url: null,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setError(null);

      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        setError('User not authenticated');
        return;
      }

      // Convert image to base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const base64Data = e.target?.result as string;
          
          // Update the profile with the new image (using type assertion)
          const { error: updateError } = await supabase
            .from('profiles')
            .update({ dashboard_image_url: base64Data } as any)
            .eq('id', user.id);

          if (updateError) {
            console.error('Update error:', updateError);
            setError('Failed to update profile image');
            return;
          }

          // Refresh profile data
          await fetchProfileData();
        } catch (err) {
          console.error('Error processing image:', err);
          setError('Failed to process image');
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Error uploading image:', err);
      setError('Failed to upload image');
      setUploading(false);
    }
  };

  const formatXP = (xp: number): string => {
    if (xp >= 1000000) {
      return `${(xp / 1000000).toFixed(1)}M`;
    }
    if (xp >= 1000) {
      return `${(xp / 1000).toFixed(1)}K`;
    }
    return xp.toString();
  };

  const getLevelColor = (level: number): string => {
    if (level >= 40) return 'text-purple-600';
    if (level >= 30) return 'text-blue-600';
    if (level >= 20) return 'text-green-600';
    if (level >= 10) return 'text-yellow-600';
    return 'text-muted-foreground';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="space-y-4">
          <div className="h-48 bg-gray-200 rounded-lg animate-pulse"></div>
          <div className="space-y-2">
            <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-center text-muted-foreground">
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  // Debug logging for render
  console.log('🔍 ProfileCard - Rendering with data:', data);

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden h-full">
      {/* Background Image - Made Taller */}
      <div 
        className="relative h-96 bg-gradient-to-br from-blue-50 to-purple-50"
        style={{
          backgroundImage: data.dashboard_image_url ? `url(${data.dashboard_image_url})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Upload Button */}
        <div className="absolute top-4 right-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="bg-card/80 hover:bg-card text-foreground px-3 py-1 rounded-full text-sm font-medium transition-colors disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : 'Upload Image'}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="absolute top-4 left-4 bg-red-100 text-red-700 px-3 py-1 rounded text-sm">
            {error}
          </div>
        )}

        {/* Profile Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-8">
          <div className="flex items-end space-x-6">
            {/* Avatar - Made Larger */}
            <div className="w-20 h-20 rounded-full bg-white/20 border-2 border-white/30 flex items-center justify-center">
              {data.avatar_url ? (
                <img 
                  src={data.avatar_url} 
                  alt="Avatar" 
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="text-white text-2xl font-semibold">
                  {data.display_name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* User Info - Enhanced */}
            <div className="flex-1 text-white">
              <h2 className="text-2xl font-bold mb-1">{data.display_name}</h2>
              <p className="text-white/80 text-lg mb-2">{data.title}</p>
              <div className="flex items-center space-x-3">
                <span className={`text-lg font-semibold ${getLevelColor(data.level)} bg-white/20 px-3 py-1 rounded-full`}>
                  Level {data.level}
                </span>
                <span className="text-white/60">•</span>
                <span className="text-white/90 text-lg font-medium">
                  {formatXP(data.total_xp)} XP
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
