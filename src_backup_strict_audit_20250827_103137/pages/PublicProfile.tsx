import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  User, 
  Trophy, 
  Target, 
  BookOpen, 
  Star,
  Calendar,
  MapPin,
  Mail,
  Phone,
  Globe,
  Award,
  Zap,
  Clock,
  TrendingUp,
  Activity,
  Shield,
  MessageCircle,
  UserPlus,
  Users,
  Heart,
  MessageSquare,
  ArrowLeft,
  Check,
  X
} from 'lucide-react';
import { useUserProgress } from '@/hooks/useUserProgress';
import { XP_REWARDS } from '@/config/xpSystem';
import { StellarLevel } from '@/types/elearning';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { useUserRole } from '@/hooks/useUserRole';
import SkillsService from '@/services/skillsService';
import { SkillsServiceRebuilt } from '@/services/skillsServiceRebuilt';

interface PublicProfileData {
  id: string;
  first_name: string;
  last_name: string;
  display_name: string;
  avatar_url: string;
  bio: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  level: number;
  total_xp: number;
  streak_count: number;
  subscription_tier: string;
  reach_count: number;
  last_seen: string;
  created_at: string;
}

interface FriendStatus {
  status: 'none' | 'pending' | 'accepted' | 'blocked';
  isIncoming: boolean;
}

