
import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate, NavLink } from 'react-router-dom';
import { Home, BookOpen, Target, Users, BarChart3, Star, Settings, Bell, MessageCircle, Search, LogOut, Brain, Play, Trophy, Zap, Map, Wrench, UserPlus, Hash, Youtube, Palette, BookmarkIcon, HelpCircle, PlusCircle, Shield, User, Crown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { User as SupabaseUser, Session } from '@supabase/supabase-js';
import { useUserRole } from '@/hooks/useUserRole';
import { useSubscription } from '@/hooks/useSubscription';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from './components/ui/tooltip';
import { Avatar, AvatarImage, AvatarFallback } from './components/ui/avatar';
import { Badge } from './components/ui/badge';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { useUserProgress } from './hooks/useUserProgress';
import { ThemeToggle } from './components/ThemeToggle';
import { HeaderThemeToggle } from './components/HeaderThemeToggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './components/ui/dropdown-menu';

// Base navigation links - will be filtered based on user access
const baseSidebarLinks = [
  { to: '/app', icon: <Home />, label: 'Dashboard', requiredTier: 'free' as const },
  { to: '/app/courses', icon: <BookOpen />, label: 'Learning', requiredTier: 'paid' as const },
  { to: '/app/habits', icon: <Target />, label: 'Practice', requiredTier: 'free' as const },
  { to: '/app/social', icon: <Users />, label: 'Community', requiredTier: 'paid' as const },
  { to: '/app/analytics', icon: <BarChart3 />, label: 'Analytics', requiredTier: 'paid' as const },
  { to: '/app/leaderboard', icon: <Star />, label: 'Leaderboard', requiredTier: 'paid' as const },
];

// Base all pages menu - will be filtered based on user access
const baseAllPagesMenu = [
  {
    category: 'Learning',
    pages: [
      { to: '/app/courses', icon: <BookOpen />, label: 'Learning', requiredTier: 'paid' as const },
      { to: '/app/resources', icon: <BookmarkIcon />, label: 'Resources', requiredTier: 'paid' as const },
      { to: '/app/quizzes', icon: <HelpCircle />, label: 'Quizzes', requiredTier: 'paid' as const },
      { to: '/app/youtube', icon: <Youtube />, label: 'YouTube', requiredTier: 'paid' as const },
    ]
  },
  {
    category: 'Progress',
    pages: [
      { to: '/app/progress-map', icon: <Map />, label: 'Progress Map', requiredTier: 'paid' as const },
      { to: '/app/stellar-nexus', icon: <Star />, label: 'Stellar Nexus', requiredTier: 'paid' as const },
      { to: '/app/achievements', icon: <Trophy />, label: 'Achievements', requiredTier: 'paid' as const },
      { to: '/app/analytics', icon: <BarChart3 />, label: 'Analytics', requiredTier: 'paid' as const },
    ]
  },
  {
    category: 'Gamification',
    pages: [
      { to: '/app/challenges', icon: <Zap />, label: 'Challenges', requiredTier: 'paid' as const },
      { to: '/app/tasks', icon: <Target />, label: 'Tasks', requiredTier: 'paid' as const },
      { to: '/app/habits', icon: <Target />, label: 'Practice', requiredTier: 'free' as const },
      { to: '/app/leaderboard', icon: <Star />, label: 'Leaderboard', requiredTier: 'paid' as const },
    ]
  },
  {
    category: 'Social',
    pages: [
      { to: '/app/social', icon: <Users />, label: 'Community', requiredTier: 'paid' as const },
      { to: '/app/friends', icon: <UserPlus />, label: 'Friends', requiredTier: 'paid' as const },
      { to: '/app/groups', icon: <Hash />, label: 'Groups', requiredTier: 'paid' as const },
      { to: '/app/messages', icon: <MessageCircle />, label: 'Messages', requiredTier: 'paid' as const },
    ]
  },
  {
    category: 'Tools',
    pages: [
      { to: '/app/ai', icon: <Brain />, label: 'AI Assistant', requiredTier: 'paid' as const },
      { to: '/app/toolbox', icon: <Wrench />, label: 'Toolbox', requiredTier: 'paid' as const },
      { to: '/app/master', icon: <Brain />, label: 'Master Hub', requiredTier: 'paid' as const },
    ]
  },
  {
    category: 'Admin',
    pages: [
      { to: '/app/admin', icon: <Shield />, label: 'Admin Panel', requiredTier: 'admin' as const },
      { to: '/app/admin/course-creator', icon: <PlusCircle />, label: 'Course Creator', requiredTier: 'admin' as const },
      { to: '/app/admin/post-creator', icon: <PlusCircle />, label: 'Post Creator', requiredTier: 'admin' as const },
    ]
  }
];

export default function App() {
  console.log('🏠 App component is rendering');
  const location = useLocation();
  const navigate = useNavigate();
  const { progress } = useUserProgress();
  const { isAdmin } = useUserRole();
  const { userTier } = useSubscription();
  
  console.log('🏠 App: Current location:', location.pathname);
  console.log('🏠 App: User tier:', userTier);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAllPages, setShowAllPages] = useState(false);
  const [profile, setProfile] = useState<any>(null);


  
  // Filter navigation based on user tier
  const sidebarLinks = baseSidebarLinks.filter(link => {
    const tierOrder = { free: 0, paid: 1, teacher: 2, admin: 3 };
    const userTierLevel = tierOrder[userTier as keyof typeof tierOrder];
    const requiredTierLevel = tierOrder[link.requiredTier];
    return userTierLevel >= requiredTierLevel;
  });

  const allPagesMenu = baseAllPagesMenu.map(category => ({
    ...category,
    pages: category.pages.filter(page => {
      const tierOrder = { free: 0, paid: 1, teacher: 2, admin: 3 };
      const userTierLevel = tierOrder[userTier as keyof typeof tierOrder];
      const requiredTierLevel = tierOrder[page.requiredTier];
      return userTierLevel >= requiredTierLevel;
    })
  })).filter(category => category.pages.length > 0);



  useEffect(() => {
    console.log('Auth effect starting...');
    let isMounted = true;
    
    // Check for existing session first - with network error handling
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!isMounted) return;
      
      console.log('Session check result:', { session: !!session, user: !!session?.user });
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      
      if (!session?.user) {
        console.log('No session, redirecting to signin');
        navigate('/signin');
      }
    }).catch(error => {
      if (!isMounted) return;
      console.error('Session check error (network issue):', error);
      
      // Don't redirect to auth if it's a network error - let user continue
      if (error.message?.includes('NetworkError') || error.message?.includes('fetch')) {
        console.log('⚠️ Network error during auth check, allowing access to app');
        setSession(null);
        setUser(null);
        setLoading(false);
        // Don't redirect to auth on network errors
      } else {
        setLoading(false);
        navigate('/auth');
      }
    });

    // Set up auth state listener for future changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!isMounted) return;
        
        console.log('Auth state change:', { event, session: !!session, user: !!session?.user });
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        
        // Redirect unauthenticated users to signin page
        if (!session?.user) {
          console.log('No user in auth change, redirecting to signin');
          navigate('/signin');
        }
      }
    );

    // Fallback timeout
    const timeout = setTimeout(() => {
      if (!isMounted) return;
      console.log('Auth timeout reached');
      setLoading(false);
    }, 3000);

    return () => {
      console.log('Auth effect cleanup');
      isMounted = false;
      subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, [navigate]);

  const handleSignOut = async () => {
    console.log('Logout button clicked');
    try {
      const { error } = await supabase.auth.signOut();
      console.log('Sign out result:', { error });
      if (!error) {
        console.log('Sign out successful, navigating to signin');
        navigate('/');
      } else {
        console.error('Sign out error:', error);
      }
    } catch (err) {
      console.error('Sign out exception:', err);
    }
  };

  // Fetch user profile when user is authenticated
  useEffect(() => {
    if (user && !profile) {
      const fetchProfile = async () => {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        if (data) {
          setProfile(data);
        }
      };
      fetchProfile();
    }
  }, [user, profile]);

  console.log('App render state:', { loading, user: !!user, session: !!session });
  
  // Show loading while checking auth
  if (loading) {
    console.log('Showing loading screen');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4">Loading your learning journey…</p>
          <p className="mt-2 text-sm text-muted-foreground">If this takes too long, try refreshing the page</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  // If user is not authenticated, don't render the main app
  if (!user) {
    console.log('No user, returning null');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="mt-4">No user found. Redirecting to login...</p>
          <button 
            onClick={() => navigate('/')} 
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }
  
  const avatar = profile?.avatar_url || '/lovable-uploads/bea19505-3250-47bc-be91-a95e67fa4df2.png';
  const username = profile?.display_name || profile?.first_name || 'Learner';

  return (
    <TooltipProvider>
      <div className="w-screen h-screen flex bg-background">
        {/* Global ethereal background pattern */}
        <div className="fixed inset-0 pointer-events-none opacity-30">
          <div className="absolute inset-0 bg-gradient-to-br from-background via-card to-background"></div>
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-accent/5 to-transparent"></div>
        </div>
        {/* Sidebar removed for global header-only experience */}
        <aside className="hidden">
          <div className="flex flex-col items-center gap-10 w-full mt-2">
            {/* Logo */}
            <button onClick={() => navigate('/app')} className="w-14 h-14 rounded-2xl bg-card/80 shadow flex items-center justify-center border border-border mb-2 hover:shadow-[0_0_0_4px_rgba(167,139,250,0.10)] transition">
              <img src="/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png" alt="App Logo" className="w-8 h-8" />
            </button>
            <nav className="flex flex-col gap-8 w-full items-center mt-2">
              {sidebarLinks.map((link) => (
                <Tooltip key={link.to}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`rounded-2xl w-14 h-14 transition-all duration-200
                        ${location.pathname === link.to || (link.to === '/app' && (location.pathname === '/app' || location.pathname === '/app/dashboard')) ? 'ring-2 ring-primary bg-primary/10 shadow-[0_4px_24px_0_rgba(167,139,250,0.10)]' : 'hover:bg-muted/80 hover:shadow-[0_0_0_4px_rgba(167,139,250,0.08)]'}
                        text-2xl
                      `}
                      onClick={() => navigate(link.to)}
                      aria-label={link.label}
                    >
                      {link.icon}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="bg-popover border border-border shadow text-muted-foreground">
                    {link.label}
                  </TooltipContent>
                </Tooltip>
              ))}
            </nav>
          </div>
          {/* Bottom: All Pages Menu, Avatar and Settings */}
          <div className="flex flex-col items-center gap-3 mb-2">
            {/* All Pages Toggle Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={`rounded-2xl w-14 h-14 transition-all duration-200 ${
                    showAllPages ? 'bg-primary/20 shadow-lg ring-2 ring-primary' : 'hover:bg-muted/80'
                  }`}
                  onClick={() => setShowAllPages(!showAllPages)}
                  aria-label="All Pages"
                >
                  <Palette className="w-6 h-6" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-popover border border-border shadow text-muted-foreground">
                All Pages
              </TooltipContent>
            </Tooltip>

            {/* All Pages Menu */}
            {showAllPages && (
              <div className="fixed left-28 bottom-20 z-50 w-80 max-h-96 overflow-y-auto bg-card/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl p-4">
                <h3 className="text-lg font-semibold mb-4 text-center">All Pages</h3>
                <div className="space-y-4">
                  {allPagesMenu.map((category) => (
                    <div key={category.category}>
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">{category.category}</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {category.pages.map((page) => (
                          <Button
                            key={page.to}
                            variant={location.pathname === page.to || (page.to === '/app' && (location.pathname === '/app' || location.pathname === '/app/dashboard')) ? "default" : "ghost"}
                            size="sm"
                            className="justify-start gap-2 h-10"
                            onClick={() => {
                              navigate(page.to);
                              setShowAllPages(false);
                            }}
                          >
                            <span className="text-sm">{page.icon}</span>
                            <span className="text-xs truncate">{page.label}</span>
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full w-14 h-14 p-0 border-2 border-primary shadow-lg bg-card/80 flex items-center justify-center hover:shadow-[0_0_0_6px_rgba(167,139,250,0.10)] transition" aria-label="Profile">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={avatar} alt="User Avatar" />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{profile?.display_name || user?.email}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {userTier === 'admin' && <Shield className="w-3 h-3 text-red-500" />}
                      {userTier === 'teacher' && <Crown className="w-3 h-3 text-purple-500" />}
                      {userTier === 'paid' && <Star className="w-3 h-3 text-blue-500" />}
                      {userTier === 'free' && <User className="w-3 h-3 text-gray-500" />}
                      <span className="text-xs text-muted-foreground capitalize">{userTier}</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/app/profile')}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/app/settings')}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem onClick={() => navigate('/app/admin')}>
                    <Shield className="mr-2 h-4 w-4" />
                    <span>Admin Panel</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-red-600 focus:text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <ThemeToggle />
          </div>
        </aside>
        {/* Main content area */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0 relative">
          {/* Global top header - full width, brand left, pills center, actions right */}
          <header className="fixed inset-x-0 top-0 z-30 w-full bg-transparent">
            <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center gap-4">
              {/* Brand chip */}
              <button onClick={() => navigate('/app/dashboard')} className="px-4 py-2 rounded-full border border-border bg-glass-bg/80 backdrop-blur-sm shadow-sm text-foreground text-[18px] font-medium hover:bg-glass-bg transition-all duration-200">HCB</button>

              {/* Right‑centered pill navigation with app pages */}
              <nav className="flex flex-1 justify-end">
                <div className="inline-flex items-center gap-2 rounded-full bg-glass-bg/70 backdrop-blur-sm border border-glass-border px-2 py-2 shadow-inner">
                  {[
                    { to: '/app/dashboard', label: 'Dashboard', requiredTier: 'free' as const },
                    { to: '/app/courses', label: 'Learning', requiredTier: 'paid' as const },
                    { to: '/app/habits', label: 'Habits', requiredTier: 'free' as const },
                    { to: '/app/social', label: 'Community', requiredTier: 'paid' as const },
                    { to: '/app/analytics', label: 'Analytics', requiredTier: 'paid' as const },
                  ].filter(item => {
                    const tierOrder = { free: 0, paid: 1, teacher: 2, admin: 3 };
                    const userTierLevel = tierOrder[userTier as keyof typeof tierOrder];
                    const requiredTierLevel = tierOrder[item.requiredTier];
                    return userTierLevel >= requiredTierLevel;
                  }).map((item) => (
                    <NavLink key={item.to} to={item.to} className={({ isActive }) => `px-4 py-2 rounded-full text-[14px] font-medium transition-all duration-200 ${isActive ? 'bg-primary text-primary-foreground shadow' : 'text-foreground/80 hover:bg-glass-bg hover:text-foreground'}`}>{item.label}</NavLink>
                  ))}
                </div>
              </nav>

              {/* Actions: Theme toggle, bell, avatar */}
              <div className="flex items-center gap-2">
                <HeaderThemeToggle />
                <button className="w-9 h-9 rounded-full bg-glass-bg backdrop-blur-sm shadow border border-glass-border flex items-center justify-center hover:shadow-md transition-all duration-200" aria-label="Notifications">
                  <Bell className="w-4 h-4 text-foreground" />
                </button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="w-9 h-9 rounded-full bg-glass-bg backdrop-blur-sm shadow border border-glass-border flex items-center justify-center hover:shadow-lg transition-all duration-200" aria-label="Profile">
                      <Avatar className="w-7 h-7">
                        <AvatarImage src={avatar} alt="User Avatar" />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{profile?.display_name || user?.email}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                        <div className="flex items-center gap-1 mt-1">
                          {userTier === 'admin' && <Shield className="w-3 h-3 text-red-500" />}
                          {userTier === 'teacher' && <Crown className="w-3 h-3 text-purple-500" />}
                          {userTier === 'paid' && <Star className="w-3 h-3 text-blue-500" />}
                          {userTier === 'free' && <User className="w-3 h-3 text-gray-500" />}
                          <span className="text-xs text-muted-foreground capitalize">{userTier}</span>
                        </div>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/app/profile')}>
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/app/settings')}>
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem onClick={() => navigate('/app/admin')}>
                        <Shield className="mr-2 h-4 w-4" />
                        <span>Admin Panel</span>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-red-600 focus:text-red-600">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>
          {/* Main page content */}
          <main className="flex-1 flex flex-col pt-24 pb-4 px-2 md:px-8 min-h-0 min-w-0 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
