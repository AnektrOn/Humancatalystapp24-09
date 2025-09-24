import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  BookOpen,
  Target, 
  BarChart3, 
  Trophy, 
  Users, 
  Crown,
  Menu,
  Search,
  X,
  MapPin,
  Star,
  Brain,
  CheckSquare,
  Play,
  Lock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useAccessControl } from '@/hooks/useAccessControl';

const navigationItems = [
  { name: 'Dashboard', href: '/', icon: Home, description: 'Overview of your learning journey' },
  { name: 'Learning', href: '/courses', icon: BookOpen, description: 'Courses, lessons, and resources' },
  { name: 'Stellar Nexus', href: '/stellar-nexus', icon: Star, description: 'Your cosmic learning journey' },
  { name: 'Gamification', href: '/habits', icon: Target, description: 'Habits, challenges, and tasks' },
  { name: 'Community', href: '/social', icon: Users, description: 'Connect with other learners' },
  { name: 'Analytics', href: '/analytics', icon: BarChart3, description: 'Detailed learning insights' },
  { name: 'AI Assistant', href: '/ai', icon: Brain, description: 'AI-powered learning support' },
];

const subItems = [
  { name: 'Resources', href: '/resources', icon: BookOpen, parent: 'Learning' },
  { name: 'Quizzes', href: '/quizzes', icon: Trophy, parent: 'Learning' },
  { name: 'YouTube', href: '/youtube', icon: Play, parent: 'Learning' },
  { name: 'Progress Map', href: '/progress-map', icon: MapPin, parent: 'Stellar Nexus' },
  { name: 'Achievements', href: '/achievements', icon: Trophy, parent: 'Stellar Nexus' },
  { name: 'Challenges', href: '/challenges', icon: Trophy, parent: 'Gamification' },
  { name: 'Tasks', href: '/tasks', icon: CheckSquare, parent: 'Gamification' },
  { name: 'Friends', href: '/social/friends', icon: Users, parent: 'Community' },
  { name: 'Groups', href: '/groups', icon: Users, parent: 'Community' },
  { name: 'Leaderboard', href: '/leaderboard', icon: Trophy, parent: 'Community' },
];