const PublicProfile = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isAdmin } = useUserRole();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [friendStatus, setFriendStatus] = useState<FriendStatus>({ status: 'none', isIncoming: false });
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [radarColor, setRadarColor] = useState('#ef4444');
  
  // Use the rebuilt skills service for the profile being viewed
  const [userSkills, setUserSkills] = useState<any[]>([]);
  const [userMasterStats, setUserMasterStats] = useState<any[]>([]);
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [radarData, setRadarData] = useState<any[]>([]);
  const [masterStatsData, setMasterStatsData] = useState<any>({});

  // Fetch skills data for the viewed profile
  useEffect(() => {
    const fetchSkillsData = async () => {
      if (!userId) return;
      
      setSkillsLoading(true);
      try {
        // Initialize user skills if needed
        await SkillsServiceRebuilt.initializeUserSkills(userId);
        
        const [skillsData, masterStatsDataRaw] = await Promise.all([
          SkillsServiceRebuilt.getUserSkills(userId),
          SkillsServiceRebuilt.getUserMasterStats(userId)
        ]);
        
        // Convert to the format the UI expects
        const convertedSkills = skillsData.map(userSkill => ({
          ...userSkill,
          skill: null // Will be populated by getSkillValue function
        }));
        
        const convertedMasterStats = masterStatsDataRaw.map(userMasterStat => ({
          ...userMasterStat,
          master_stat: null // Will be populated by getMasterStatValue function
        }));
        
        setUserSkills(convertedSkills);
        setUserMasterStats(convertedMasterStats);
        
        // Build radar data using the simplified service
        const combinedData = await SkillsServiceRebuilt.getCombinedSkillData(userId);
        const newRadarData = SkillsServiceRebuilt.getRadarChartData(combinedData);
        const newMasterStatsData = SkillsServiceRebuilt.getProgressBarData(combinedData);
        
        setRadarData(newRadarData);
        setMasterStatsData({
          physicalMastery: newMasterStatsData.find(ms => ms.name === 'Physical Mastery')?.value || 0,
          creativeReflective: newMasterStatsData.find(ms => ms.name === 'Creative & Reflective')?.value || 0,
          disciplineRitual: newMasterStatsData.find(ms => ms.name === 'Discipline & Ritual')?.value || 0,
          cognitiveTheoretical: newMasterStatsData.find(ms => ms.name === 'Cognitive & Theoretical')?.value || 0,
          innerAwareness: newMasterStatsData.find(ms => ms.name === 'Inner Awareness')?.value || 0,
          socialInfluence: newMasterStatsData.find(ms => ms.name === 'Social & Influence')?.value || 0
        });
        
      } catch (error) {
        console.error('Error fetching skills data:', error);
      } finally {
        setSkillsLoading(false);
      }
    };

    fetchSkillsData();
  }, [userId]);

  // Helper functions
  const getSkillValue = async (skillName: string) => {
    try {
      // Get all skills data and find by name
      const allSkills = await SkillsServiceRebuilt.getSkills();
      const skill = allSkills.find(s => s.name === skillName);
      
      if (!skill || !userId) {
        console.log(`Skill ${skillName}: 0 (not found or no user)`);
        return 0;
      }
      
      // Find user's progress for this skill
      const userSkill = userSkills.find(us => us.skill_id === skill.id);
      const value = userSkill?.current_value || 0;
      console.log(`Skill ${skillName}: ${value}`, userSkill);
      return value;
    } catch (error) {
      console.error('Error getting skill value:', error);
      return 0;
    }
  };

  const getMasterStatValue = async (masterStatName: string) => {
    try {
      // Get all master stats data and find by name
      const allMasterStats = await SkillsServiceRebuilt.getMasterStats();
      const masterStat = allMasterStats.find(ms => ms.name === masterStatName);
      
      if (!masterStat || !userId) {
        console.log(`Master Stat ${masterStatName}: 0 (not found or no user)`);
        return 0;
      }
      
      // Find user's progress for this master stat
      const userMasterStat = userMasterStats.find(ums => ums.master_stat_id === masterStat.id);
      const value = userMasterStat?.calculated_value || 0;
      console.log(`Master Stat ${masterStatName}: ${value}`, userMasterStat);
      return value;
    } catch (error) {
      console.error('Error getting master stat value:', error);
      return 0;
    }
  };

  // Use actual skill names from database - ordered counter-clockwise to match chart
  const radarSubjects = [
    'neuroscience_habit',    // 20. Top
    'psychology_habit',      // 19.
    'quantum_understanding_habit', // 18.
    'reading_habit',         // 17.
    'consistency_habit',     // 16.
    'ritual_discipline_habit', // 15.
    'habit_tracking_habit',  // 14.
    'awareness_habit',       // 13.
    'shadow_work_habit',     // 12.
    'meditation_habit',      // 11.
    'community_engagement_habit', // 10.
    'advocacy_habit',        // 9.
    'peer_coaching_habit',   // 8.
    'movement_habit',        // 7.
    'workout_habit',         // 6.
    'nutrition_habit',       // 5.
    'breathwork_habit',      // 4.
    'creative_expression_habit', // 3.
    'adaptation_habit',      // 2.
    'journaling_habit',      // 1.
  ];
  
  // Map database skill names to display names
  const skillDisplayNames = {
    'movement_habit': 'Movement',
    'workout_habit': 'Workout Habit',
    'nutrition_habit': 'Nutrition',
    'breathwork_habit': 'Breathwork',
    'creative_expression_habit': 'Creative Expression',
    'adaptation_habit': 'Adaptation',
    'journaling_habit': 'Journaling Habit',
    'neuroscience_habit': 'Neuroscience',
    'psychology_habit': 'Psychology',
    'quantum_understanding_habit': 'Quantum Understanding',
    'reading_habit': 'Reading',
    'consistency_habit': 'Consistency',
    'ritual_discipline_habit': 'Ritual Discipline',
    'habit_tracking_habit': 'Habit Tracking',
    'awareness_habit': 'Awareness',
    'shadow_work_habit': 'Shadow Work',
    'meditation_habit': 'Meditation Habit',
    'community_engagement_habit': 'Community Engagement',
    'advocacy_habit': 'Advocacy',
    'peer_coaching_habit': 'Peer Coaching',
  };

  // Fetch current user and profile data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        setCurrentUser(user);

        if (!user || !userId) return;

        // Check if it's own profile
        if (user.id === userId) {
          setIsOwnProfile(true);
          // Don't redirect - just show the public profile view
          // This prevents navigation loops
        }

        // Fetch profile data
        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();

        if (error) {
          console.error('Error fetching profile:', error);
          toast({
            title: "Error",
            description: "Profile not found",
            variant: "destructive"
          });
          navigate('/app/social');
          return;
        }

        // Map DB row (which lacks subscription_tier and reach_count) into view model defaults
        const mappedProfile: PublicProfileData = {
          id: profileData.id,
          first_name: profileData.first_name || '',
          last_name: profileData.last_name || '',
          display_name: profileData.display_name || '',
          avatar_url: profileData.avatar_url || '',
          bio: profileData.bio || '',
          email: profileData.email || '',
          phone: profileData.phone || '',
          location: profileData.location || '',
          website: profileData.website || '',
          level: profileData.level ?? 1,
          total_xp: profileData.total_xp ?? 0,
          streak_count: profileData.streak_count ?? 0,
          subscription_tier: (profileData.tier as string) || 'free',
          reach_count: 0,
          last_seen: profileData.last_seen || '',
          created_at: profileData.created_at || ''
        };
        setProfile(mappedProfile);

        // Check friend status
        const { data: friendData } = await supabase
          .from('friends')
          .select('*')
          .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
          .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
          .single();

        if (friendData) {
          const isIncoming = friendData.friend_id === user.id;
          setFriendStatus({
            status: friendData.status as 'pending' | 'accepted' | 'blocked',
            isIncoming
          });
        }
      } catch (error) {
        console.error('Error:', error);
        toast({
          title: "Error",
          description: "Failed to load profile",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, navigate, toast]);

  const handleFriendRequest = async () => {
    if (!currentUser || !profile) return;

    try {
      if (friendStatus.status === 'none') {
        // Send friend request
        const { error } = await supabase
          .from('friends')
          .insert([{
            user_id: currentUser.id,
            friend_id: profile.id,
            status: 'pending'
          }]);

        if (error) throw error;

        setFriendStatus({ status: 'pending', isIncoming: false });
        toast({
          title: "Friend Request Sent",
          description: "Your friend request has been sent!",
        });
      } else if (friendStatus.status === 'pending' && !friendStatus.isIncoming) {
        // Cancel friend request
        const { error } = await supabase
          .from('friends')
          .delete()
          .eq('user_id', currentUser.id)
          .eq('friend_id', profile.id);

        if (error) throw error;

        setFriendStatus({ status: 'none', isIncoming: false });
        toast({
          title: "Friend Request Cancelled",
          description: "Friend request has been cancelled",
        });
      }
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "Failed to process friend request",
        variant: "destructive"
      });
    }
  };

  const handleAcceptFriendRequest = async () => {
    if (!currentUser || !profile) return;

    try {
      const { error } = await supabase
        .from('friends')
        .update({ status: 'accepted', accepted_at: new Date().toISOString() })
        .eq('user_id', profile.id)
        .eq('friend_id', currentUser.id);

      if (error) throw error;

      setFriendStatus({ status: 'accepted', isIncoming: false });
      toast({
        title: "Friend Request Accepted",
        description: "You are now friends!",
      });
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "Failed to accept friend request",
        variant: "destructive"
      });
    }
  };

  const handleRejectFriendRequest = async () => {
    if (!currentUser || !profile) return;

    try {
      const { error } = await supabase
        .from('friends')
        .delete()
        .eq('user_id', profile.id)
        .eq('friend_id', currentUser.id);

      if (error) throw error;

      setFriendStatus({ status: 'none', isIncoming: false });
      toast({
        title: "Friend Request Rejected",
        description: "Friend request has been rejected",
      });
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "Failed to reject friend request",
        variant: "destructive"
      });
    }
  };

  const handleMessage = () => {
    // Navigate to messaging with this user
    navigate(`/app/messages/${profile?.id}`);
  };

  const getLevelInfo = (level: number) => {
    const levels: Record<number, { name: string; bg: string; color: string }> = {
      1: { name: 'Novice', bg: 'bg-gray-100', color: 'text-gray-700' },
      2: { name: 'Apprentice', bg: 'bg-blue-100', color: 'text-blue-700' },
      3: { name: 'Adept', bg: 'bg-green-100', color: 'text-green-700' },
      4: { name: 'Expert', bg: 'bg-purple-100', color: 'text-purple-700' },
      5: { name: 'Master', bg: 'bg-yellow-100', color: 'text-yellow-700' },
    };
    return levels[level] || levels[1];
  };

  const getSubscriptionTierInfo = (tier: string) => {
    const tiers: Record<string, { name: string; bg: string; color: string; icon: React.ReactNode }> = {
      'free': { name: 'Free User', bg: 'bg-gray-100', color: 'text-gray-700', icon: <User className="h-3 w-3" /> },
      'paid': { name: 'Premium', bg: 'bg-blue-100', color: 'text-blue-700', icon: <Star className="h-3 w-3" /> },
      'teacher': { name: 'Teacher', bg: 'bg-green-100', color: 'text-green-700', icon: <BookOpen className="h-3 w-3" /> },
      'admin': { name: 'Admin', bg: 'bg-red-100', color: 'text-red-700', icon: <Shield className="h-3 w-3" /> },
    };
    return tiers[tier] || tiers['free'];
  };

  if (loading || skillsLoading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
            <div className="lg:col-span-2">
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Profile Not Found</h1>
          <Button onClick={() => navigate('/app/social')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Community
          </Button>
        </div>
      </div>
    );
  }

  const levelInfo = getLevelInfo(profile.level);
  const tierInfo = getSubscriptionTierInfo(profile.subscription_tier);

  // If no skills data, show some sample data for demonstration
  const hasAnySkills = userSkills.length > 0;
                    const radarDataToShow = hasAnySkills && radarData.length > 0 ? radarData : radarSubjects.map(skillName => {
                    const displayName = skillDisplayNames[skillName] || skillName;
                    return {
                      subject: displayName,
                      value: Math.floor(Math.random() * 40) + 30, // Random values between 30-70 for better visibility
                      fullMark: 100
                    };
                  });

  // Use master stats from state
  const masterStats = masterStatsData;

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" onClick={() => window.history.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
            {profile.display_name || `${profile.first_name} ${profile.last_name}`}
          </h1>
          <p className="text-muted-foreground text-lg">Public Profile</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <Card className="glass-card">
            <CardHeader className="text-center">
              <div className="relative inline-block">
                <Avatar className="w-24 h-24 mx-auto mb-4">
                  <AvatarImage src={profile.avatar_url} alt={profile.display_name || `${profile.first_name} ${profile.last_name}`} />
                  <AvatarFallback className="text-2xl">
                    {profile.display_name 
                      ? profile.display_name.split(' ').map(n => n[0]).join('').slice(0, 2)
                      : `${profile.first_name?.[0] || ''}${profile.last_name?.[0] || ''}`
                    }
                  </AvatarFallback>
                </Avatar>
              </div>
              <CardTitle className="text-xl">
                {profile.display_name || `${profile.first_name} ${profile.last_name}` || 'User'}
              </CardTitle>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <Badge variant="outline" className={`${levelInfo.bg} ${levelInfo.color} border-0`}>
                  <Star className="h-3 w-3 mr-1" />
                  {levelInfo.name}
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <Zap className="h-3 w-3" />
                  {profile.total_xp.toLocaleString()} XP
                </Badge>
                <Badge variant="outline" className={`${tierInfo.bg} ${tierInfo.color} border-0`}>
                  {tierInfo.icon}
                  {tierInfo.name}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {profile.first_name && (
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.first_name} {profile.last_name}</span>
                  </div>
                )}
                {profile.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.email}</span>
                  </div>
                )}
                {profile.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.phone}</span>
                  </div>
                )}
                {profile.location && (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.location}</span>
                  </div>
                )}
                {profile.website && (
                  <div className="flex items-center gap-2 text-sm">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <span>{profile.website}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Member since {new Date(profile.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <span>Last seen {new Date(profile.last_seen).toLocaleDateString()}</span>
                </div>
              </div>
              {profile.bio && (
                <>
                  <Separator />
                  <p className="text-sm text-muted-foreground">{profile.bio}</p>
                </>
              )}
              
              {/* Action Buttons */}
              <div className="space-y-2">
                {friendStatus.status === 'none' && (
                  <Button onClick={handleFriendRequest} className="w-full gap-2">
                    <UserPlus className="h-4 w-4" />
                    Add Friend
                  </Button>
                )}
                
                {friendStatus.status === 'pending' && !friendStatus.isIncoming && (
                  <Button variant="outline" onClick={handleFriendRequest} className="w-full gap-2">
                    <X className="h-4 w-4" />
                    Cancel Request
                  </Button>
                )}
                
                {friendStatus.status === 'pending' && friendStatus.isIncoming && (
                  <div className="flex gap-2">
                    <Button onClick={handleAcceptFriendRequest} className="flex-1 gap-2">
                      <Check className="h-4 w-4" />
                      Accept
                    </Button>
                    <Button variant="outline" onClick={handleRejectFriendRequest} className="flex-1 gap-2">
                      <X className="h-4 w-4" />
                      Reject
                    </Button>
                  </div>
                )}
                
                {friendStatus.status === 'accepted' && (
                  <Button variant="outline" className="w-full gap-2" disabled>
                    <Users className="h-4 w-4" />
                    Friends
                  </Button>
                )}
                
                <Button onClick={handleMessage} className="w-full gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Send Message
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Stats Card */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Current Streak</span>
                <Badge variant="secondary">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  {profile.streak_count} days
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Reach</span>
                <Badge variant="secondary">
                  <Users className="h-3 w-3 mr-1" />
                  {profile.reach_count} people
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Level Progress</span>
                <span className="text-sm font-medium">{profile.level}</span>
              </div>
              <Progress value={(profile.total_xp % 1000) / 10} className="w-full" />
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="achievements">Achievements</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Learning Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                      <BookOpen className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                      <div className="text-2xl font-bold text-blue-600">0</div>
                      <div className="text-sm text-blue-600">Courses Completed</div>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                      <Target className="h-8 w-8 mx-auto mb-2 text-green-600" />
                      <div className="text-2xl font-bold text-green-600">{profile.streak_count}</div>
                      <div className="text-sm text-green-600">Current Streak</div>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                      <Trophy className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                      <div className="text-2xl font-bold text-purple-600">0</div>
                      <div className="text-sm text-purple-600">Achievements</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* --- Initiate Attribute Wheel --- */}
              <Card className="bg-[#232124] border-0 shadow-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">Initiate Attribute Wheel</h3>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={async () => {
                      if (!userId) return;
                      setSkillsLoading(true);
                      try {
                          const [skillsData, masterStatsData] = await Promise.all([
                            SkillsService.getUserSkills(userId),
                            SkillsService.getUserMasterStats(userId)
                          ]);
                        setUserSkills(skillsData);
                        setUserMasterStats(masterStatsData);
                        toast({
                          title: "Skills Refreshed!",
                          description: "Skill values have been updated.",
                        });
                      } catch (error) {
                        console.error('Error refreshing skills:', error);
                        toast({
                          title: "Error",
                          description: "Failed to refresh skills. Please try again.",
                          variant: "destructive"
                        });
                      } finally {
                        setSkillsLoading(false);
                      }
                    }}
                    disabled={skillsLoading}
                    className="text-white border-white hover:bg-white hover:text-black"
                  >
                    {skillsLoading ? "Refreshing..." : "🔄 Refresh"}
                  </Button>
                </div>
                {/* Enhanced Radar Chart Container */}
                <div className="relative w-full group" style={{ height: 550, minHeight: 550, maxWidth: 550, margin: '0 auto' }}>
                  {/* Animated Background Glow */}
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-blue-500/10 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-500"></div>
                  
                  {/* Chart Border Ring */}
                  <div className="absolute inset-4 border border-gray-600/30 rounded-full shadow-inner"></div>
                  
                  {/* Custom grid overlay SVG */}
                  <svg width="550" height="550" viewBox="0 0 550 550" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10">
                    <CustomPolarGridLines count={radarDataToShow.length} color="rgba(255,255,255,0.2)" cx={275} cy={275} r={180} />
                    <CustomConcentricCircles steps={5} color="rgba(150,150,150,0.4)" cx={275} cy={275} r={180} />
                    
                    {/* Center Dot */}
                    <circle cx={275} cy={275} r={4} fill={radarColor} opacity={0.8} />
                    
                    {/* Value indicators */}
                    {[25, 50, 75, 100].map((value, index) => (
                      <text 
                        key={value}
                        x={275 + (180 * (value / 100)) + 10}
                        y={275}
                        fill="rgba(255,255,255,0.7)"
                        fontSize="12"
                        fontWeight="600"
                        stroke="rgba(0,0,0,0.3)"
                        strokeWidth="0.5"
                      >
                        {value}
                      </text>
                    ))}
                  </svg>
                  
                  <ResponsiveContainer width={550} height={550}>
                    <RadarChart cx={275} cy={275} outerRadius={180} data={radarDataToShow}>
                      <defs>
                        <linearGradient id="radarGradientPublic" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={radarColor} stopOpacity={0.2} />
                          <stop offset="50%" stopColor={radarColor} stopOpacity={0.15} />
                          <stop offset="100%" stopColor={radarColor} stopOpacity={0.4} />
                        </linearGradient>
                        <filter id="glowPublic">
                          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                          <feMerge> 
                            <feMergeNode in="coloredBlur"/>
                            <feMergeNode in="SourceGraphic"/>
                          </feMerge>
                        </filter>
                      </defs>
                      
                      <CustomRadarAxes data={radarDataToShow} color={radarColor} />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={(props) => <CustomAngleTick {...props} />}
                        axisLine={false}
                        tickLine={false}
                      />
                      <PolarRadiusAxis 
                        angle={90} 
                        domain={[0, 100]} 
                        tick={false} 
                        axisLine={false} 
                      />
                      <Radar 
                        name="Profile" 
                        dataKey="value" 
                        stroke={radarColor} 
                        strokeWidth={3}
                        fill="url(#radarGradientPublic)" 
                        fillOpacity={0.8}
                        dot={{ 
                          r: 7, 
                          fill: radarColor, 
                          stroke: '#fff', 
                          strokeWidth: 3,
                          filter: 'url(#glowPublic)',
                          style: { animation: 'pulse 2s infinite' }
                        }}
                        animationDuration={1500}
                        animationBegin={0}
                      />
                      <Tooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-black/90 backdrop-blur-sm border border-gray-600/50 text-white rounded-lg p-4 shadow-2xl animate-in fade-in-0 zoom-in-95 duration-200">
                                <div className="font-bold text-lg mb-2 text-center" style={{ color: radarColor }}>
                                  {data.subject}
                                </div>
                                <div className="text-center space-y-1">
                                  <div className="text-2xl font-bold">
                                    {data.value.toFixed(1)}
                                  </div>
                                  <div className="text-xs text-gray-400">
                                    Skill Level
                                  </div>
                                  <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                                    <div 
                                      className="h-2 rounded-full transition-all duration-300"
                                      style={{ 
                                        width: `${data.value}%`,
                                        backgroundColor: radarColor,
                                        boxShadow: `0 0 10px ${radarColor}40`
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                        cursor={{ strokeDasharray: '5,5', stroke: radarColor, strokeWidth: 2 }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                  
                  {/* Interactive Hover Effects */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-4 right-4 text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="bg-black/50 rounded px-2 py-1">
                        Hover for details
                      </div>
                    </div>
                  </div>
                </div>
                {/* Attribution */}
                <div className="text-center mt-4">
                  <span className="text-gray-400 text-xs">Initiate Attribute Wheel</span>
                </div>
              </Card>

              {/* --- Skills Overview Progress Bars --- */}
              <Card className="bg-[#232124] border-0 shadow-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">Skills Overview</h3>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={async () => {
                      if (!userId) return;
                      setSkillsLoading(true);
                      try {
                          const [skillsData, masterStatsData] = await Promise.all([
                            SkillsService.getUserSkills(userId),
                            SkillsService.getUserMasterStats(userId)
                          ]);
                        setUserSkills(skillsData);
                        setUserMasterStats(masterStatsData);
                        toast({
                          title: "Skills Refreshed!",
                          description: "Skill values have been updated.",
                        });
                      } catch (error) {
                        console.error('Error refreshing skills:', error);
                        toast({
                          title: "Error",
                          description: "Failed to refresh skills. Please try again.",
                          variant: "destructive"
                        });
                      } finally {
                        setSkillsLoading(false);
                      }
                    }}
                    disabled={skillsLoading}
                    className="text-white border-white hover:bg-white hover:text-black"
                  >
                    {skillsLoading ? "Refreshing..." : "🔄 Refresh"}
                  </Button>
                </div>
                <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1">
                  <span className="w-3 h-3 rounded-full bg-red-400 inline-block"></span> Physical Mastery
                </div>
                <div className="w-full h-2 bg-red-900 rounded-full overflow-hidden">
                  <div className="h-2 bg-red-400 rounded-full" style={{ width: `${masterStats.physicalMastery}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1">
                  <span className="w-3 h-3 rounded-full bg-pink-400 inline-block"></span> Creative & Reflective
                </div>
                <div className="w-full h-2 bg-pink-900 rounded-full overflow-hidden">
                  <div className="h-2 bg-pink-400 rounded-full" style={{ width: `${masterStats.creativeReflective}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1">
                  <span className="w-3 h-3 rounded-full bg-purple-400 inline-block"></span> Discipline & Ritual
                </div>
                <div className="w-full h-2 bg-purple-900 rounded-full overflow-hidden">
                  <div className="h-2 bg-purple-400 rounded-full" style={{ width: `${masterStats.disciplineRitual}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1">
                  <span className="w-3 h-3 rounded-full bg-blue-400 inline-block"></span> Cognitive & Theoretical
                </div>
                <div className="w-full h-2 bg-blue-900 rounded-full overflow-hidden">
                  <div className="h-2 bg-blue-400 rounded-full" style={{ width: `${masterStats.cognitiveTheoretical}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1">
                  <span className="w-3 h-3 rounded-full bg-orange-400 inline-block"></span> Inner Awareness
                </div>
                <div className="w-full h-2 bg-orange-900 rounded-full overflow-hidden">
                  <div className="h-2 bg-orange-400 rounded-full" style={{ width: `${masterStats.innerAwareness}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1">
                  <span className="w-3 h-3 rounded-full bg-green-400 inline-block"></span> Social & Influence
                </div>
                <div className="w-full h-2 bg-green-900 rounded-full overflow-hidden">
                  <div className="h-2 bg-green-400 rounded-full" style={{ width: `${masterStats.socialInfluence}%` }}></div>
                </div>
              </div>
            </div>
          </Card>
            </TabsContent>

            <TabsContent value="achievements" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5" />
                    Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No achievements yet</p>
                    <p className="text-sm">Keep learning to unlock achievements!</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activity" className="space-y-6 mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No recent activity</p>
                    <p className="text-sm">Activity will appear here as they engage with the platform</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

// Custom radar chart components (same as Profile component)
function CustomRadarAxes({ data, color, cx = 200, cy = 200, r = 150 }: { data: any[]; color: string; cx?: number; cy?: number; r?: number }) {
  return data.map((_, index) => {
    const angle = (index * 360) / data.length - 90;
    const x1 = cx + Math.cos((angle * Math.PI) / 180) * 0;
    const y1 = cy + Math.sin((angle * Math.PI) / 180) * 0;
    const x2 = cx + Math.cos((angle * Math.PI) / 180) * r;
    const y2 = cy + Math.sin((angle * Math.PI) / 180) * r;
    
    return (
      <line
        key={`axis-${index}`}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={1}
        opacity={0.3}
      />
    );
  });
}

function CustomPolarGridLines({ count, color, cx = 200, cy = 200, r = 150 }: { count: number; color: string; cx?: number; cy?: number; r?: number }) {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index * 360) / count - 90;
    const x1 = cx + Math.cos((angle * Math.PI) / 180) * 0;
    const y1 = cy + Math.sin((angle * Math.PI) / 180) * 0;
    const x2 = cx + Math.cos((angle * Math.PI) / 180) * r;
    const y2 = cy + Math.sin((angle * Math.PI) / 180) * r;
    
    return (
      <line
        key={`grid-${index}`}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={1}
        opacity={0.1}
      />
    );
  });
}

function CustomConcentricCircles({ steps, color, cx = 200, cy = 200, r = 150 }: { steps: number; color: string; cx?: number; cy?: number; r?: number }) {
  return Array.from({ length: steps }, (_, index) => {
    const radius = (r * (index + 1)) / steps;
    return (
      <circle
        key={`circle-${index}`}
        cx={cx}
        cy={cy}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={1}
        opacity={0.1}
      />
    );
  });
}

function CustomAngleTick(props: any) {
  const { payload, x, y, textAnchor, ...rest } = props;
  return (
    <text
      x={x}
      y={y}
      textAnchor={textAnchor}
      fill="white"
      fontSize={14}
      fontWeight={700}
      style={{ 
        color: 'white !important',
        fill: 'white !important'
      }}
      className="text-white"
      {...rest}
    >
      {payload.value}
    </text>
  );
}

export default PublicProfile; 