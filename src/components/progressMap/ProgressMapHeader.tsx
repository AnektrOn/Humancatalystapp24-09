import React from 'react';
import { ArrowLeft, Menu, Search, Flame, Coins, MapPin, Users, ChevronRight, Home, Target, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '@/types/progressMap';

interface ProgressMapHeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showMiniMap: boolean;
  setShowMiniMap: (show: boolean) => void;
  showFriends: boolean;
  setShowFriends: (show: boolean) => void;
  showMobileMenu: boolean;
  setShowMobileMenu: (show: boolean) => void;
  showAchievements: boolean;
  setShowAchievements: (show: boolean) => void;
  zoomLevel: number;
  handleZoomIn: () => void;
  handleZoomOut: () => void;
  streak: number;
  currency: number;
  breadcrumbs: Breadcrumb[];
}

export const ProgressMapHeader: React.FC<ProgressMapHeaderProps> = ({
  searchQuery,
  setSearchQuery,
  showMiniMap,
  setShowMiniMap,
  showFriends,
  setShowFriends,
  showMobileMenu,
  setShowMobileMenu,
  showAchievements,
  setShowAchievements,
  zoomLevel,
  handleZoomIn,
  handleZoomOut,
  streak,
  currency,
  breadcrumbs
}) => {
  return (
    <div className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-200">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-4">
          {/* Mobile Menu Toggle */}
          <Sheet open={showMobileMenu} onOpenChange={setShowMobileMenu}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="md:hidden">
                <Menu className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80">
              <div className="space-y-6 py-4">
                <h2 className="text-lg font-bold">Navigation</h2>
                
                {/* Search */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Search Lessons</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input 
                      placeholder="Search lessons..." 
                      value={searchQuery} 
                      onChange={e => setSearchQuery(e.target.value)} 
                      className="pl-10" 
                    />
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Quick Actions</label>
                  <div className="space-y-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setShowMiniMap(!showMiniMap)} 
                      className="w-full justify-start"
                    >
                      <MapPin className="w-4 h-4 mr-2" />
                      {showMiniMap ? 'Hide' : 'Show'} Mini Map
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setShowAchievements(!showAchievements)} 
                      className="w-full justify-start"
                    >
                      <Target className="w-4 h-4 mr-2" />
                      Challenges
                    </Button>
                  </div>
                </div>

                {/* Navigation Links */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Navigate</label>
                  <div className="space-y-1">
                    <Button variant="ghost" size="sm" asChild className="w-full justify-start">
                      <Link to="/"><Home className="w-4 h-4 mr-2" />Dashboard</Link>
                    </Button>
                    <Button variant="ghost" size="sm" asChild className="w-full justify-start">
                      <Link to="/habits"><Target className="w-4 h-4 mr-2" />Habits</Link>
                    </Button>
                    <Button variant="ghost" size="sm" asChild className="w-full justify-start">
                      <Link to="/analytics"><BarChart3 className="w-4 h-4 mr-2" />Analytics</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <Button variant="ghost" size="sm" asChild className="hidden md:flex">
            <Link to="/">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          
          <div className="w-10 h-10 rounded-lg overflow-hidden">
            <img 
              src="/lovable-uploads/bea19505-3250-47bc-be91-a95e67fa4df2.png" 
              alt="Human Catalyst Beacon" 
              className="w-full h-full object-cover" 
            />
          </div>
          
          <div>
            <h1 className="text-lg font-bold text-gray-800">Progress Map</h1>
            <p className="text-sm text-gray-600">Your learning journey</p>
          </div>
        </div>

        {/* Desktop Controls */}
        <div className="hidden md:flex items-center gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input 
              placeholder="Search lessons..." 
              value={searchQuery} 
              onChange={e => setSearchQuery(e.target.value)} 
              className="pl-10 w-48" 
            />
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <Button variant="ghost" size="sm" onClick={handleZoomOut}>-</Button>
            <span className="text-xs px-2">{Math.round(zoomLevel * 100)}%</span>
            <Button variant="ghost" size="sm" onClick={handleZoomIn}>+</Button>
          </div>

          {/* Streak */}
          <div className="flex items-center gap-2 px-3 py-2 bg-orange-100 rounded-full">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-bold text-orange-600">{streak}</span>
          </div>

          {/* Currency */}
          <div className="flex items-center gap-2 px-3 py-2 bg-blue-100 rounded-full">
            <Coins className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-bold text-blue-600">{currency.toLocaleString()}</span>
          </div>

          {/* Action Buttons */}
          <Button variant="outline" size="sm" onClick={() => setShowMiniMap(!showMiniMap)}>
            <MapPin className="w-4 h-4" />
          </Button>
          
          <Button variant="outline" size="sm" onClick={() => setShowFriends(!showFriends)}>
            <Users className="w-4 h-4" />
          </Button>
        </div>

        {/* Mobile Stats */}
        <div className="flex md:hidden items-center gap-2">
          <div className="flex items-center gap-1 px-2 py-1 bg-orange-100 rounded-full">
            <Flame className="w-3 h-3 text-orange-500" />
            <span className="text-xs font-bold text-orange-600">{streak}</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 rounded-full">
            <Coins className="w-3 h-3 text-blue-500" />
            <span className="text-xs font-bold text-blue-600">{currency.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Breadcrumb Navigation */}
      {breadcrumbs.length > 0 && (
        <div className="px-4 pb-2 border-t border-gray-100">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            {breadcrumbs.map((crumb, index) => (
              <div key={index} className="flex items-center gap-2">
                {index > 0 && <ChevronRight className="w-4 h-4" />}
                <span className={index === breadcrumbs.length - 1 ? "font-semibold text-gray-800" : "hover:text-gray-800"}>
                  {crumb.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};