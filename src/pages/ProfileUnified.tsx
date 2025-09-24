import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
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
  Languages,
  MessageCircle,
  UserPlus,
  Users,
  Heart,
  MessageSquare,
  ArrowLeft,
  Check
} from 'lucide-react';
import { useUserProgress } from '@/hooks/useUserProgress';
import { XP_REWARDS } from '@/config/xpSystem';
import { StellarLevel } from '@/types/elearning';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { ProfilePictureUpload } from '@/components/ProfilePictureUpload';
import { UnifiedSkillsService, type SkillsDisplayData } from '@/services/unifiedSkillsService';
import { useUserRole } from '@/hooks/useUserRole';
import { getTierIcon, getTierColor, getTierDisplayName } from '@/utils/tierUtils';
import { UnifiedProfileService, type ProfileData } from '@/services/unifiedProfileService';
import { useProfileLoading } from '@/hooks/useProfileLoading';
import { useProfileLoadingState } from '@/services/loadingStateService';

// Use the unified ProfileData interface from the service
type PublicProfileData = ProfileData;

interface FriendStatus {
  status: 'none' | 'pending' | 'accepted' | 'blocked';
  isIncoming: boolean;
}

const ProfileUnified = () => {
  const { userId } = useParams<{ userId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isAdmin } = useUserRole();
  const { progress } = useUserProgress();
  
  // Mode detection
  const isPublicProfile = !!userId;
  const isOwnProfile = !userId || userId === 'me';
  
  // State management
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [friendStatus, setFriendStatus] = useState<FriendStatus>({ status: 'none', isIncoming: false });
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [radarColor, setRadarColor] = useState('#ef4444');
  
  // Get current user ID for skills
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  const [currentUserLoading, setCurrentUserLoading] = useState(true);
  
  // Determine the target user ID for profile loading
  const targetUserId = userId || (isOwnProfile ? currentUserId : undefined);
  
  // Show loading state while determining target user ID
  if (currentUserLoading && isOwnProfile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }
  
  // Use the new profile loading hook (only when we have a valid targetUserId)
  const {
    profile,
    loading,
    error: profileError,
    retry: retryProfile,
    refresh: refreshProfile,
    clearError: clearProfileError,
    isRetrying,
    canRetry
  } = useProfileLoading(targetUserId || undefined, {
    maxRetries: 3,
    retryDelay: 1000,
    timeout: 10000,
    enableAutoRetry: true,
    enableCaching: true
  });
  
  // Debug logging
  console.log('🔍 ProfileUnified Debug:', {
    userId,
    currentUserId,
    isOwnProfile,
    targetUserId,
    currentUserLoading,
    loading,
    profileError
  });
  
  // Skills and stats
  const [skillsData, setSkillsData] = useState<SkillsDisplayData>({
    userSkills: [],
    userMasterStats: [],
    radarData: [],
    masterStatsData: {}
  });
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [skillsError, setSkillsError] = useState<string | null>(null);

  // Fetch current user
  useEffect(() => {
    const fetchCurrentUser = async () => {
      console.log('🔄 Fetching current user...');
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        console.log('👤 Current user result:', { user: user?.id, error });
        
        if (user) {
          setCurrentUserId(user.id);
          setCurrentUser(user);
          console.log('✅ Current user set:', user.id);
        } else {
          console.log('❌ No current user found');
        }
      } catch (error) {
        console.error('❌ Error fetching current user:', error);
      } finally {
        console.log('🏁 Setting currentUserLoading to false');
        setCurrentUserLoading(false);
      }
    };
    fetchCurrentUser();
  }, []);

  // Handle profile loading errors
  useEffect(() => {
    if (profileError) {
      toast({
        title: "Profile Loading Error",
        description: profileError,
        variant: "destructive",
        action: canRetry ? {
          label: "Retry",
          onClick: retryProfile
        } : undefined
      });
    }
  }, [profileError, canRetry, retryProfile, toast]);

  // Fetch skills data using unified service
  useEffect(() => {
    const fetchSkillsData = async () => {
      if (!targetUserId) return;
      
      setSkillsLoading(true);
      setSkillsError(null);
      
      try {
        console.log('🔄 Fetching skills data for user:', targetUserId);
        
        // Get complete skills display data
        const displayData = await UnifiedSkillsService.getSkillsDisplayData(targetUserId);
        
        console.log('✅ Skills data fetched successfully:', {
          userSkills: displayData.userSkills.length,
          userMasterStats: displayData.userMasterStats.length,
          radarData: displayData.radarData.length,
          masterStatsData: Object.keys(displayData.masterStatsData).length
        });
        
        setSkillsData(displayData);
        
      } catch (error) {
        console.error('❌ Error fetching skills data:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to load skills data';
        setSkillsError(errorMessage);
        
        toast({
          title: "Skills Loading Error",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setSkillsLoading(false);
      }
    };

    fetchSkillsData();
  }, [targetUserId, toast]);

  // Fetch friend status for public profiles
  useEffect(() => {
    const fetchFriendStatus = async () => {
      if (!isPublicProfile || !currentUser || !userId) return;

      try {
        const { data: friendship } = await supabase
          .from('friendships')
          .select('*')
          .or(`user_id.eq.${currentUser.id},friend_id.eq.${currentUser.id}`)
          .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
          .single();

        if (friendship) {
          const isIncoming = friendship.friend_id === currentUser.id;
          setFriendStatus({
            status: friendship.status,
            isIncoming
          });
        }
      } catch (error) {
        console.log('No friendship found or error:', error);
      }
    };

    fetchFriendStatus();
  }, [isPublicProfile, currentUser, userId]);

  // Handle profile save using unified service
  const handleSave = async () => {
    if (!profile || !currentUser) return;

    setSaving(true);
    try {
      const success = await UnifiedProfileService.updateProfile(currentUser.id, {
        first_name: profile.first_name,
        last_name: profile.last_name,
        display_name: profile.display_name,
        bio: profile.bio,
        phone: profile.phone,
        location: profile.location,
        website: profile.website,
      });

      if (success) {
        toast({
          title: "Success",
          description: "Profile updated successfully",
        });
        setIsEditing(false);
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Handle friend actions
  const handleFriendAction = async (action: 'add' | 'remove' | 'accept' | 'decline') => {
    if (!currentUser || !userId) return;

    try {
      switch (action) {
        case 'add':
          await supabase.from('friendships').insert({
            user_id: currentUser.id,
            friend_id: userId,
            status: 'pending'
          });
          setFriendStatus({ status: 'pending', isIncoming: false });
          break;
        case 'remove':
          await supabase.from('friendships')
            .delete()
            .or(`user_id.eq.${currentUser.id},friend_id.eq.${currentUser.id}`)
            .or(`user_id.eq.${userId},friend_id.eq.${userId}`);
          setFriendStatus({ status: 'none', isIncoming: false });
          break;
        case 'accept':
          await supabase.from('friendships')
            .update({ status: 'accepted' })
            .eq('friend_id', currentUser.id)
            .eq('user_id', userId);
          setFriendStatus({ status: 'accepted', isIncoming: false });
          break;
        case 'decline':
          await supabase.from('friendships')
            .delete()
            .eq('friend_id', currentUser.id)
            .eq('user_id', userId);
          setFriendStatus({ status: 'none', isIncoming: false });
          break;
      }

      toast({
        title: "Success",
        description: `Friend request ${action === 'add' ? 'sent' : action === 'accept' ? 'accepted' : action === 'decline' ? 'declined' : 'removed'}`,
      });
    } catch (error) {
      console.error('Error with friend action:', error);
      toast({
        title: "Error",
        description: "Failed to process friend action",
        variant: "destructive",
      });
    }
  };

  // Don't render main content if we don't have a valid targetUserId
  if (!targetUserId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="text-red-600">
            <User className="h-8 w-8 mx-auto" />
          </div>
          <div>
            <p className="text-lg font-medium text-red-600">Invalid Profile</p>
            <p className="text-sm text-muted-foreground">Unable to determine profile to load</p>
          </div>
          <Button onClick={() => navigate('/app/dashboard')}>
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <div>
            <p className="text-lg font-medium">Loading profile...</p>
            {isRetrying && (
              <p className="text-sm text-muted-foreground">
                Retrying... (Attempt {profileError ? 'retry' : 'initial'})
              </p>
            )}
          </div>
          {canRetry && profileError && (
            <button
              onClick={retryProfile}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Retry Loading
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Profile Not Found</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>The requested profile could not be found.</p>
            {profileError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{profileError}</p>
              </div>
            )}
            <div className="flex gap-2">
              {canRetry && (
                <Button onClick={retryProfile} variant="outline">
                  Try Again
                </Button>
              )}
              <Button onClick={() => navigate('/app/dashboard')}>
                Go to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Safe profile data access with fallbacks
  const displayName = profile.display_name || 'Unknown User';
  const firstName = profile.first_name || '';
  const lastName = profile.last_name || '';
  const bio = profile.bio || '';
  const level = profile.level || 1;
  const totalXp = profile.total_xp || 0;
  const streakCount = profile.streak_count || 0;
  const subscriptionTier = profile.subscription_tier || 'free';
  const reachCount = profile.reach_count || 0;
  const avatarUrl = profile.avatar_url || '';
  const email = profile.email || '';
  const phone = profile.phone || '';
  const location = profile.location || '';
  const website = profile.website || '';

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {isPublicProfile && (
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          )}
          <h1 className="text-3xl font-bold">
            {isPublicProfile ? `${displayName || firstName}'s Profile` : 'My Profile'}
          </h1>
        </div>
        
        {isOwnProfile && !isEditing && (
          <Button onClick={() => setIsEditing(true)} className="gap-2">
            <Edit className="w-4 h-4" />
            Edit Profile
          </Button>
        )}
        
        {isOwnProfile && isEditing && (
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={saving} className="gap-2">
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="outline" onClick={() => setIsEditing(false)} className="gap-2">
              <X className="w-4 h-4" />
              Cancel
            </Button>
          </div>
        )}
      </div>

      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Avatar Section */}
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <Avatar className="w-32 h-32">
                  <AvatarImage src={profile.avatar_url} />
                  <AvatarFallback>
                    {profile.first_name?.charAt(0)}{profile.last_name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                {isOwnProfile && isEditing && (
                  <ProfilePictureUpload />
                )}
              </div>
              
              {/* Friend Actions for Public Profiles */}
              {isPublicProfile && !isOwnProfile && (
                <div className="flex flex-col gap-2 w-full">
                  {friendStatus.status === 'none' && (
                    <Button 
                      onClick={() => handleFriendAction('add')}
                      className="w-full gap-2"
                    >
                      <UserPlus className="w-4 h-4" />
                      Add Friend
                    </Button>
                  )}
                  
                  {friendStatus.status === 'pending' && !friendStatus.isIncoming && (
                    <Button variant="outline" className="w-full gap-2">
                      <Clock className="w-4 h-4" />
                      Request Sent
                    </Button>
                  )}
                  
                  {friendStatus.status === 'pending' && friendStatus.isIncoming && (
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => handleFriendAction('accept')}
                        className="flex-1 gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Accept
                      </Button>
                      <Button 
                        onClick={() => handleFriendAction('decline')}
                        variant="outline"
                        className="flex-1 gap-2"
                      >
                        <X className="w-4 h-4" />
                        Decline
                      </Button>
                    </div>
                  )}
                  
                  {friendStatus.status === 'accepted' && (
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => handleFriendAction('remove')}
                        variant="outline"
                        className="flex-1 gap-2"
                      >
                        <UserPlus className="w-4 h-4" />
                        Remove Friend
                      </Button>
                      <Button className="flex-1 gap-2">
                        <MessageCircle className="w-4 h-4" />
                        Message
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  {isEditing && isOwnProfile ? (
                    <Input
                      id="firstName"
                      value={profile.first_name}
                      onChange={(e) => setProfile({...profile, first_name: e.target.value})}
                    />
                  ) : (
                    <p className="text-lg font-medium">{profile.first_name}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  {isEditing && isOwnProfile ? (
                    <Input
                      id="lastName"
                      value={profile.last_name}
                      onChange={(e) => setProfile({...profile, last_name: e.target.value})}
                    />
                  ) : (
                    <p className="text-lg font-medium">{profile.last_name}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="displayName">Display Name</Label>
                  {isEditing && isOwnProfile ? (
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => setProfile({...profile, display_name: e.target.value})}
                    />
                  ) : (
                    <p className="text-lg font-medium">{displayName}</p>
                  )}
                </div>
                
                <div>
                  <Label>Subscription Tier</Label>
                  <Badge className={`${getTierColor(profile.subscription_tier)} flex items-center gap-2 w-fit`}>
                    {getTierIcon(profile.subscription_tier)}
                    {getTierDisplayName(profile.subscription_tier)}
                  </Badge>
                </div>
              </div>

              <div>
                <Label htmlFor="bio">Bio</Label>
                {isEditing && isOwnProfile ? (
                  <Textarea
                    id="bio"
                    value={profile.bio}
                    onChange={(e) => setProfile({...profile, bio: e.target.value})}
                    rows={3}
                  />
                ) : (
                  <p className="text-gray-600">{profile.bio || 'No bio available'}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <p className="text-gray-600">{profile.email}</p>
                </div>
                
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  {isEditing && isOwnProfile ? (
                    <Input
                      id="phone"
                      value={profile.phone}
                      onChange={(e) => setProfile({...profile, phone: e.target.value})}
                    />
                  ) : (
                    <p className="text-gray-600">{profile.phone || 'Not provided'}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="location">Location</Label>
                  {isEditing && isOwnProfile ? (
                    <Input
                      id="location"
                      value={profile.location}
                      onChange={(e) => setProfile({...profile, location: e.target.value})}
                    />
                  ) : (
                    <p className="text-gray-600">{profile.location || 'Not provided'}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="website">Website</Label>
                  {isEditing && isOwnProfile ? (
                    <Input
                      id="website"
                      value={profile.website}
                      onChange={(e) => setProfile({...profile, website: e.target.value})}
                    />
                  ) : (
                    <p className="text-gray-600">{profile.website || 'Not provided'}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Trophy className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Level</p>
                <p className="text-2xl font-bold">{profile.level}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <Zap className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total XP</p>
                <p className="text-2xl font-bold">{profile.total_xp.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500/10 rounded-lg">
                <Activity className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Streak</p>
                <p className="text-2xl font-bold">{profile.streak_count} days</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <Users className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Reach</p>
                <p className="text-2xl font-bold">{profile.reach_count}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Skills and Analytics */}
      <Tabs defaultValue="skills" className="space-y-4">
        <TabsList>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="skills" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Skills Overview</CardTitle>
            </CardHeader>
            <CardContent>
              {skillsLoading ? (
                <div className="flex items-center justify-center p-8">
                  <div className="text-center space-y-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-sm text-muted-foreground">Loading skills data...</p>
                  </div>
                </div>
              ) : skillsError ? (
                <div className="flex items-center justify-center p-8">
                  <div className="text-center space-y-4">
                    <div className="text-red-600">
                      <AlertCircle className="h-8 w-8 mx-auto" />
                    </div>
                    <div>
                      <p className="text-sm text-red-600 font-medium">Failed to load skills</p>
                      <p className="text-xs text-muted-foreground">{skillsError}</p>
                    </div>
                    <Button 
                      onClick={() => window.location.reload()} 
                      variant="outline" 
                      size="sm"
                    >
                      Retry
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Radar Chart */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Skills Radar</h3>
                        <ResponsiveContainer width="100%" height={300}>
                          <RadarChart data={skillsData.radarData}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="subject" />
                            <PolarRadiusAxis angle={90} domain={[0, 100]} />
                            <Radar
                              name="Skills"
                              dataKey="A"
                              stroke={radarColor}
                              fill={radarColor}
                              fillOpacity={0.3}
                            />
                            <Tooltip />
                          </RadarChart>
                        </ResponsiveContainer>
                  </div>

                  {/* Skills List */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Top Skills</h3>
                    <div className="space-y-3">
                      {skillsData.userSkills.slice(0, 5).map((skill, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="font-medium">{skill.skill_name}</span>
                          <div className="flex items-center gap-2">
                            <Progress value={skill.current_level} className="w-20" />
                            <span className="text-sm text-muted-foreground">
                              {skill.current_level}/100
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Master Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(skillsData.masterStatsData).map(([key, value]) => (
                  <div key={key} className="p-4 border rounded-lg">
                    <h4 className="font-semibold capitalize">{key.replace(/_/g, ' ')}</h4>
                    <p className="text-2xl font-bold text-blue-600">{value as number}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Achievements system coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProfileUnified;
