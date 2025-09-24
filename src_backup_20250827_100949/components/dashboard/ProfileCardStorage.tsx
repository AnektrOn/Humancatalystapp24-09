import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Upload, 
  Camera, 
  User, 
  Star,
  TrendingUp,
  Crown
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ProfileCardData {
  display_name: string;
  title: string;
  level: number;
  total_xp: number;
  dashboard_image_url: string | null;
  avatar_url: string | null;
}

export const ProfileCardStorage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<ProfileCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user?.id) {
      fetchProfileData();
    }
  }, [user?.id]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: result, error } = await supabase.rpc('get_dashboard_header_data', {
        user_uuid: user!.id
      });

      if (error) {
        console.error('Error fetching profile data:', error);
        setError('Failed to load profile data');
        return;
      }

      setData(result.user_profile);
    } catch (err) {
      console.error('Error in fetchProfileData:', err);
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user?.id) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file (JPEG, PNG, etc.)",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB",
        variant: "destructive",
      });
      return;
    }

    try {
      setUploading(true);

      // Create a unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('dashboard_backgrounds')
        .upload(filePath, file);

      if (uploadError) {
        console.error('Upload error:', uploadError);
        toast({
          title: "Upload failed",
          description: uploadError.message || "Failed to upload image. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Get the public URL
      const { data: { publicUrl } } = supabase.storage
        .from('dashboard_backgrounds')
        .getPublicUrl(filePath);

      // Update profile with new image URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ dashboard_image_url: publicUrl })
        .eq('id', user.id);

      if (updateError) {
        console.error('Update error:', updateError);
        toast({
          title: "Update failed",
          description: "Failed to update profile. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Refresh profile data
      await fetchProfileData();

      toast({
        title: "Success!",
        description: "Dashboard background updated successfully.",
      });

    } catch (err) {
      console.error('Error in handleImageUpload:', err);
      toast({
        title: "Upload failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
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
    if (level >= 30) return 'text-red-600';
    if (level >= 20) return 'text-orange-600';
    if (level >= 10) return 'text-blue-600';
    return 'text-green-600';
  };

  if (loading) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6">
          <div className="h-48 bg-gray-200 rounded-lg animate-pulse mb-4"></div>
          <div className="space-y-2">
            <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6">
          <div className="text-red-500 text-center">
            {error}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <Card className="w-full max-w-md mx-auto overflow-hidden">
      <CardContent className="p-0">
        {/* Background Image */}
        <div className="relative h-48 bg-gradient-to-br from-amber-50 to-amber-100">
          {data.dashboard_image_url ? (
            <img
              src={data.dashboard_image_url}
              alt="Dashboard background"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center">
              <Camera className="h-12 w-12 text-amber-400" />
            </div>
          )}
          
          {/* Upload Button Overlay */}
          <div className="absolute top-2 right-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="bg-white/80 hover:bg-white/90 text-gray-700"
            >
              {uploading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-700"></div>
              ) : (
                <Upload className="h-4 w-4" />
              )}
            </Button>
            <Input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* Profile Info Overlay */}
        <div className="relative -mt-16 px-6 pb-6">
          {/* Avatar */}
          <div className="flex items-end space-x-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center border-4 border-white shadow-lg">
              {data.avatar_url ? (
                <img
                  src={data.avatar_url}
                  alt={data.display_name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="h-10 w-10 text-white" />
              )}
            </div>
            
            {/* Level Badge */}
            <div className="flex-1">
              <Badge 
                variant="secondary" 
                className={`${getLevelColor(data.level)} bg-white/90 border-2 border-white shadow-sm`}
              >
                <Star className="h-3 w-3 mr-1" />
                Level {data.level}
              </Badge>
            </div>
          </div>

          {/* Name and Title */}
          <div className="mt-4 space-y-1">
            <h3 className="text-xl font-bold text-gray-900">
              {data.display_name}
            </h3>
            <p className="text-sm text-gray-600">
              {data.title}
            </p>
          </div>

          {/* XP Display */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span className="text-sm text-gray-600">Total XP</span>
            </div>
            <div className="flex items-center space-x-1">
              <Crown className="h-4 w-4 text-yellow-500" />
              <span className="font-semibold text-gray-900">
                {formatXP(data.total_xp)}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
