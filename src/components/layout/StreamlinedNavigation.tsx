import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useUserProgress } from '@/hooks/useUserProgress';
import { useAccessControl } from '@/hooks/useAccessControl';
import { FeatureLockModal } from '@/components/ui/feature-lock-modal';
import { Home, BookOpen, Target, Users, BarChart3, Star, Settings, User, Zap, Menu, X, Brain, Play, Plus, ChevronDown, Lock } from 'lucide-react';
import { useUserRole } from '@/hooks/useUserRole';

export const StreamlinedNavigation = () => {
  const { isAdmin, loading: roleLoading, role } = useUserRole();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Debug logging
  console.log('StreamlinedNavigation - isAdmin:', isAdmin, 'role:', role, 'loading:', roleLoading);
  
  // Force console logging for debugging
  useEffect(() => {
    console.log('Role state changed:', { isAdmin, role, roleLoading });
  }, [isAdmin, role, roleLoading]);
  const [lockModalState, setLockModalState] = useState<{
    isOpen: boolean;
    featureName: string;
    featureKey: string;
  }>({
    isOpen: false,
    featureName: '',
    featureKey: '',
  });

  const location = useLocation();
  const { progress } = useUserProgress();
  const xp = progress.totalXP;
  const level = progress.currentLevel;
  const { userState, hasAccess, getFeatureLockInfo, unlockFeatureWithPoints, setUserTier } = useAccessControl();

  const isActive = (href: string) => location.pathname === href;

  const mainNavItems = [
    {
      name: 'Dashboard',
      href: '/',
      icon: Home,
      description: 'Overview & Progress',
      featureKey: 'dashboard'
    },
    {
      name: 'Courses',
      href: '/courses',
      icon: BookOpen,
      description: 'Learning Paths',
      featureKey: 'courses',
      children: [
        { name: 'Learning Pathways', href: '/courses?tab=pathways', icon: BookOpen },
        { name: 'Roadmap', href: '/courses?tab=roadmap', icon: Target },
        { name: 'Stellar Nexus', href: '/stellar-nexus', icon: Star },
      ]
    },
    {
      name: 'Practice',
      href: '/habits',
      icon: Target,
      description: 'Daily Tracking',
      featureKey: 'habits'
    },
    {
      name: 'Community',
      href: '/social',
      icon: Users,
      description: 'Social Features',
      featureKey: 'social',
      children: [
        { name: 'Community Wall', href: '/social', icon: Users },
        { name: 'Friends', href: '/friends', icon: Users },
        { name: 'Groups', href: '/groups', icon: Users },
      ]
    },
    {
      name: 'Analytics',
      href: '/analytics',
      icon: BarChart3,
      description: 'Progress Insights',
      featureKey: 'analytics'
    }
  ];

  const learningItems = [
    {
      name: 'Resources',
      href: '/resources',
      icon: BookOpen,
      description: 'Learning Materials',
      featureKey: 'resources'
    },
    {
      name: 'Quizzes',
      href: '/quizzes',
      icon: Play,
      description: 'Test Your Knowledge',
      featureKey: 'quizzes'
    },
    {
      name: 'YouTube',
      href: '/youtube',
      icon: Play,
      description: 'Video Content',
      featureKey: 'youtube'
    }
  ];

  const gamificationItems = [
    {
      name: 'Challenges',
      href: '/challenges',
      icon: Star,
      description: 'Learning Missions',
      featureKey: 'challenges'
    },
    {
      name: 'Tasks',
      href: '/tasks',
      icon: Target,
      description: 'Daily Tasks',
      featureKey: 'tasks'
    },
    {
      name: 'Achievements',
      href: '/achievements',
      icon: Star,
      description: 'Your Achievements',
      featureKey: 'achievements'
    },
    {
      name: 'Leaderboard',
      href: '/leaderboard',
      icon: BarChart3,
      description: 'Top Performers',
      featureKey: 'leaderboard'
    }
  ];

  const specialFeatures = [
    {
      name: 'Stellar Nexus',
      href: '/stellar-nexus',
      icon: Star,
      description: 'Cosmic Learning Map',
      featureKey: 'stellarNexus'
    },
    {
      name: 'Progress Map',
      href: '/progress-map',
      icon: BarChart3,
      description: 'Visual Progress Tracking',
      featureKey: 'progressMap'
    },
    {
      name: 'Master Hub',
      href: '/master',
      icon: Brain,
      description: 'Advanced Learning Center',
      featureKey: 'masterHub'
    }
  ];

  const createItems = [
    {
      name: 'Create Course',
      href: '/create-course',
      icon: BookOpen,
      description: 'Design Learning Content',
      featureKey: 'createCourse'
    },
    {
      name: 'Create Post',
      href: '/create-post',
      icon: Plus,
      description: 'Share Your Knowledge',
      featureKey: 'createPost'
    }
  ];

  const adminItems = [
    {
      name: 'Admin Panel',
      href: '/admin',
      icon: Settings,
      description: 'Platform Management',
      featureKey: 'admin'
    },
    {
      name: 'Course Creator',
      href: '/admin/course-creator',
      icon: Plus,
      description: 'Create New Courses',
      featureKey: 'admin'
    },
    {
      name: 'Post Creator',
      href: '/admin/post-creator',
      icon: Plus,
      description: 'Create New Posts',
      featureKey: 'admin'
    }
  ];

  const userItems = [
    {
      name: 'Profile',
      href: '/profile',
      icon: User,
      description: 'Your Profile',
      featureKey: 'profile'
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: Settings,
      description: 'App Settings',
      featureKey: 'settings'
    }
  ];

  const handleFeatureClick = (featureName: string, featureKey: string, href: string) => {
    if (hasAccess(featureKey)) {
      // Navigate to the feature
      window.location.href = href;
    } else {
      // Show lock modal
      setLockModalState({
        isOpen: true,
        featureName,
        featureKey,
      });
    }
  };

  const handleUnlockWithPoints = () => {
    const success = unlockFeatureWithPoints(lockModalState.featureKey);
    if (success) {
      setLockModalState({ isOpen: false, featureName: '', featureKey: '' });
      // Navigate to the feature
      window.location.href = location.pathname;
    }
  };

  const handleUpgradeSubscription = () => {
    setUserTier('subscription');
    setLockModalState({ isOpen: false, featureName: '', featureKey: '' });
  };

  // Filter available and locked features
  const getAvailableFeatures = (items: any[]) => {
    return items.filter(item => hasAccess(item.featureKey));
  };

  const getLockedFeatures = (items: any[]) => {
    return items.filter(item => !hasAccess(item.featureKey));
  };

  // Get all locked features for the locked features dropdown
  const allLockedFeatures = [
    ...getLockedFeatures(mainNavItems),
    ...getLockedFeatures(learningItems),
    ...getLockedFeatures(gamificationItems),
    ...getLockedFeatures(specialFeatures),
    ...getLockedFeatures(createItems)
  ];

  const renderNavItem = (item: any, isDropdown = false) => {
    const hasFeatureAccess = hasAccess(item.featureKey);
    const lockInfo = getFeatureLockInfo(item.featureKey);
    const isLocked = !hasFeatureAccess;

    const itemContent = (
      <div className="flex items-center gap-2">
        <item.icon className="h-4 w-4" />
        <span>{item.name}</span>
        {isLocked && <Lock className="h-3 w-3 text-orange-500" />}
      </div>
    );

    if (isDropdown) {
      return (
        <DropdownMenuItem
          key={item.name}
          onClick={() => handleFeatureClick(item.name, item.featureKey, item.href)}
          className={isLocked ? 'opacity-60' : ''}
        >
          {itemContent}
        </DropdownMenuItem>
      );
    }

    return (
      <Button
        key={item.name}
        asChild
        variant={isActive(item.href) ? "default" : "ghost"}
        className={`gap-2 ${isLocked ? 'opacity-60' : ''}`}
        onClick={() => handleFeatureClick(item.name, item.featureKey, item.href)}
      >
        <div>
          {itemContent}
        </div>
      </Button>
    );
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center gap-6">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center overflow-hidden">
              <img 
                src="/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png" 
                alt="Logo" 
                className="w-6 h-6 object-contain" 
              />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Human Catalyst Beacon
            </span>
          </div>

          {/* Main Navigation - With Dropdown Support */}
          <div className="flex items-center gap-1">
            {getAvailableFeatures(mainNavItems).map((item) => {
              if (item.children && item.children.length > 0) {
                return (
                  <DropdownMenu key={item.name}>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="gap-2">
                        <item.icon className="h-4 w-4" />
                        {item.name}
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-56">
                      {item.children.map((child: any) => (
                        <DropdownMenuItem key={child.name} onClick={() => window.location.href = child.href}>
                          <child.icon className="h-4 w-4 mr-2" />
                          {child.name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              }
              return renderNavItem(item);
            })}
          </div>

          {/* Learning Dropdown - Only Available Features */}
          {getAvailableFeatures(learningItems).length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2">
                  Learning
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {getAvailableFeatures(learningItems).map((item) => renderNavItem(item, true))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Gamification Dropdown - Only Available Features */}
          {getAvailableFeatures(gamificationItems).length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2">
                  Gamification
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {getAvailableFeatures(gamificationItems).map((item) => renderNavItem(item, true))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Special Features Dropdown - Only Available Features */}
          {getAvailableFeatures(specialFeatures).length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2">
                  Special
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {getAvailableFeatures(specialFeatures).map((item) => renderNavItem(item, true))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Locked Features Dropdown */}
          {allLockedFeatures.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 text-orange-600">
                  <Lock className="h-4 w-4" />
                  Locked Features
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64">
                <div className="p-2">
                  <p className="text-sm font-medium text-muted-foreground mb-2">
                    {userState.tier === 'free' ? 'Unlock with coins:' : 'Unlock with XP:'}
                  </p>
                  {allLockedFeatures.map((item) => {
                    const lockInfo = getFeatureLockInfo(item.featureKey);
                    return (
                      <DropdownMenuItem
                        key={item.name}
                        onClick={() => handleFeatureClick(item.name, item.featureKey, item.href)}
                        className="flex items-center justify-between p-2"
                      >
                        <div className="flex items-center gap-2">
                          <item.icon className="h-4 w-4" />
                          <span>{item.name}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {userState.tier === 'free' 
                            ? `${lockInfo.requiredPoints || 0} coins`
                            : `${lockInfo.requiredXP || 0} XP`
                          }
                        </Badge>
                      </DropdownMenuItem>
                    );
                  })}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Create Dropdown - Always show basic create options */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2">
                <Plus className="h-4 w-4" />
                Create
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 bg-background border shadow-lg z-50">
              <DropdownMenuItem onClick={() => window.location.href = '/create-post'}>
                <Plus className="h-4 w-4 mr-2" />
                Create Post
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.location.href = '/create-course'}>
                <BookOpen className="h-4 w-4 mr-2" />
                Create Course
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Admin Dropdown - Only show for admin users */}
          {isAdmin && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2">
                  <Settings className="h-4 w-4" />
                  Admin
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56 bg-background border shadow-lg z-50">
                <DropdownMenuItem onClick={() => window.location.href = '/admin'}>
                  <Settings className="h-4 w-4 mr-2" />
                  Admin Panel
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.location.href = '/admin/course-creator'}>
                  <Plus className="h-4 w-4 mr-2" />
                  Course Creator
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.location.href = '/admin/post-creator'}>
                  <Plus className="h-4 w-4 mr-2" />
                  Post Creator
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          {/* User Stats */}
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1">
              <Zap className="h-4 w-4 text-yellow-500" />
              <span className="font-semibold">{xp}</span>
            </div>
            <Badge variant="secondary">Level {level}</Badge>
            <Badge variant="outline" className="capitalize">{userState.tier}</Badge>
          </div>

          {/* User Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2">
                <User className="h-4 w-4" />
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {userItems.map((item) => renderNavItem(item, true))}
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  <span>Points: {userState.points}</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme Toggle */}
          <ThemeToggle />
        </div>


      </nav>

      {/* Mobile Navigation */}
      <nav className="md:hidden p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center overflow-hidden">
              <img 
                src="/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png" 
                alt="Logo" 
                className="w-6 h-6 object-contain" 
              />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Human Catalyst Beacon
            </span>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="mt-4 space-y-2">
            {/* User Stats */}
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-yellow-500" />
                <span className="font-semibold">{xp} XP</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Level {level}</Badge>
                <Badge variant="outline" className="capitalize">{userState.tier}</Badge>
              </div>
            </div>

            {/* Main Navigation */}
            <div className="space-y-1">
              {mainNavItems.map((item) => (
                <Button
                  key={item.name}
                  asChild
                  variant={isActive(item.href) ? "default" : "ghost"}
                  className="w-full justify-start gap-3"
                  onClick={() => {
                    handleFeatureClick(item.name, item.featureKey, item.href);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <div>
                    <item.icon className="h-4 w-4" />
                    <div className="text-left">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.description}</div>
                    </div>
                    {!hasAccess(item.featureKey) && <Lock className="h-3 w-3 text-orange-500 ml-auto" />}
                  </div>
                </Button>
              ))}
            </div>

            {/* Learning Section */}
            <div className="border-t pt-2 mt-2">
              <div className="text-xs font-semibold text-muted-foreground mb-2 px-3">Learning</div>
              {learningItems.map((item) => (
                <Button
                  key={item.name}
                  asChild
                  variant="ghost"
                  className="w-full justify-start gap-3"
                  onClick={() => {
                    handleFeatureClick(item.name, item.featureKey, item.href);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <div>
                    <item.icon className="h-4 w-4" />
                    <div className="text-left">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.description}</div>
                    </div>
                    {!hasAccess(item.featureKey) && <Lock className="h-3 w-3 text-orange-500 ml-auto" />}
                  </div>
                </Button>
              ))}
            </div>

            {/* Gamification Section */}
            <div className="border-t pt-2 mt-2">
              <div className="text-xs font-semibold text-muted-foreground mb-2 px-3">Gamification</div>
              {gamificationItems.map((item) => (
                <Button
                  key={item.name}
                  asChild
                  variant="ghost"
                  className="w-full justify-start gap-3"
                  onClick={() => {
                    handleFeatureClick(item.name, item.featureKey, item.href);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <div>
                    <item.icon className="h-4 w-4" />
                    <div className="text-left">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.description}</div>
                    </div>
                    {!hasAccess(item.featureKey) && <Lock className="h-3 w-3 text-orange-500 ml-auto" />}
                  </div>
                </Button>
              ))}
            </div>

            {/* Special Features Section */}
            <div className="border-t pt-2 mt-2">
              <div className="text-xs font-semibold text-muted-foreground mb-2 px-3">Special Features</div>
              {specialFeatures.map((item) => (
                <Button
                  key={item.name}
                  asChild
                  variant="ghost"
                  className="w-full justify-start gap-3"
                  onClick={() => {
                    handleFeatureClick(item.name, item.featureKey, item.href);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <div>
                    <item.icon className="h-4 w-4" />
                    <div className="text-left">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.description}</div>
                    </div>
                    {!hasAccess(item.featureKey) && <Lock className="h-3 w-3 text-orange-500 ml-auto" />}
                  </div>
                </Button>
              ))}
            </div>

            {/* Create Section */}
            <div className="border-t pt-2 mt-2">
              <div className="text-xs font-semibold text-muted-foreground mb-2 px-3">Create</div>
              {createItems.map((item) => (
                <Button
                  key={item.name}
                  asChild
                  variant="ghost"
                  className="w-full justify-start gap-3"
                  onClick={() => {
                    handleFeatureClick(item.name, item.featureKey, item.href);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <div>
                    <item.icon className="h-4 w-4" />
                    <div className="text-left">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.description}</div>
                    </div>
                    {!hasAccess(item.featureKey) && <Lock className="h-3 w-3 text-orange-500 ml-auto" />}
                  </div>
                </Button>
              ))}
            </div>

            {/* Admin Section (only for admin users) */}
            {isAdmin && (
              <div className="border-t pt-2 mt-2">
                <div className="text-xs font-semibold text-muted-foreground mb-2 px-3">Admin</div>
                {adminItems.map((item) => (
                  <Button
                    key={item.name}
                    asChild
                    variant="ghost"
                    className="w-full justify-start gap-3"
                    onClick={() => {
                      handleFeatureClick(item.name, item.featureKey, item.href);
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    <div>
                      <item.icon className="h-4 w-4" />
                      <div className="text-left">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-muted-foreground">{item.description}</div>
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            )}

            {/* User Section */}
            <div className="border-t pt-2 mt-2">
              <div className="text-xs font-semibold text-muted-foreground mb-2 px-3">User</div>
              {userItems.map((item) => (
                <Button
                  key={item.name}
                  asChild
                  variant="ghost"
                  className="w-full justify-start gap-3"
                  onClick={() => {
                    handleFeatureClick(item.name, item.featureKey, item.href);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <div>
                    <item.icon className="h-4 w-4" />
                    <div className="text-left">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.description}</div>
                    </div>
                    {!hasAccess(item.featureKey) && <Lock className="h-3 w-3 text-orange-500 ml-auto" />}
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Feature Lock Modal */}
      <FeatureLockModal
        isOpen={lockModalState.isOpen}
        onClose={() => setLockModalState({ isOpen: false, featureName: '', featureKey: '' })}
        featureName={lockModalState.featureName}
        lockInfo={getFeatureLockInfo(lockModalState.featureKey)}
        currentTier={userState.tier}
        currentPoints={userState.points}
        onUnlockWithPoints={handleUnlockWithPoints}
        onUpgradeSubscription={handleUpgradeSubscription}
      />
    </>
  );
}; 