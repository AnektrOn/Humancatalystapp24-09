import React, { useState } from 'react';
import { Heart, Star, Flag, Info, Lock, Upload, User, Calendar, MapPin, Music, Play, Pause, SkipBack, SkipForward } from 'lucide-react';

interface ProfileWidgetProps {
  size: string;
  dashboardData: any;
  img?: string;
  onUpload?: (img: string) => void;
}

// User Profile Widget - shows user information like in the image
export const UserProfileWidget: React.FC<ProfileWidgetProps> = ({ size, dashboardData }) => {
  const [isEditing, setIsEditing] = useState(false);
  
  // Mock user data (replace with real data from dashboardData)
  const userData = {
    name: "Jazzlyn Agatha Trisha",
    birthday: "16 February 2011",
    hometown: "Jakarta, Indonesia",
    yearsActive: "2023-Present",
    tags: ["Singer", "Idol", "J-Pop"]
  };

  const isLarge = size.includes('3') || size.includes('4');

  return (
    <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 text-white rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold">User Profile</h3>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className="p-1 hover:bg-gray-700 rounded"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <User className="w-4 h-4 text-blue-400" />
          <span className="text-sm font-medium">{userData.name}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-pink-400" />
          <span className="text-sm">Birthday: {userData.birthday}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-green-400" />
          <span className="text-sm">Hometown: {userData.hometown}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-yellow-400" />
          <span className="text-sm">Years Active: {userData.yearsActive}</span>
        </div>
        
        {isLarge && (
          <div className="mt-4">
            <div className="flex flex-wrap gap-2">
              {userData.tags.map((tag, index) => (
                <span 
                  key={index}
                  className="px-2 py-1 bg-blue-600 text-white text-xs rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Social Stats Widget - shows likes, stars, flags like in the image
export const SocialStatsWidget: React.FC<ProfileWidgetProps> = ({ size }) => {
  const stats = [
    { icon: <Heart className="w-5 h-5 text-pink-400" />, value: "9977", label: "Likes" },
    { icon: <Star className="w-5 h-5 text-yellow-400" />, value: "7523", label: "Stars" },
    { icon: <Flag className="w-5 h-5 text-blue-400" />, value: "4644", label: "Flags" }
  ];

  const isLarge = size.includes('3') || size.includes('4');

  return (
    <div className="w-full h-full bg-gradient-to-br from-brown-800 to-brown-900 text-white rounded-lg p-4">
      <div className="text-center mb-4">
        <h3 className="text-xl font-bold mb-2">JAZZLYN TRISHA</h3>
        <div className="w-6 h-6 bg-pink-500 rounded-full mx-auto flex items-center justify-center">
          <span className="text-white text-xs font-bold">X</span>
        </div>
      </div>
      
      <div className="space-y-3">
        {stats.map((stat, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {stat.icon}
              <span className="text-sm">{stat.label}</span>
            </div>
            <span className="text-lg font-bold">{stat.value}</span>
          </div>
        ))}
      </div>
      
      {isLarge && (
        <div className="mt-4 pt-3 border-t border-gray-600">
          <div className="text-center text-sm text-gray-300">
            Total Engagement: 22,144
          </div>
        </div>
      )}
    </div>
  );
};

// Profile Picture Widget - large image display like in the image
export const ProfilePictureWidget: React.FC<ProfileWidgetProps> = ({ size, img, onUpload }) => {
  const [isUploading, setIsUploading] = useState(false);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !onUpload) return;

    setIsUploading(true);
    try {
      // Mock upload - replace with real upload logic
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onUpload(result);
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Upload error:', error);
      setIsUploading(false);
    }
  };

  const isLarge = size.includes('4') || size.includes('6') || size.includes('8');

  return (
    <div className="w-full h-full bg-white dark:bg-gray-800 rounded-lg overflow-hidden relative group">
      {img ? (
        <div className="w-full h-full relative">
          <img 
            src={img} 
            alt="Profile" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
            <label className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer">
              <div className="bg-white dark:bg-gray-800 p-2 rounded-full shadow-lg">
                <Upload className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={isUploading}
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-700">
          <Upload className="w-12 h-12 text-gray-400 mb-4" />
          <p className="text-gray-500 dark:text-gray-400 text-center mb-4">
            {isLarge ? 'Upload a large profile picture' : 'Upload profile picture'}
          </p>
          <label className="cursor-pointer">
            <div className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors">
              {isUploading ? 'Uploading...' : 'Choose Image'}
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              disabled={isUploading}
            />
          </label>
        </div>
      )}
    </div>
  );
};

// Media Player Widget - like the one in the image
export const MediaPlayerWidget: React.FC<ProfileWidgetProps> = ({ size }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(35);

  const isLarge = size.includes('3') || size.includes('4');

  return (
    <div className="w-full h-full bg-gray-100 dark:bg-gray-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Media</h3>
        <Music className="w-5 h-5 text-gray-600 dark:text-gray-400" />
      </div>
      
      <div className="space-y-4">
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
          <div 
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        {/* Controls */}
        <div className="flex items-center justify-center space-x-4">
          <button className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors">
            <SkipBack className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-3 bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-colors"
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          </button>
          
          <button className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors">
            <SkipForward className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
        
        {isLarge && (
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">Now Playing</p>
            <p className="text-lg font-medium text-gray-900 dark:text-white">Next: The Null</p>
          </div>
        )}
      </div>
    </div>
  );
};

// User Info Widget - detailed user information
export const UserInfoWidget: React.FC<ProfileWidgetProps> = ({ size, dashboardData }) => {
  const isLarge = size.includes('3') || size.includes('4');

  return (
    <div className="w-full h-full bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">User Information</h3>
        <Info className="w-5 h-5 text-gray-400" />
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">Real Name:</span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">Jazzlyn Agatha Trisha</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">Birthday:</span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">16 February 2011</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">Hometown:</span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">Jakarta, Indonesia</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">Years Active:</span>
          <span className="text-sm font-medium text-gray-900 dark:text-white">2023-Present</span>
        </div>
        
        {isLarge && (
          <>
            <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Tags:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {["Singer", "Idol", "J-Pop"].map((tag, index) => (
                  <span 
                    key={index}
                    className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            
            <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <Lock className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-500 dark:text-gray-400">Profile information is private</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}; 