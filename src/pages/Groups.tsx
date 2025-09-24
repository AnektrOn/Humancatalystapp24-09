import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Users, 
  Plus, 
  Search, 
  Filter,
  MoreVertical,
  Edit,
  Settings,
  MessageSquare,
  Calendar,
  Target,
  Zap,
  Crown,
  Shield,
  User,
  BookOpen,
  Briefcase,
  Heart,
  Trophy,
  Star,
  TrendingUp,
  Clock,
  MapPin,
  Globe,
  Lock,
  Unlock,
  Mail,
  Bell,
  Share2,
  Flag,
  Users2,
  UserPlus,
  UserMinus,
  Crown as CrownIcon,
  Shield as ShieldIcon,
  User as UserIcon
} from 'lucide-react';
import { Group, GroupType, GroupPrivacy } from '@/types/elearning';

// TODO: Replace mockGroups and all group state with Supabase groups, membership, and activity data
// TODO: Add loading and error state for groups fetch
// TODO: Add aria-labels and tabIndex to all interactive elements (buttons, filters, etc.)
// TODO: Remove all console.log and debug code
const mockGroups: Group[] = [
  {
    id: '1',
    name: 'React Developers Community',
    description: 'A community for React developers to share knowledge, ask questions, and collaborate on projects.',
    type: 'study',
    privacy: 'public',
    category: 'Frontend Development',
    tags: ['react', 'javascript', 'frontend', 'web-development'],
    memberCount: 1247,
    maxMembers: 2000,
    level: 15,
    xpReward: 50,
    isMember: true,
    isAdmin: false,
    isModerator: true,
    avatar: '/placeholder.svg',
    banner: '/placeholder.svg',
    rules: [
      'Be respectful to all members',
      'Share relevant content only',
      'No spam or self-promotion',
      'Help others learn and grow'
    ],
    challenges: ['1', '2', '3'],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    name: 'Mindfulness & Wellness',
    description: 'A supportive community focused on mental health, meditation, and personal wellness practices.',
    type: 'interest',
    privacy: 'public',
    category: 'Wellness',
    tags: ['mindfulness', 'meditation', 'wellness', 'mental-health'],
    memberCount: 892,
    maxMembers: 1000,
    level: 8,
    xpReward: 30,
    isMember: true,
    isAdmin: true,
    isModerator: true,
    avatar: '/placeholder.svg',
    banner: '/placeholder.svg',
    rules: [
      'Create a safe and supportive environment',
      'Share personal experiences respectfully',
      'No medical advice without credentials',
      'Practice kindness and empathy'
    ],
    challenges: ['4', '5'],
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-12'),
  },
  {
    id: '3',
    name: 'Productivity Masters',
    description: 'Advanced productivity techniques, time management strategies, and goal achievement methods.',
    type: 'project',
    privacy: 'invite-only',
    category: 'Productivity',
    tags: ['productivity', 'time-management', 'goals', 'efficiency'],
    memberCount: 156,
    maxMembers: 200,
    level: 12,
    xpReward: 75,
    isMember: true,
    isAdmin: false,
    isModerator: false,
    avatar: '/placeholder.svg',
    banner: '/placeholder.svg',
    rules: [
      'Share proven productivity methods',
      'Document your progress',
      'Support others in their goals',
      'Maintain high standards'
    ],
    challenges: ['6', '7', '8'],
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-18'),
  },
  {
    id: '4',
    name: 'JavaScript Fundamentals',
    description: 'Learn JavaScript from the ground up with structured lessons and hands-on projects.',
    type: 'study',
    privacy: 'public',
    category: 'Programming',
    tags: ['javascript', 'programming', 'beginners', 'coding'],
    memberCount: 2341,
    maxMembers: 3000,
    level: 5,
    xpReward: 25,
    isMember: false,
    isAdmin: false,
    isModerator: false,
    avatar: '/placeholder.svg',
    banner: '/placeholder.svg',
    rules: [
      'Ask questions freely',
      'Share your learning journey',
      'Help beginners',
      'Practice regularly'
    ],
    challenges: ['9', '10'],
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-20'),
  },
  {
    id: '5',
    name: 'Entrepreneurship Network',
    description: 'Connect with fellow entrepreneurs, share business insights, and grow your network.',
    type: 'mentorship',
    privacy: 'private',
    category: 'Business',
    tags: ['entrepreneurship', 'business', 'networking', 'startup'],
    memberCount: 89,
    maxMembers: 100,
    level: 20,
    xpReward: 100,
    isMember: false,
    isAdmin: false,
    isModerator: false,
    avatar: '/placeholder.svg',
    banner: '/placeholder.svg',
    rules: [
      'Professional conduct only',
      'Share valuable insights',
      'Respect confidentiality',
      'Support fellow entrepreneurs'
    ],
    challenges: ['11', '12'],
    createdAt: new Date('2024-01-08'),
    updatedAt: new Date('2024-01-16'),
  },
];

