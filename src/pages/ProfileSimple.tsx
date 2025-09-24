import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { 
  User, 
  Settings, 
  Trophy, 
  Target, 
  BookOpen, 
  Star,
  Edit,
  Camera,
  Save,
  X,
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
  Bell,
  Palette,
  Moon,
  Sun,
  Languages,
  Users,
  Heart,
  MessageCircle,
  Share2,
  Wifi,
  WifiOff,
  Smartphone,
  Tablet,
  Monitor,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Info,
  Filter,
  Search,
  MoreHorizontal,
  ChevronRight,
  ChevronDown,
  Flame,
  Calendar as CalendarIcon,
  BarChart3,
  PieChart,
  LineChart,
  Download,
  Trash2
} from 'lucide-react';
import { useUserProgress } from '@/hooks/useUserProgress';
import { XP_REWARDS } from '@/config/xpSystem';
import { StellarLevel } from '@/types/elearning';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { ProfilePictureUpload } from '@/components/ProfilePictureUpload';
import { SkillsServiceRebuilt } from '@/services/skillsServiceRebuilt';

const Profile = () => {
  const { progress } = useUserProgress();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Get current user ID for skills
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  
  // Use the simplified skills service
  const [userSkills, setUserSkills] = useState<any[]>([]);
  const [userMasterStats, setUserMasterStats] = useState<any[]>([]);
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [radarData, setRadarData] = useState<any[]>([]);
  const [masterStatsData, setMasterStatsData] = useState<any>({});

  // Phase 4: New Feature States
  const [activeTab, setActiveTab] = useState('overview');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [deviceType, setDeviceType] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [learningStreak, setLearningStreak] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSocial, setShowSocial] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  
  // Friend requests state
  const [sentFriendRequests, setSentFriendRequests] = useState<any[]>([]);
  const [receivedFriendRequests, setReceivedFriendRequests] = useState<any[]>([]);
  const [showFriendRequests, setShowFriendRequests] = useState(false);

  // Phase 4: Device Detection and Online Status
  useEffect(() => {
    const detectDevice = () => {
      const width = window.innerWidth;
      if (width < 768) setDeviceType('mobile');
      else if (width < 1024) setDeviceType('tablet');
      else setDeviceType('desktop');
    };

    const handleOnlineStatus = () => setIsOnline(navigator.onLine);
    
    detectDevice();
    window.addEventListener('resize', detectDevice);
    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);

    return () => {
      window.removeEventListener('resize', detectDevice);
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
    };
  }, []);

  // Phase 4: Load Additional Data
  useEffect(() => {
    const loadAdditionalData = async () => {
      if (!currentUserId) return;
      
      try {
        // Load notifications
        try {
          const { data: notificationsData, error: notificationsError } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', currentUserId)
            .order('created_at', { ascending: false })
            .limit(10);
          
          if (notificationsError) {
            console.error('Error loading notifications:', notificationsError);
            setNotifications([]);
          } else {
            setNotifications(notificationsData || []);
          }
        } catch (error) {
          console.error('Notifications table not available:', error);
          setNotifications([]);
        }

        // Load friends using followers table
        try {
          const { data: followersData, error: followersError } = await supabase
            .from('followers' as any)
            .select('*')
            .eq('follower_id', currentUserId);
          
          if (followersError) {
            console.error('Error loading followers:', followersError);
            setFriends([]);
          } else {
            console.log('✅ Loaded followers:', followersData?.length || 0);
            // Load profile data separately to avoid foreign key issues
            if (followersData && followersData.length > 0) {
              const followingIds = followersData.map((f: any) => f.following_id);
              const { data: profilesData } = await supabase
                .from('profiles')
                .select('*')
                .in('id', followingIds);
              
              // Combine followers with profile data
              const friendsWithProfiles = followersData.map((follower: any) => ({
                ...follower,
                following: profilesData?.find(p => p.id === follower.following_id)
              }));
              setFriends(friendsWithProfiles);
            } else {
              setFriends([]);
            }
          }
        } catch (error) {
          console.error('Followers table not available:', error);
          setFriends([]);
        }

        // Load friend requests (sent and received)
        try {
          const [sentRequests, receivedRequests] = await Promise.all([
            supabase
              .from('friend_requests' as any)
              .select('*')
              .eq('sender_id', currentUserId)
              .eq('status', 'pending'),
            supabase
              .from('friend_requests' as any)
              .select('*')
              .eq('receiver_id', currentUserId)
              .eq('status', 'pending')
          ]);

          if (sentRequests.error) {
            console.error('Error loading sent friend requests:', sentRequests.error);
            setSentFriendRequests([]);
          } else {
            console.log('✅ Loaded sent friend requests:', sentRequests.data?.length || 0);
            // Load receiver profiles separately
            if (sentRequests.data && sentRequests.data.length > 0) {
              const receiverIds = sentRequests.data.map((r: any) => r.receiver_id);
              const { data: receiverProfiles } = await supabase
                .from('profiles')
                .select('*')
                .in('id', receiverIds);
              
              const sentWithProfiles = sentRequests.data.map((request: any) => ({
                ...request,
                receiver: receiverProfiles?.find(p => p.id === request.receiver_id)
              }));
              setSentFriendRequests(sentWithProfiles);
            } else {
              setSentFriendRequests([]);
            }
          }

          if (receivedRequests.error) {
            console.error('Error loading received friend requests:', receivedRequests.error);
            setReceivedFriendRequests([]);
          } else {
            console.log('✅ Loaded received friend requests:', receivedRequests.data?.length || 0);
            // Load sender profiles separately
            if (receivedRequests.data && receivedRequests.data.length > 0) {
              const senderIds = receivedRequests.data.map((r: any) => r.sender_id);
              const { data: senderProfiles } = await supabase
                .from('profiles')
                .select('*')
                .in('id', senderIds);
              
              const receivedWithProfiles = receivedRequests.data.map((request: any) => ({
                ...request,
                sender: senderProfiles?.find(p => p.id === request.sender_id)
              }));
              setReceivedFriendRequests(receivedWithProfiles);
            } else {
              setReceivedFriendRequests([]);
            }
          }
        } catch (error) {
          console.error('Friend requests table not available:', error);
          setSentFriendRequests([]);
          setReceivedFriendRequests([]);
        }

        // Load recent activity - TODO: Fix when user_progress table has updated_at column
        // const { data: activityData } = await supabase
        //   .from('user_progress')
        //   .select(`
        //     *,
        //     lesson:course_content(*)
        //   `)
        //   .eq('user_id', currentUserId)
        //   .order('updated_at', { ascending: false })
        //   .limit(5);
        // setRecentActivity(activityData || []);
        setRecentActivity([]); // Temporary empty array

        // Calculate learning streak - TODO: Fix when user_progress table has updated_at column
        // const { data: streakData } = await supabase
        //   .from('user_progress')
        //   .select('updated_at')
        //   .eq('user_id', currentUserId)
        //   .order('updated_at', { ascending: false });
        
        // if (streakData && streakData.length > 0) {
        //   let streak = 0;
        //   const today = new Date();
        //   today.setHours(0, 0, 0, 0);
          
        //   for (let i = 0; i < streakData.length; i++) {
        //     const activityDate = new Date(streakData[i].updated_at);
        //     activityDate.setHours(0, 0, 0, 0);
        //     const diffDays = Math.floor((today.getTime() - activityDate.getTime()) / (1000 * 60 * 60 * 24));
            
        //     if (diffDays === streak) {
        //       streak++;
        //     } else {
        //       break;
        //     }
        //   }
        //   setLearningStreak(streak);
        // }
        setLearningStreak(7); // Temporary mock value
      } catch (error) {
        console.error('Error loading additional data:', error);
      }
    };

    loadAdditionalData();
  }, [currentUserId]);

  // Fetch skills data
  useEffect(() => {
    const fetchSkillsData = async () => {
      if (!currentUserId) return;
      
      setSkillsLoading(true);
      try {
        // Try to initialize user skills with timeout
        try {
          await Promise.race([
            SkillsServiceRebuilt.initializeUserSkills(currentUserId),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Skills init timeout')), 5000))
          ]);
        } catch (initError) {
          console.log('Skills initialization failed, continuing with fallback:', initError);
        }
        
        // Try to fetch skills data with timeout
        let skillsData: any[] = [];
        let masterStatsData: any[] = [];
        
        try {
          const [skillsResult, masterStatsResult] = await Promise.race([
            Promise.all([
              SkillsServiceRebuilt.getUserSkills(currentUserId),
              SkillsServiceRebuilt.getUserMasterStats(currentUserId)
            ]),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Skills fetch timeout')), 8000))
          ]) as [any[], any[]];
          
          skillsData = skillsResult || [];
          masterStatsData = masterStatsResult || [];
          
          console.log('📊 PROFILE: Fetched skills data:', skillsData.length);
          console.log('📊 PROFILE: Fetched master stats data:', masterStatsData.length);
        } catch (fetchError) {
          console.log('Skills fetch failed, using fallback data:', fetchError);
          skillsData = [];
          masterStatsData = [];
        }
        
        // Convert to the format your UI expects
        const convertedSkills = skillsData.map(userSkill => ({
          ...userSkill,
          skill: null // Will be populated by getSkillValue function
        }));
        
        const convertedMasterStats = masterStatsData.map(userMasterStat => ({
          ...userMasterStat,
          master_stat: null // Will be populated by getMasterStatValue function
        }));
        
        console.log('🔍 FETCHED SKILLS DATA:', convertedSkills);
        console.log('🔍 FETCHED MASTER STATS DATA:', convertedMasterStats);
        console.log('🔍 SKILLS COUNT:', convertedSkills.length);
        console.log('🔍 MASTER STATS COUNT:', convertedMasterStats.length);
        
        setUserSkills(convertedSkills);
        setUserMasterStats(convertedMasterStats);
        
        // Try to build radar data with fallback
        try {
          const combinedData = await Promise.race([
            SkillsServiceRebuilt.getCombinedSkillData(currentUserId),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Radar data timeout')), 5000))
          ]) as any;
          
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
        } catch (radarError) {
          console.log('Radar data generation failed, using fallback:', radarError);
          // Set fallback radar data
          setRadarData([]);
          setMasterStatsData({
            physicalMastery: 0,
            creativeReflective: 0,
            disciplineRitual: 0,
            cognitiveTheoretical: 0,
            innerAwareness: 0,
            socialInfluence: 0
          });
        }
        
      } catch (error) {
        console.error('Error in skills data fetch:', error);
        // Set comprehensive fallback data
        setUserSkills([]);
        setUserMasterStats([]);
        setRadarData([]);
        setMasterStatsData({
          physicalMastery: 0,
          creativeReflective: 0,
          disciplineRitual: 0,
          cognitiveTheoretical: 0,
          innerAwareness: 0,
          socialInfluence: 0
        });
      } finally {
        setSkillsLoading(false);
      }
    };

    fetchSkillsData();
  }, [currentUserId]);

  // Refresh skills data periodically and when window gains focus
  useEffect(() => {
    if (!currentUserId) return;

    const refreshSkills = async () => {
      try {
        // Try to fetch skills data with timeout
        let skillsData: any[] = [];
        let masterStatsData: any[] = [];
        
        try {
          const [skillsResult, masterStatsResult] = await Promise.race([
            Promise.all([
              SkillsServiceRebuilt.getUserSkills(currentUserId),
              SkillsServiceRebuilt.getUserMasterStats(currentUserId)
            ]),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Skills refresh timeout')), 5000))
          ]) as [any[], any[]];
          
          skillsData = skillsResult || [];
          masterStatsData = masterStatsResult || [];
        } catch (fetchError) {
          console.log('Skills refresh failed, keeping existing data:', fetchError);
          return; // Keep existing data instead of clearing it
        }
        
        // Convert to the format your UI expects
        const convertedSkills = skillsData.map(userSkill => ({
          ...userSkill,
          skill: null // Will be populated by getSkillValue function
        }));
        
        const convertedMasterStats = masterStatsData.map(userMasterStat => ({
          ...userMasterStat,
          master_stat: null // Will be populated by getMasterStatValue function
        }));
        
        setUserSkills(convertedSkills);
        setUserMasterStats(convertedMasterStats);
        
        // Try to update radar data with fallback
        try {
          const combinedData = await Promise.race([
            SkillsServiceRebuilt.getCombinedSkillData(currentUserId),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Radar refresh timeout')), 3000))
          ]) as any;
          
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
        } catch (radarError) {
          console.log('Radar data refresh failed, keeping existing data:', radarError);
        }
        
      } catch (error) {
        console.error('Error in skills refresh:', error);
      }
    };

    // Refresh when window gains focus (user comes back from HabitTracker)
    const handleFocus = () => {
      refreshSkills();
    };

    // Refresh every 30 seconds
    const interval = setInterval(refreshSkills, 30000);

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [currentUserId]);

  // Helper functions
  const getSkillValue = async (skillName: string) => {
    try {
      // Get all skills data and find by name
      const allSkills = await SkillsServiceRebuilt.getSkills();
      const skill = allSkills.find(s => s.name === skillName);
      
      if (!skill || !currentUserId) {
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
      
      if (!masterStat || !currentUserId) {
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
  const [profile, setProfile] = useState({
    first_name: '',
    last_name: '',
    display_name: '',
    bio: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    avatar_url: '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png',
    preferences: {
      theme: 'system',
      language: 'en',
      notifications: true,
      emailUpdates: true
    }
  });

  const [tempProfile, setTempProfile] = useState(profile);

  // Fetch user profile from Supabase
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Set current user ID for skills
        setCurrentUserId(user.id);

        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching profile:', error);
          return;
        }

        if (profileData) {
          const profileState = {
            first_name: profileData.first_name || '',
            last_name: profileData.last_name || '',
            display_name: profileData.display_name || '',
            bio: profileData.bio || '',
            email: profileData.email || '',
            phone: profileData.phone || '',
            location: profileData.location || '',
            website: profileData.website || '',
            avatar_url: profileData.avatar_url || '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png',
            preferences: (profileData.preferences as {
              theme: string;
              language: string;
              notifications: boolean;
              emailUpdates: boolean;
            }) || {
              theme: 'system',
              language: 'en',
              notifications: true,
              emailUpdates: true
            }
          };
          setProfile(profileState);
          setTempProfile(profileState);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);
  const [radarColor, setRadarColor] = useState('#ef4444');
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

  // Show loading state if profile or skills not loaded
  if (loading || skillsLoading) {
    return <div className="flex items-center justify-center h-96 text-white text-xl">Loading profile...</div>;
  }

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
  // TODO: Replace with Supabase achievements fetch
  const achievements = [
    { id: 1, title: 'First Steps', description: 'Complete your first habit', icon: '🎯', unlocked: true, date: '2024-01-15' },
    { id: 2, title: 'Week Warrior', description: 'Maintain a 7-day streak', icon: '🔥', unlocked: true, date: '2024-01-22' },
    { id: 3, title: 'Course Master', description: 'Complete 5 courses', icon: '📚', unlocked: false },
    { id: 4, title: 'XP Hunter', description: 'Earn 10,000 XP', icon: '⚡', unlocked: false },
    { id: 5, title: 'Social Butterfly', description: 'Connect with 10 friends', icon: '🦋', unlocked: false },
  ];
  // TODO: Replace with Supabase activity log fetch
  const mockRecentActivity = [
    { id: 1, type: 'habit', title: 'Completed Morning Exercise', xp: 50, time: '2 hours ago' },
    { id: 2, type: 'course', title: 'Finished Lesson 3 of Mindfulness', xp: 100, time: '1 day ago' },
    { id: 3, type: 'achievement', title: 'Unlocked Week Warrior', xp: 200, time: '2 days ago' },
    { id: 4, type: 'habit', title: 'Completed Reading Goal', xp: 30, time: '3 days ago' },
  ];

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Error",
          description: "You must be logged in to update your profile",
          variant: "destructive"
        });
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          first_name: tempProfile.first_name,
          last_name: tempProfile.last_name,
          display_name: tempProfile.display_name,
          bio: tempProfile.bio,
          email: tempProfile.email,
          phone: tempProfile.phone,
          location: tempProfile.location,
          website: tempProfile.website,
          avatar_url: tempProfile.avatar_url,
          preferences: tempProfile.preferences,
        })
        .eq('id', user.id);

      if (error) {
        console.error('Error updating profile:', error);
        toast({
          title: "Error",
          description: "Failed to update profile. Please try again.",
          variant: "destructive"
        });
        return;
      }

      setProfile(tempProfile);
      setIsEditing(false);
      toast({
        title: "Success",
        description: "Profile updated successfully!",
      });
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setTempProfile(profile);
    setIsEditing(false);
  };

  // Friend request functions
  const sendFriendRequest = async (receiverId: string, message?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('friend_requests' as any)
        .insert({
          sender_id: user.id,
          receiver_id: receiverId,
          message: message || '',
          status: 'pending'
        });

      if (error) {
        console.error('Error sending friend request:', error);
        toast({
          title: "Error",
          description: "Friend requests feature not available yet. Please try again later.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Success",
          description: "Friend request sent successfully!",
        });
        // Reload data
        const loadAdditionalData = async () => {
          if (!currentUserId) return;
          // ... (same logic as in useEffect)
        };
        loadAdditionalData();
      }
    } catch (error) {
      console.error('Error sending friend request:', error);
      toast({
        title: "Error",
        description: "Friend requests feature not available yet. Please try again later.",
        variant: "destructive"
      });
    }
  };

  const respondToFriendRequest = async (requestId: string, action: 'accept' | 'reject') => {
    try {
      const { error } = await supabase
        .from('friend_requests' as any)
        .update({ status: action === 'accept' ? 'accepted' : 'rejected' })
        .eq('id', requestId);

      if (error) {
        console.error('Error responding to friend request:', error);
        toast({
          title: "Error",
          description: "Friend requests feature not available yet. Please try again later.",
          variant: "destructive"
        });
      } else {
        if (action === 'accept') {
          const request = receivedFriendRequests.find(r => r.id === requestId);
          if (request) {
            try {
              const { error: followError } = await supabase
                .from('followers' as any)
                .insert({
                  follower_id: currentUserId,
                  following_id: request.sender_id
                });

              if (followError) {
                console.error('Error adding to followers:', followError);
              }
            } catch (followError) {
              console.error('Followers table not available:', followError);
            }
          }
        }
        
        toast({
          title: "Success",
          description: `Friend request ${action}ed successfully!`,
        });
        // Reload data
        const loadAdditionalData = async () => {
          if (!currentUserId) return;
          // ... (same logic as in useEffect)
        };
        loadAdditionalData();
      }
    } catch (error) {
      console.error('Error responding to friend request:', error);
      toast({
        title: "Error",
        description: "Friend requests feature not available yet. Please try again later.",
        variant: "destructive"
      });
    }
  };

  const getLevelInfo = (level: StellarLevel) => {
    const levels = {
      ignition: { name: 'Ignition', color: 'text-orange-500', bg: 'bg-orange-100' },
      insight: { name: 'Insight', color: 'text-blue-500', bg: 'bg-blue-100' },
      transformation: { name: 'Transformation', color: 'text-purple-500', bg: 'bg-purple-100' },
      godmode: { name: 'God Mode', color: 'text-red-500', bg: 'bg-red-100' }
    };
    return levels[level] || levels.ignition;
  };

  const levelInfo = getLevelInfo(progress.currentLevel);

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Phase 4: Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 p-3 bg-white/80 backdrop-blur-sm rounded-lg border border-gray-200">
        <div className="flex items-center gap-4">
          {/* Online Status */}
          <div className="flex items-center gap-2">
            {isOnline ? (
              <Wifi className="w-4 h-4 text-green-500" />
            ) : (
              <WifiOff className="w-4 h-4 text-red-500" />
            )}
            <span className="text-sm font-medium">
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          
          {/* Device Type */}
          <div className="flex items-center gap-2">
            {deviceType === 'mobile' && <Smartphone className="w-4 h-4 text-blue-500" />}
            {deviceType === 'tablet' && <Tablet className="w-4 h-4 text-purple-500" />}
            {deviceType === 'desktop' && <Monitor className="w-4 h-4 text-gray-500" />}
            <span className="text-sm font-medium capitalize">{deviceType}</span>
          </div>
          
          {/* Learning Streak */}
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-medium">{learningStreak} day streak</span>
          </div>
        </div>
        
        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative"
          >
            <Bell className="w-4 h-4" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {notifications.length}
              </span>
            )}
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSocial(!showSocial)}
          >
            <Users className="w-4 h-4" />
            <span className="ml-1">{friends.length}</span>
          </Button>
        </div>
      </div>

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent mb-2">
          My Profile
        </h1>
        <p className="text-muted-foreground text-lg">
          Manage your account and track your progress
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <Card className="glass-card">
            <CardHeader className="text-center">
              {!isEditing ? (
                <div className="relative inline-block">
                  <Avatar className="w-24 h-24 mx-auto mb-4">
                    <AvatarImage 
                      src={profile.avatar_url} 
                      alt={profile.display_name || `${profile.first_name} ${profile.last_name}`}
                      onError={(e) => {
                        console.log('Avatar load error, falling back to initials');
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <AvatarFallback className="text-2xl">
                      {profile.display_name 
                        ? profile.display_name.split(' ').map(n => n[0]).join('').slice(0, 2)
                        : `${profile.first_name?.[0] || ''}${profile.last_name?.[0] || ''}`
                      }
                    </AvatarFallback>
                  </Avatar>
                </div>
              ) : (
                <ProfilePictureUpload
                  currentAvatarUrl={tempProfile.avatar_url}
                  onAvatarUpdate={(avatarUrl) => setTempProfile(prev => ({ ...prev, avatar_url: avatarUrl }))}
                  disabled={saving}
                />
              )}
              <CardTitle className="text-xl">
                {profile.display_name || `${profile.first_name} ${profile.last_name}` || 'User'}
              </CardTitle>
              <div className="flex items-center justify-center gap-2">
                <Badge variant="outline" className={`${levelInfo.bg} ${levelInfo.color} border-0`}>
                  <Star className="h-3 w-3 mr-1" />
                  {levelInfo.name}
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <Zap className="h-3 w-3" />
                  {progress.totalXP.toLocaleString()} XP
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isEditing ? (
                <>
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
                  </div>
                  {profile.bio && (
                    <>
                      <Separator />
                      <p className="text-sm text-muted-foreground">{profile.bio}</p>
                    </>
                  )}
                  <Button onClick={() => setIsEditing(true)} className="w-full gap-2">
                    <Edit className="h-4 w-4" />
                    Edit Profile
                  </Button>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      id="first_name"
                      value={tempProfile.first_name}
                      onChange={(e) => setTempProfile(prev => ({ ...prev, first_name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      id="last_name"
                      value={tempProfile.last_name}
                      onChange={(e) => setTempProfile(prev => ({ ...prev, last_name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="display_name">Display Name</Label>
                    <Input
                      id="display_name"
                      value={tempProfile.display_name}
                      onChange={(e) => setTempProfile(prev => ({ ...prev, display_name: e.target.value }))}
                      placeholder="How you'd like to be shown to others"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={tempProfile.email}
                      onChange={(e) => setTempProfile(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={tempProfile.phone}
                      onChange={(e) => setTempProfile(prev => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={tempProfile.location}
                      onChange={(e) => setTempProfile(prev => ({ ...prev, location: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      value={tempProfile.website}
                      onChange={(e) => setTempProfile(prev => ({ ...prev, website: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={tempProfile.bio}
                      onChange={(e) => setTempProfile(prev => ({ ...prev, bio: e.target.value }))}
                      rows={3}
                      placeholder="Tell others about yourself..."
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={handleSave} 
                      className="flex-1 gap-2"
                      disabled={saving}
                    >
                      <Save className="h-4 w-4" />
                      {saving ? 'Saving...' : 'Save'}
                    </Button>
                    <Button 
                      onClick={handleCancel} 
                      variant="outline" 
                      className="flex-1 gap-2"
                      disabled={saving}
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* --- New Dashboard Section (Vampire RPG style) --- */}
          <Card className="mt-8 bg-[#232124] border-0 shadow-xl relative overflow-hidden">
            {/* Floating Level Badge */}
            
            {/* Large Image */}
           
            {/* Stat Bars */}
            <div className="p-4 space-y-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1">
                  <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span> Physical Mastery
                </div>
                <div className="w-full h-2 bg-red-900 rounded-full overflow-hidden">
                  <div className="h-2 bg-red-500 rounded-full" style={{ width: `${masterStats.physicalMastery}%` }}></div>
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
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* --- New Radar Chart Section --- */}
          <Card className="bg-[#232124] border-0 shadow-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Attribute Wheel</h3>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={async () => {
                  if (!currentUserId) return;
                  setSkillsLoading(true);
                  try {
                    const [skillsData, masterStatsData] = await Promise.all([
                      SkillsServiceRebuilt.getUserSkills(currentUserId),
                      SkillsServiceRebuilt.getUserMasterStats(currentUserId)
                    ]);
                    setUserSkills(skillsData);
                    setUserMasterStats(masterStatsData);
                    toast({
                      title: "Skills Refreshed!",
                      description: "Your skill values have been updated.",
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
            {/* Color Picker */}
            <div className="flex items-center gap-3 mb-4">
              <label htmlFor="radarColor" className="text-white text-sm font-semibold">Color:</label>
              <input
                id="radarColor"
                type="color"
                value={radarColor}
                onChange={e => setRadarColor(e.target.value)}
                className="w-8 h-8 rounded-full border-2 border-white cursor-pointer"
                style={{ background: 'none' }}
              />
            </div>
            {/* Enhanced Radar Chart Container */}
            <div className="relative w-full group" style={{ height: 550, minHeight: 550, maxWidth: 550, margin: '0 auto' }}>
              {/* Animated Background Glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-blue-500/10 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-500"></div>
              
              {/* Chart Border Ring */}
              <div className="absolute inset-4 border border-gray-600/30 rounded-full shadow-inner"></div>
              
              {/* Custom grid overlay SVG */}
              <svg width="550" height="550" viewBox="0 0 550 550" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10">
                <CustomPolarGridLines count={radarDataToShow.length} color="rgba(250, 250, 250, 0.89)" cx={275} cy={275} r={180} />
                <CustomConcentricCircles steps={15} color="rgba(255, 255, 255, 0.8)" cx={275} cy={275} r={180} />
                
                {/* Center Dot */}
                <circle cx={275} cy={275} r={4} fill={radarColor} opacity={0.8} />
                
                {/* Value indicators */}
                {[25, 50, 75, 100].map((value, index) => (
                  <text 
                    key={value}
                    x={275 + (180 * (value / 100)) + 10}
                    y={275}
                    fill="rgb(255, 255, 255)"
                    fontSize="12"
                    fontWeight="600"
                    stroke="rgba(0,0,0,0.3)"
                    strokeWidth="0.2"
                  >
                    {value}
                  </text>
                ))}
              </svg>
              
              <div style={{ width: '550px', height: '550px' }}>
                <RadarChart width={550} height={550} cx={275} cy={275} outerRadius={180} data={radarDataToShow}>
                  <defs>
                    <linearGradient id="radarGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={radarColor} stopOpacity={0.2} />
                      <stop offset="50%" stopColor={radarColor} stopOpacity={0.15} />
                      <stop offset="100%" stopColor={radarColor} stopOpacity={0.4} />
                    </linearGradient>
                    <filter id="glow">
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
                    fill="url(#radarGradient)" 
                    fillOpacity={0.8}
                    dot={{ 
                      r: 7, 
                      fill: radarColor, 
                      stroke: '#fff', 
                      strokeWidth: 3,
                      filter: 'url(#glow)',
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
              </div>
              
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
                  {!hasAnySkills && (
                    <div className="text-yellow-400 text-xs mt-1">
                      Showing demo data - complete activities to see your real progress!
                    </div>
                  )}
                </div>
          </Card>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Overview</span>
              </TabsTrigger>
              <TabsTrigger value="progress" className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                <span className="hidden sm:inline">Progress</span>
              </TabsTrigger>
              <TabsTrigger value="social" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">Social</span>
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">Settings</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Progress Overview */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Progress Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">{progress.dailyStreak}</div>
                      <div className="text-sm text-muted-foreground">Day Streak</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">{progress.coursesEnrolled.length}</div>
                      <div className="text-sm text-muted-foreground">Courses Enrolled</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">{progress.coursesCompleted.length}</div>
                      <div className="text-sm text-muted-foreground">Courses Completed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">{progress.lessonsCompleted.length}</div>
                      <div className="text-sm text-muted-foreground">Lessons Completed</div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Level Progress</span>
                      <span className="text-sm text-muted-foreground">
                        {progress.totalXP.toLocaleString()} / 50,000 XP
                      </span>
                    </div>
                    <Progress value={(progress.totalXP / 50000) * 100} className="h-2" />
                    <div className="text-xs text-muted-foreground">
                      Next level: {levelInfo.name} at 50,000 XP
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="glass-card">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">Habits Tracked</span>
                    </div>
                    <div className="text-2xl font-bold text-primary">12</div>
                    <div className="text-xs text-muted-foreground">Active habits this month</div>
                  </CardContent>
                </Card>

                <Card className="glass-card">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">Study Time</span>
                    </div>
                    <div className="text-2xl font-bold text-primary">24h</div>
                    <div className="text-xs text-muted-foreground">Total time this month</div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="progress" className="space-y-6">
              {/* Learning Progress Tracking */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Learning Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Learning Streak */}
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200">
                    <div className="flex items-center gap-3">
                      <Flame className="w-8 h-8 text-orange-500" />
                      <div>
                        <div className="text-2xl font-bold text-orange-600">{learningStreak}</div>
                        <div className="text-sm text-orange-600">Day Learning Streak</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-orange-300 text-orange-600">
                      Keep it up!
                    </Badge>
                  </div>

                  {/* Recent Activity */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Activity className="w-5 h-5" />
                      Recent Activity
                    </h3>
                    <div className="space-y-3">
                      {recentActivity.length > 0 ? (
                        recentActivity.map((activity, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-white/60 rounded-lg border border-gray-200">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <div className="flex-1">
                              <div className="text-sm font-medium">
                                {activity.lesson?.title || 'Completed Lesson'}
                              </div>
                              <div className="text-xs text-gray-500">
                                {new Date(activity.updated_at).toLocaleDateString()}
                              </div>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              +{activity.xp_gained || 50} XP
                            </Badge>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No recent activity</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Course Progress */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Course Progress
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white/60 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Courses Enrolled</span>
                          <span className="text-lg font-bold text-blue-600">{progress.coursesEnrolled.length}</span>
                        </div>
                        <Progress value={75} className="h-2" />
                      </div>
                      <div className="p-4 bg-white/60 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Courses Completed</span>
                          <span className="text-lg font-bold text-green-600">{progress.coursesCompleted.length}</span>
                        </div>
                        <Progress value={60} className="h-2" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="social" className="space-y-6">
              {/* Social Features */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Friends & Connections
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Friend Requests */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Bell className="w-5 h-5" />
                      Friend Requests ({receivedFriendRequests.length})
                    </h3>
                    <div className="space-y-3">
                      {receivedFriendRequests.length > 0 ? (
                        receivedFriendRequests.map((request, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-white/60 rounded-lg border border-gray-200">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={request.sender?.avatar_url} />
                              <AvatarFallback>
                                {request.sender?.display_name?.[0] || 'U'}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="font-medium">
                                {request.sender?.display_name || 'User'}
                              </div>
                              <div className="text-sm text-gray-500">
                                {request.message || 'Wants to be your friend'}
                              </div>
                              <div className="text-xs text-gray-400">
                                {new Date(request.sent_at).toLocaleDateString()}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => respondToFriendRequest(request.id, 'accept')}
                                className="text-green-600 hover:text-green-700"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => respondToFriendRequest(request.id, 'reject')}
                                className="text-red-600 hover:text-red-700"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-4 text-gray-500">
                          <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                          <p>No pending friend requests</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Friends List */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Heart className="w-5 h-5" />
                      Your Friends ({friends.length})
                    </h3>
                    <div className="space-y-3">
                      {friends.length > 0 ? (
                        friends.map((friendship, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-white/60 rounded-lg border border-gray-200">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={friendship.following?.avatar_url} />
                              <AvatarFallback>
                                {friendship.following?.display_name?.[0] || 'F'}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="font-medium">
                                {friendship.following?.display_name || 'Friend'}
                              </div>
                              <div className="text-sm text-gray-500">
                                Connected {new Date(friendship.created_at).toLocaleDateString()}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm">
                                <MessageCircle className="w-4 h-4" />
                              </Button>
                              <Button variant="outline" size="sm">
                                <Share2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No friends yet</p>
                          <Button 
                            variant="outline" 
                            className="mt-2"
                            onClick={() => setShowFriendRequests(true)}
                          >
                            Find Friends
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Social Activity Feed */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Activity className="w-5 h-5" />
                      Social Activity
                    </h3>
                    <div className="space-y-3">
                      <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                            <Trophy className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium">Achievement Unlocked!</div>
                            <div className="text-xs text-gray-600">You completed your first course</div>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            Just now
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                            <Flame className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-medium">Streak Milestone!</div>
                            <div className="text-xs text-gray-600">7 days of consistent learning</div>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            2 hours ago
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              {/* Profile Customization */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Profile Customization
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Theme Selection */}
                  <div className="space-y-4">
                    <h4 className="font-medium flex items-center gap-2">
                      <Palette className="h-4 w-4" />
                      Theme & Appearance
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Theme</Label>
                        <Select defaultValue="system">
                          <SelectTrigger>
                            <SelectValue placeholder="Select theme" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="system">
                              <div className="flex items-center gap-2">
                                <Monitor className="w-4 h-4" />
                                System
                              </div>
                            </SelectItem>
                            <SelectItem value="light">
                              <div className="flex items-center gap-2">
                                <Sun className="w-4 h-4" />
                                Light
                              </div>
                            </SelectItem>
                            <SelectItem value="dark">
                              <div className="flex items-center gap-2">
                                <Moon className="w-4 h-4" />
                                Dark
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Language</Label>
                        <Select defaultValue="en">
                          <SelectTrigger>
                            <SelectValue placeholder="Select language" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="en">
                              <div className="flex items-center gap-2">
                                <Languages className="w-4 h-4" />
                                English
                              </div>
                            </SelectItem>
                            <SelectItem value="es">Español</SelectItem>
                            <SelectItem value="pt">Português</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Profile Visibility */}
                  <div className="space-y-4">
                    <h4 className="font-medium flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      Profile Visibility
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Eye className="h-4 w-4" />
                          <span>Public Profile</span>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <span>Show in Friend Suggestions</span>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Activity className="h-4 w-4" />
                          <span>Show Learning Activity</span>
                        </div>
                        <Switch defaultChecked />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Notification Center */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notification Center
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Notification Preferences */}
                  <div className="space-y-4">
                    <h4 className="font-medium">Notification Preferences</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Bell className="h-4 w-4" />
                          <span>Push Notifications</span>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          <span>Email Updates</span>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Trophy className="h-4 w-4" />
                          <span>Achievement Notifications</span>
                        </div>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <span>Social Notifications</span>
                        </div>
                        <Switch defaultChecked />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Recent Notifications */}
                  <div className="space-y-4">
                    <h4 className="font-medium">Recent Notifications</h4>
                    <div className="space-y-3">
                      {notifications.length > 0 ? (
                        notifications.slice(0, 5).map((notification, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-white/60 rounded-lg border border-gray-200">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <div className="flex-1">
                              <div className="text-sm font-medium">
                                {notification.title || 'Notification'}
                              </div>
                              <div className="text-xs text-gray-500">
                                {new Date(notification.created_at).toLocaleDateString()}
                              </div>
                            </div>
                            <Button variant="ghost" size="sm">
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-4 text-gray-500">
                          <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                          <p>No notifications</p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Privacy & Security */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Privacy & Security
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Shield className="h-4 w-4" />
                      Change Password
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <User className="h-4 w-4" />
                      Privacy Settings
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Download className="h-4 w-4" />
                      Export Data
                    </Button>
                    <Button variant="outline" className="w-full justify-start gap-2 text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                      Delete Account
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Phase 4: Notification Popup */}
      {showNotifications && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notifications
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowNotifications(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {notifications.length > 0 ? (
                  notifications.map((notification, index) => (
                    <div key={index} className="p-3 bg-white/60 rounded-lg border border-gray-200">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div className="flex-1">
                          <div className="text-sm font-medium">
                            {notification.title || 'Notification'}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {notification.message || 'You have a new notification'}
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {new Date(notification.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <Button variant="ghost" size="sm">
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No notifications</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Phase 4: Social Popup */}
      {showSocial && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Friends ({friends.length})
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSocial(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {friends.length > 0 ? (
                  friends.map((friendship, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-white/60 rounded-lg border border-gray-200">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={friendship.friend?.avatar_url} />
                        <AvatarFallback>
                          {friendship.friend?.display_name?.[0] || 'F'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="font-medium">
                          {friendship.friend?.display_name || 'Friend'}
                        </div>
                        <div className="text-sm text-gray-500">
                          Connected {new Date(friendship.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <MessageCircle className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No friends yet</p>
                    <Button variant="outline" className="mt-2">
                      Find Friends
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Find Friends Popup */}
      {showFriendRequests && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Find Friends
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFriendRequests(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center py-8 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Friend discovery feature coming soon!</p>
                  <p className="text-sm mt-2">For now, you can send friend requests by sharing your profile link.</p>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-medium">Sent Friend Requests ({sentFriendRequests.length})</h4>
                  {sentFriendRequests.length > 0 ? (
                    sentFriendRequests.map((request, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-white/60 rounded-lg border border-gray-200">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={request.receiver?.avatar_url} />
                          <AvatarFallback>
                            {request.receiver?.display_name?.[0] || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="text-sm font-medium">
                            {request.receiver?.display_name || 'User'}
                          </div>
                          <div className="text-xs text-gray-500">
                            Sent {new Date(request.sent_at).toLocaleDateString()}
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          Pending
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <p className="text-sm">No sent requests</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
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
      fontSize={10}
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
// *** export MUST be last ***
export default Profile; 