export const MobileNavigation = () => {
  const location = useLocation();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { userState, hasAccess, getFeatureLockInfo } = useAccessControl();

  const filteredItems = [...navigationItems, ...subItems].filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ('description' in item && item.description?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Get main navigation items for bottom bar (first 4)
  const mainNavItems = navigationItems.slice(0, 4);

  return (
    <TooltipProvider>
      {/* Enhanced Bottom Navigation */}
      <nav className="nav-mobile md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border shadow-2xl">
        <div className="flex items-center justify-around px-2 py-3">
          {/* Main navigation items - showing 4 most important */}
          {mainNavItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-300 min-w-0 flex-1",
                  isActive
                    ? "text-primary bg-primary/15 shadow-lg shadow-primary/20 scale-105"
                    : "text-muted-foreground hover:text-primary hover:bg-primary/10 active:scale-95"
                )}
              >
                <item.icon className={cn("h-5 w-5 md:h-4 md:w-4", isActive && "drop-shadow-lg")} />
                <span className="text-xs font-medium truncate w-full text-center">{item.name}</span>
              </Link>
            );
          })}

          {/* Hamburger Menu for More Options */}
          <Sheet open={showMobileMenu} onOpenChange={setShowMobileMenu}>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-300 hover:bg-primary/10 active:scale-95"
              >
                <Menu className="h-5 w-5" />
                <span className="text-xs font-medium">More</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[80vh] rounded-t-2xl">
              <div className="space-y-6 py-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Navigation Menu</h2>
                  <Button variant="ghost" size="sm" onClick={() => setShowMobileMenu(false)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>
                
                {/* Search */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Quick Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Search pages and features..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 h-12 text-base"
                    />
                  </div>
                </div>

                {/* Main Navigation Items */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Main Pages</label>
                  <div className="grid grid-cols-1 gap-2">
                    {navigationItems.map((item) => {
                      const isActive = location.pathname === item.href;
                      const itemSubItems = subItems.filter(sub => sub.parent === item.name);
                      
                      return (
                        <div key={item.name} className="space-y-2">
                          <Link
                            to={item.href}
                            onClick={() => setShowMobileMenu(false)}
                            className={cn(
                              "flex items-center gap-4 p-4 rounded-xl transition-all duration-200 border",
                              isActive
                                ? "bg-primary/10 border-primary/20 text-primary"
                                : "bg-popover border-border hover:bg-muted text-muted-foreground"
                            )}
                          >
                            <div className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                              isActive ? "bg-primary/20" : "bg-card"
                            )}>
                              <item.icon className={cn("h-6 w-6", isActive ? "text-primary" : "text-muted-foreground")} />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold">{item.name}</h3>
                              <p className="text-sm text-muted-foreground">{item.description}</p>
                            </div>
                            {isActive && (
                              <Badge variant="default" className="text-xs">
                                Current
                              </Badge>
                            )}
                          </Link>
                          
                          {/* Sub-items */}
                          {itemSubItems.length > 0 && (
                            <div className="ml-4 space-y-1">
                              {itemSubItems.map((subItem) => {
                                const isSubActive = location.pathname === subItem.href;
                                return (
                                  <Link
                                    key={subItem.name}
                                    to={subItem.href}
                                    onClick={() => setShowMobileMenu(false)}
                                    className={cn(
                                      "flex items-center gap-3 p-3 rounded-lg transition-all duration-200 border",
                                      isSubActive
                                        ? "bg-primary/5 border-primary/10 text-primary"
                                        : "bg-muted border-border hover:bg-muted text-muted-foreground"
                                    )}
                                  >
                                    <subItem.icon className={cn("h-4 w-4", isSubActive ? "text-primary" : "text-muted-foreground")} />
                                    <span className="text-sm font-medium">{subItem.name}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Quick Actions</label>
                  <div className="grid grid-cols-2 gap-3">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link
                          to="/progress-map"
                          onClick={() => setShowMobileMenu(false)}
                          className={cn(
                            "flex flex-col items-center gap-2 p-4 rounded-xl transition-all relative",
                            hasAccess('progressMap')
                              ? "bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 hover:from-blue-100 hover:to-blue-200"
                              : "bg-muted border-border opacity-60"
                          )}
                        >
                          <MapPin className="h-6 w-6 text-blue-600" />
                          <span className="text-sm font-medium text-blue-700">Progress Map</span>
                          {!hasAccess('progressMap') && (
                            <div className="absolute top-2 right-2">
                              <Lock className="h-3 w-3 text-orange-500" />
                            </div>
                          )}
                        </Link>
                      </TooltipTrigger>
                      {!hasAccess('progressMap') && (
                        <TooltipContent>
                          <p>Unlock Progress Map for {userState.tier === 'free' 
                            ? `${getFeatureLockInfo('progressMap').requiredPoints || 0} coins`
                            : `${getFeatureLockInfo('progressMap').requiredXP || 0} XP`
                          }</p>
                        </TooltipContent>
                      )}
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link
                          to="/achievements"
                          onClick={() => setShowMobileMenu(false)}
                          className={cn(
                            "flex flex-col items-center gap-2 p-4 rounded-xl transition-all relative",
                            hasAccess('achievements')
                              ? "bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 hover:from-yellow-100 hover:to-yellow-200"
                              : "bg-muted border-border opacity-60"
                          )}
                        >
                          <Trophy className="h-6 w-6 text-yellow-600" />
                          <span className="text-sm font-medium text-yellow-700">Achievements</span>
                          {!hasAccess('achievements') && (
                            <div className="absolute top-2 right-2">
                              <Lock className="h-3 w-3 text-orange-500" />
                            </div>
                          )}
                        </Link>
                      </TooltipTrigger>
                      {!hasAccess('achievements') && (
                        <TooltipContent>
                          <p>Unlock Achievements for {userState.tier === 'free' 
                            ? `${getFeatureLockInfo('achievements').requiredPoints || 0} coins`
                            : `${getFeatureLockInfo('achievements').requiredXP || 0} XP`
                          }</p>
                        </TooltipContent>
                      )}
                    </Tooltip>
                  </div>
                </div>

                {/* Footer */}
                <div className="pt-4 border-t border-border">
                  <p className="text-center text-sm text-muted-foreground">
                    Tap anywhere outside to close
                  </p>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>

      {/* Spacer to prevent content overlap */}
      <div className="h-20 md:hidden" />
    </TooltipProvider>
  );
};