const groupTypes: { type: GroupType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { type: 'study', label: 'Study Groups', icon: BookOpen },
  { type: 'project', label: 'Project Teams', icon: Briefcase },
  { type: 'interest', label: 'Interest Groups', icon: Heart },
  { type: 'challenge', label: 'Challenge Groups', icon: Trophy },
  { type: 'mentorship', label: 'Mentorship', icon: Users },
];

const privacyIcons = {
  public: <Globe className="h-4 w-4" />,
  private: <Lock className="h-4 w-4" />,
  'invite-only': <Mail className="h-4 w-4" />,
};

const privacyColors = {
  public: 'bg-green-100 text-green-800',
  private: 'bg-red-100 text-red-800',
  'invite-only': 'bg-yellow-100 text-yellow-800',
};

const roleIcons = {
  admin: <CrownIcon className="h-4 w-4" />,
  moderator: <ShieldIcon className="h-4 w-4" />,
  member: <UserIcon className="h-4 w-4" />,
};

const roleColors = {
  admin: 'bg-purple-100 text-purple-800',
  moderator: 'bg-blue-100 text-blue-800',
  member: 'bg-gray-100 text-gray-800',
};

export default function Groups() {
  const [selectedType, setSelectedType] = useState<GroupType | 'all'>('all');
  const [selectedPrivacy, setSelectedPrivacy] = useState<GroupPrivacy | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('my-groups');

  // TODO: Replace mockGroups and all group state with Supabase groups, membership, and activity data
  // TODO: Add loading and error state for groups fetch
  // TODO: Add aria-labels and tabIndex to all interactive elements (buttons, filters, etc.)
  // TODO: Remove all console.log and debug code
  const filteredGroups = mockGroups.filter(group => {
    const matchesType = selectedType === 'all' || group.type === selectedType;
    const matchesPrivacy = selectedPrivacy === 'all' || group.privacy === selectedPrivacy;
    const matchesSearch = group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         group.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         group.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesType && matchesPrivacy && matchesSearch;
  });

  const myGroups = filteredGroups.filter(group => group.isMember);
  const otherGroups = filteredGroups.filter(group => !group.isMember);

  const getMemberProgress = (group: Group) => {
    return (group.memberCount / (group.maxMembers || 1000)) * 100;
  };

  const getTotalGroups = () => mockGroups.length;
  const getMyGroups = () => mockGroups.filter(g => g.isMember).length;
  const getTotalMembers = () => mockGroups.reduce((sum, g) => sum + g.memberCount, 0);
  const getTotalXPEarned = () => mockGroups.filter(g => g.isMember).reduce((sum, g) => sum + g.xpReward, 0);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Groups</h1>
        </div>
        <p className="text-muted-foreground">
          Join learning communities, collaborate with peers, and grow together in specialized groups.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Groups</p>
                <p className="text-2xl font-bold">{getTotalGroups()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <UserPlus className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">My Groups</p>
                <p className="text-2xl font-bold">{getMyGroups()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Users2 className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Members</p>
                <p className="text-2xl font-bold">{getTotalMembers().toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <Zap className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">XP Earned</p>
                <p className="text-2xl font-bold">{getTotalXPEarned()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="my-groups" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            My Groups
          </TabsTrigger>
          <TabsTrigger value="discover" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Discover
          </TabsTrigger>
          <TabsTrigger value="create" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Create Group
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search groups..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Select value={selectedType} onValueChange={(value) => setSelectedType(value as GroupType | 'all')}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Group Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {groupTypes.map(({ type, label }) => (
                <SelectItem key={type} value={type}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedPrivacy} onValueChange={(value) => setSelectedPrivacy(value as GroupPrivacy | 'all')}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Privacy" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Privacy</SelectItem>
              <SelectItem value="public">Public</SelectItem>
              <SelectItem value="private">Private</SelectItem>
              <SelectItem value="invite-only">Invite Only</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Create Group
          </Button>
        </div>
      </div>

      {/* Content */}
      <TabsContent value="my-groups" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myGroups.map((group) => (
            <Card key={group.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={group.avatar} alt={group.name} />
                      <AvatarFallback>{group.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{group.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={privacyColors[group.privacy]}>
                          {privacyIcons[group.privacy]}
                          <span className="ml-1">{group.privacy}</span>
                        </Badge>
                        {group.isAdmin && (
                          <Badge className={roleColors.admin}>
                            {roleIcons.admin}
                            <span className="ml-1">Admin</span>
                          </Badge>
                        )}
                        {group.isModerator && !group.isAdmin && (
                          <Badge className={roleColors.moderator}>
                            {roleIcons.moderator}
                            <span className="ml-1">Mod</span>
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
                <CardDescription className="line-clamp-2">
                  {group.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Tags */}
                <div className="flex flex-wrap gap-1">
                  {group.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {group.tags.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{group.tags.length - 3}
                    </Badge>
                  )}
                </div>

                {/* Member Stats */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Members</span>
                    <span className="font-medium">{group.memberCount.toLocaleString()}</span>
                  </div>
                  <Progress value={getMemberProgress(group)} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {group.memberCount} / {group.maxMembers?.toLocaleString() || '∞'} members
                  </p>
                </div>

                {/* Group Stats */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Level:</span>
                    <span className="font-medium">{group.level}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="text-muted-foreground">XP:</span>
                    <span className="font-bold text-primary">{group.xpReward}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Challenges:</span>
                    <span className="font-medium">{group.challenges.length}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Created:</span>
                    <span className="font-medium">{group.createdAt.toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button className="flex-1" size="sm">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    View Group
                  </Button>
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="discover" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {otherGroups.map((group) => (
            <Card key={group.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={group.avatar} alt={group.name} />
                      <AvatarFallback>{group.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{group.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={privacyColors[group.privacy]}>
                          {privacyIcons[group.privacy]}
                          <span className="ml-1">{group.privacy}</span>
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
                <CardDescription className="line-clamp-2">
                  {group.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Tags */}
                <div className="flex flex-wrap gap-1">
                  {group.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {group.tags.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{group.tags.length - 3}
                    </Badge>
                  )}
                </div>

                {/* Member Stats */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Members</span>
                    <span className="font-medium">{group.memberCount.toLocaleString()}</span>
                  </div>
                  <Progress value={getMemberProgress(group)} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {group.memberCount} / {group.maxMembers?.toLocaleString() || '∞'} members
                  </p>
                </div>

                {/* Group Stats */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Level:</span>
                    <span className="font-medium">{group.level}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="text-muted-foreground">XP:</span>
                    <span className="font-bold text-primary">{group.xpReward}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Challenges:</span>
                    <span className="font-medium">{group.challenges.length}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Created:</span>
                    <span className="font-medium">{group.createdAt.toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button className="flex-1" size="sm">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Join Group
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="create" className="space-y-6">
        <div className="text-center py-12">
          <Plus className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Create Your Own Group</h3>
          <p className="text-muted-foreground">
            Start a new learning community and bring people together around shared interests.
          </p>
          <Button className="mt-4" size="lg">
            <Plus className="h-4 w-4 mr-2" />
            Create Group
          </Button>
        </div>
      </TabsContent>

      {/* Empty State */}
      {activeTab === 'my-groups' && myGroups.length === 0 && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No groups joined yet</h3>
          <p className="text-muted-foreground">
            Join some groups to start collaborating with other learners.
          </p>
          <Button className="mt-4">
            <Globe className="h-4 w-4 mr-2" />
            Discover Groups
          </Button>
        </div>
      )}

      {activeTab === 'discover' && otherGroups.length === 0 && (
        <div className="text-center py-12">
          <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No groups found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filters to find groups that match your interests.
          </p>
        </div>
      )}
    </div>
  );
} 