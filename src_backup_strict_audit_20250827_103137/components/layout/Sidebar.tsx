// src/components/layout/Sidebar.tsx
import React from 'react';
import { useDashboard } from '@/contexts/DashboardContext';
import { PlayerRankContextual } from '@/components/gamification/PlayerRankContextual';
import { 
  Home,
  Map,
  Target,
  Users,
  User,
  Settings,
  ChevronRight,
  MoreHorizontal,
  Camera
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Navigation items for the sidebar
const navigationItems = [
  { icon: Home, label: 'Dashboard', href: '/dashboard', active: true },
  { icon: Map, label: 'Stellar Nexus', href: '/stellar-nexus' },
  { icon: Target, label: 'Habit Tracker', href: '/habits' },
  { icon: Users, label: 'Community', href: '/community' },
  { icon: User, label: 'Profile', href: '/profile' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

interface SidebarProps {
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ className }) => {
  const { profile, progress, loading } = useDashboard();

  if (loading) {
    return (
      <div className={cn('lg:col-span-3 flex flex-col gap-6', className)}>
        <div className="animate-pulse bg-gray-200 rounded-2xl h-80" />
        <div className="animate-pulse bg-gray-200 rounded-2xl flex-grow" />
      </div>
    );
  }

  return (
    <div className={cn('lg:col-span-3 flex flex-col gap-6', className)}>
      {/* User Profile Card */}
      <div className="bg-zinc-900 rounded-2xl overflow-hidden relative shadow-lg h-80 group">
        <img 
          src={profile?.avatar_url || "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=1887&auto=format&fit=crop"} 
          alt={profile?.display_name || 'User'} 
          className="w-full h-full object-cover" 
        />
        
        {/* Upload Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <label className="cursor-pointer bg-white/20 backdrop-blur-sm rounded-full p-3 hover:bg-white/30 transition-colors">
            <Camera className="w-6 h-6 text-white" />
          </label>
        </div>
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
        <div className="absolute bottom-0 left-0 p-5 text-white">
          <h3 className="font-bold text-lg">
            {profile?.display_name || profile?.email?.split('@')[0] || 'Catalyst User'}
          </h3>
          <div className="mb-3">
            <PlayerRankContextual 
              variant="compact"
              className="text-white"
            />
          </div>
          <div className="bg-zinc-700/80 rounded-full px-4 py-1.5 inline-block backdrop-blur-sm">
            <span className="font-semibold text-sm">
              {(progress?.total_xp || 0).toLocaleString()} XP
            </span>
          </div>
        </div>
      </div>
      
      {/* Navigation Menu */}
      <div className="bg-white p-4 rounded-2xl shadow-sm flex-grow">
        <div className="space-y-2">
          <h4 className="font-semibold text-sm text-gray-600 mb-4">Navigation</h4>
          {navigationItems.map((item, index) => (
            <div 
              key={index} 
              className={cn(
                'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors',
                item.active 
                  ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                  : 'hover:bg-gray-50 text-gray-700'
              )}
            >
              <item.icon size={18} />
              <span className="font-medium text-sm flex-grow">{item.label}</span>
              <ChevronRight className="text-gray-400" size={16} />
            </div>
          ))}
          
          {/* Device Info Section */}
          <div className="pt-4 mt-4 border-t">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-semibold text-sm text-gray-600">Device</h4>
              <ChevronRight className="text-zinc-400" size={18} />
            </div>
            <div className="flex items-center gap-3 bg-zinc-50 p-2 rounded-lg">
              <div className="bg-zinc-200 p-2 rounded-lg">💻</div>
              <div className="flex-grow">
                <p className="font-medium text-sm">MacBook Air</p>
                <p className="text-xs text-zinc-500">Version M1</p>
              </div>
              <button className="text-zinc-400 hover:text-zinc-700">
                <MoreHorizontal size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
