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
  Languages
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

  // Fetch skills data
  useEffect(() => {
    const fetchSkillsData = async () => {
      if (!currentUserId) return;
      
      setSkillsLoading(true);
      try {
        // Initialize user skills if needed
        await SkillsServiceRebuilt.initializeUserSkills(currentUserId);
        
        const [skillsData, masterStatsData] = await Promise.all([
          SkillsServiceRebuilt.getUserSkills(currentUserId),
          SkillsServiceRebuilt.getUserMasterStats(currentUserId)
        ]);

        console.log('📊 PROFILE: Fetched skills data:', skillsData);
        console.log('📊 PROFILE: Fetched master stats data:', masterStatsData);
        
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
        
        // Build radar data using the simplified service
        const combinedData = await SkillsServiceRebuilt.getCombinedSkillData(currentUserId);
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
  }, [currentUserId]);

  // Refresh skills data periodically and when window gains focus
  useEffect(() => {
    if (!currentUserId) return;

    const refreshSkills = async () => {
      try {
        const [skillsData, masterStatsData] = await Promise.all([
          SkillsServiceRebuilt.getUserSkills(currentUserId),
          SkillsServiceRebuilt.getUserMasterStats(currentUserId)
        ]);
        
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
        
        // Also update radar data
        const combinedData = await SkillsServiceRebuilt.getCombinedSkillData(currentUserId);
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
        console.error('Error refreshing skills data:', error);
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
  const recentActivity = [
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
                    <AvatarImage src={profile.avatar_url} alt={profile.display_name || `${profile.first_name} ${profile.last_name}`} />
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
              
              <ResponsiveContainer width={550} height={550}>
                <RadarChart cx={275} cy={275} outerRadius={180} data={radarDataToShow}>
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
                  {!hasAnySkills && (
                    <div className="text-yellow-400 text-xs mt-1">
                      Showing demo data - complete activities to see your real progress!
                    </div>
                  )}
                </div>
          </Card>

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="achievements">Achievements</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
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

            <TabsContent value="achievements" className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5" />
                    Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {achievements.map((achievement) => (
                      <div
                        key={achievement.id}
                        className={`p-4 rounded-lg border ${
                          achievement.unlocked
                            ? 'bg-primary/5 border-primary/20'
                            : 'bg-muted/20 border-muted'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">{achievement.icon}</div>
                          <div className="flex-1">
                            <h4 className="font-medium">{achievement.title}</h4>
                            <p className="text-sm text-muted-foreground">{achievement.description}</p>
                            {achievement.unlocked && (
                              <p className="text-xs text-primary mt-1">
                                Unlocked {achievement.date}
                              </p>
                            )}
                          </div>
                          {achievement.unlocked ? (
                            <Badge variant="default" className="bg-primary">
                              <Award className="h-3 w-3 mr-1" />
                              Unlocked
                            </Badge>
                          ) : (
                            <Badge variant="outline">Locked</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activity" className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/20">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          {activity.type === 'habit' && <Target className="h-5 w-5 text-primary" />}
                          {activity.type === 'course' && <BookOpen className="h-5 w-5 text-primary" />}
                          {activity.type === 'achievement' && <Trophy className="h-5 w-5 text-primary" />}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{activity.title}</h4>
                          <p className="text-sm text-muted-foreground">{activity.time}</p>
                        </div>
                        <Badge variant="outline" className="gap-1">
                          <Zap className="h-3 w-3" />
                          +{activity.xp} XP
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Account Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Preferences */}
                  <div className="space-y-4">
                    <h4 className="font-medium">Preferences</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Theme</Label>
                        <select className="w-full border rounded p-2">
                          <option value="system">System</option>
                          <option value="light">Light</option>
                          <option value="dark">Dark</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>Language</Label>
                        <select className="w-full border rounded p-2">
                          <option value="en">English</option>
                          <option value="es">Español</option>
                          <option value="pt">Português</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Notifications */}
                  <div className="space-y-4">
                    <h4 className="font-medium">Notifications</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Bell className="h-4 w-4" />
                          <span>Push Notifications</span>
                        </div>
                        <input type="checkbox" defaultChecked className="rounded" />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          <span>Email Updates</span>
                        </div>
                        <input type="checkbox" defaultChecked className="rounded" />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Privacy & Security */}
                  <div className="space-y-4">
                    <h4 className="font-medium">Privacy & Security</h4>
                    <div className="space-y-3">
                      <Button variant="outline" className="w-full justify-start gap-2">
                        <Shield className="h-4 w-4" />
                        Change Password
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-2">
                        <User className="h-4 w-4" />
                        Privacy Settings
                      </Button>
                    </div>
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