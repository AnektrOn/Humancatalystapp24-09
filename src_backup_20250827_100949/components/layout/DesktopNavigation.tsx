import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useUserProgress } from '@/hooks/useUserProgress';
import { AppFeature } from '@/types/elearning';
import { FEATURE_UNLOCK_THRESHOLDS } from '@/config/xpSystem';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Home,
  BookOpen,
  Target,
  Map,
  Trophy,
  Users,
  BarChart3,
  Crown,
  Brain,
  User,
  Settings,
  Play,
  FileText,
  Award,
  Flame,
  Zap,
  Star,
  ChevronDown,
  Lock,
  Plus,
  Search,
  Bell,
  CheckSquare,
  Wrench,
} from 'lucide-react';

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  feature?: AppFeature;
  description?: string;
  children?: {
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    description: string;
  }[];
}

const navigationItems: NavigationItem[] = [
  {
    name: 'Dashboard',
    href: '/',
    icon: Home,
    description: 'Overview of your learning journey',
  },
  {
    name: 'Learning',
    href: '/courses',
    icon: BookOpen,
    feature: 'courses',
    description: 'Courses, lessons, and resources',
    children: [
      {
        name: 'All Courses',
        href: '/courses',
        icon: BookOpen,
        description: 'Browse all available courses',
      },
      {
        name: 'Resources',
        href: '/resources',
        icon: FileText,
        description: 'Additional learning materials',
      },
      {
        name: 'Quizzes',
        href: '/quizzes',
        icon: Award,
        description: 'Test your knowledge',
      },
      {
        name: 'YouTube',
        href: '/youtube',
        icon: Play,
        description: 'Educational video content',
      },
    ],
  },
  {
    name: 'Stellar Nexus',
    href: '/stellar-nexus',
    icon: Star,
    feature: 'stellar-map',
    description: 'Your cosmic learning journey',
    children: [
      {
        name: 'Stellar Nexus',
        href: '/stellar-nexus',
        icon: Star,
        description: 'Interactive cosmic map',
      },
      {
        name: 'Progress Map',
        href: '/progress-map',
        icon: Map,
        description: 'Visualize your progress',
      },
      {
        name: 'Achievements',
        href: '/achievements',
        icon: Trophy,
        description: 'View your achievements',
      },
    ],
  },
  {
    name: 'Gamification',
    href: '/habits',
    icon: Target,
    feature: 'habits',
    description: 'Habits, challenges, and tasks',
    children: [
      {
        name: 'Habit Tracker',
        href: '/habits',
        icon: Target,
        description: 'Track your daily habits',
      },
      {
        name: 'Challenges',
        href: '/challenges',
        icon: Trophy,
        description: 'Take on learning missions',
      },
      {
        name: 'Tasks',
        href: '/tasks',
        icon: CheckSquare,
        description: 'Manage your learning tasks',
      },
      {
        name: 'Toolbox',
        href: '/toolbox',
        icon: Wrench,
        description: 'Quick access to daily tools',
      },
    ],
  },
  {
    name: 'Community',
    href: '/social',
    icon: Users,
    feature: 'social',
    description: 'Connect with other learners',
    children: [
      {
        name: 'Social Wall',
        href: '/social',
        icon: Users,
        description: 'Connect with the community',
      },
      {
        name: 'Friends',
        href: '/social/friends',
        icon: Users,
        description: 'Manage your friends',
      },
      {
        name: 'Groups',
        href: '/groups',
        icon: Users,
        description: 'Join learning groups',
      },
      {
        name: 'Leaderboard',
        href: '/leaderboard',
        icon: Trophy,
        description: 'See top performers',
      },
    ],
  },
  {
    name: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
    feature: 'analytics',
    description: 'Detailed learning insights',
  },
  {
    name: 'AI Assistant',
    href: '/ai',
    icon: Brain,
    feature: 'veilkeeper-ai',
    description: 'AI-powered learning support',
  },
];

const adminItems = [
  {
    name: 'Admin Panel',
    href: '/admin',
    icon: Settings,
  },
  {
    name: 'Create Course',
    href: '/admin/courses/create',
    icon: Plus,
  },
  {
    name: 'Create Post',
    href: '/admin/posts/create',
    icon: Play,
  },
];

export const DesktopNavigation = () => {
  const location = useLocation();
  const { isFeatureUnlocked, progress } = useUserProgress();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const isActive = (href: string) => location.pathname === href;

  return (
    <nav className="glass-card border-b-2 sticky top-0 z-50 mx-4 mt-4 mb-2">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden">
              <img 
                src="/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png" 
                alt="Logo" 
                className="w-8 h-8 object-contain" 
              />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              The Human Catalyst Beacon
            </span>
          </div>

          {/* Main Navigation */}
          <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList className="gap-1">
              {navigationItems.map((item) => {
                const isUnlocked = !item.feature || isFeatureUnlocked(item.feature);
                const requiredXP = item.feature ? FEATURE_UNLOCK_THRESHOLDS[item.feature] : 0;

                if (!isUnlocked) {
                  return (
                    <NavigationMenuItem key={item.name}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            className="flex items-center gap-2 px-3 py-2 text-muted-foreground/50 cursor-not-allowed"
                            disabled
                          >
                            <Lock className="h-4 w-4" />
                            <span>{item.name}</span>
                            <ChevronDown className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <div className="p-2 text-sm">
                            <p className="font-medium">Feature Locked</p>
                            <p className="text-muted-foreground">
                              Unlock at {requiredXP.toLocaleString()} XP
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {Math.max(0, requiredXP - progress.totalXP).toLocaleString()} XP needed
                            </p>
                          </div>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </NavigationMenuItem>
                  );
                }

                if (item.children) {
                  return (
                    <NavigationMenuItem key={item.name}>
                      <NavigationMenuTrigger
                        className={cn(
                          "flex items-center gap-2 px-3 py-2",
                          isActive(item.href) && "bg-primary/20 text-primary"
                        )}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </NavigationMenuTrigger>
                      <NavigationMenuContent>
                        <div className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                          <div className="row-span-3">
                            <NavigationMenuLink asChild>
                              <Link
                                to={item.href}
                                className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                              >
                                <div className="flex items-center gap-2">
                                  <item.icon className="h-6 w-6" />
                                  <div className="text-sm font-medium leading-none">{item.name}</div>
                                </div>
                                <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                  {item.description}
                                </p>
                              </Link>
                            </NavigationMenuLink>
                          </div>
                          {item.children.map((child) => (
                            <NavigationMenuLink key={child.name} asChild>
                              <Link
                                to={child.href}
                                className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                              >
                                <div className="flex items-center gap-2">
                                  <child.icon className="h-4 w-4" />
                                  <div className="text-sm font-medium leading-none">{child.name}</div>
                                </div>
                                <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                  {child.description}
                                </p>
                              </Link>
                            </NavigationMenuLink>
                          ))}
                        </div>
                      </NavigationMenuContent>
                    </NavigationMenuItem>
                  );
                }

                return (
                  <NavigationMenuItem key={item.name}>
                    <Link to={item.href}>
                      <NavigationMenuLink
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-md transition-colors",
                          isActive(item.href)
                            ? "bg-primary/20 text-primary"
                            : "hover:bg-accent hover:text-accent-foreground"
                        )}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                );
              })}
            </NavigationMenuList>
          </NavigationMenu>

          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <Button variant="ghost" size="sm" className="hidden md:flex">
              <Search className="h-4 w-4" />
            </Button>

            {/* Notifications */}
            <Button variant="ghost" size="sm" className="hidden md:flex">
              <Bell className="h-4 w-4" />
              <Badge variant="destructive" className="ml-1 h-2 w-2 p-0" />
            </Button>

            {/* XP Display */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                {progress.totalXP.toLocaleString()} XP
              </span>
            </div>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="/placeholder.svg" alt="User" />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="/placeholder.svg" alt="User" />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium">User Name</p>
                    <p className="w-[200px] truncate text-sm text-muted-foreground">
                      Level {progress.currentLevel}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/profile">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {adminItems.map((item) => (
                  <DropdownMenuItem key={item.name} asChild>
                    <Link to={item.href}>
                      <item.icon className="mr-2 h-4 w-4" />
                      <span>{item.name}</span>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  );
}; 