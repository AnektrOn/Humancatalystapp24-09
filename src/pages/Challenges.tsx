import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Trophy, 
  Clock, 
  Users, 
  Target, 
  Zap, 
  Star,
  Flame,
  Award,
  Calendar,
  TrendingUp,
  Crown,
  Lock,
  CheckCircle,
  XCircle,
  Play,
  Timer,
  Gift,
  Medal,
  Sword,
  Shield,
  BookOpen,
  Palette,
  Activity,
  Heart
} from 'lucide-react';
import { Challenge, ChallengeType, ChallengeStatus } from '@/types/elearning';

// TODO: Replace mockChallenges and all challenge state with Supabase challenges, participation, and progress data
// TODO: Add loading and error state for challenges fetch
// TODO: Add aria-labels and tabIndex to all interactive elements (buttons, filters, etc.)
// TODO: Remove all console.log and debug code
const mockChallenges: Challenge[] = [
  {
    id: '1',
    title: 'Daily Learning Streak',
    description: 'Complete at least one learning activity every day for 7 days.',
    type: 'daily',
    status: 'active',
    category: 'learning',
    difficulty: 'beginner',
    xpReward: 100,
    bonusRewards: {
      badge: 'Streak Master',
      title: 'Consistent Learner',
    },
    requirements: {
      target: 7,
      unit: 'days',
      timeLimit: 168, // 7 days in hours
    },
    progress: {
      current: 3,
      target: 7,
      percentage: 43,
    },
    participants: 1247,
    startDate: new Date('2024-01-15'),
    endDate: new Date('2024-01-22'),
    createdAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    title: 'Course Completion Master',
    description: 'Complete 3 courses within this month to earn the Course Master badge.',
    type: 'monthly',
    status: 'active',
    category: 'learning',
    difficulty: 'advanced',
    xpReward: 500,
    bonusRewards: {
      badge: 'Course Master',
      title: 'Knowledge Seeker',
      specialAccess: 'Advanced courses unlocked',
    },
    requirements: {
      target: 3,
      unit: 'courses',
    },
    progress: {
      current: 1,
      target: 3,
      percentage: 33,
    },
    participants: 892,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-01-31'),
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '3',
    title: 'Social Butterfly',
    description: 'Connect with 10 new friends and participate in 5 group discussions.',
    type: 'weekly',
    status: 'active',
    category: 'social',
    difficulty: 'intermediate',
    xpReward: 200,
    bonusRewards: {
      badge: 'Social Butterfly',
    },
    requirements: {
      target: 15,
      unit: 'interactions',
      timeLimit: 168,
    },
    progress: {
      current: 8,
      target: 15,
      percentage: 53,
    },
    participants: 567,
    startDate: new Date('2024-01-15'),
    endDate: new Date('2024-01-22'),
    createdAt: new Date('2024-01-15'),
  },
  {
    id: '4',
    title: 'Habit Formation Expert',
    description: 'Maintain a 21-day streak on any habit to unlock the Habit Master achievement.',
    type: 'special',
    status: 'completed',
    category: 'habits',
    difficulty: 'expert',
    xpReward: 300,
    bonusRewards: {
      badge: 'Habit Master',
      title: 'Discipline Champion',
    },
    requirements: {
      target: 21,
      unit: 'days',
    },
    progress: {
      current: 21,
      target: 21,
      percentage: 100,
    },
    participants: 234,
    startDate: new Date('2023-12-25'),
    endDate: new Date('2024-01-15'),
    createdAt: new Date('2023-12-25'),
  },
  {
    id: '5',
    title: 'Group Study Marathon',
    description: 'Join a study group and complete 5 collaborative learning sessions.',
    type: 'group',
    status: 'active',
    category: 'social',
    difficulty: 'intermediate',
    xpReward: 250,
    bonusRewards: {
      badge: 'Team Player',
    },
    requirements: {
      target: 5,
      unit: 'sessions',
      timeLimit: 336,
    },
    progress: {
      current: 2,
      target: 5,
      percentage: 40,
    },
    participants: 89,
    startDate: new Date('2024-01-10'),
    endDate: new Date('2024-01-24'),
    createdAt: new Date('2024-01-10'),
  },
];

const challengeTypes: { type: ChallengeType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { type: 'daily', label: 'Daily', icon: Calendar },
  { type: 'weekly', label: 'Weekly', icon: TrendingUp },
  { type: 'monthly', label: 'Monthly', icon: Trophy },
  { type: 'special', label: 'Special', icon: Star },
  { type: 'group', label: 'Group', icon: Users },
];

const difficultyColors = {
  beginner: 'bg-green-100 text-green-800',
  intermediate: 'bg-yellow-100 text-yellow-800',
  advanced: 'bg-orange-100 text-orange-800',
  expert: 'bg-red-100 text-red-800',
};

const categoryIcons = {
  learning: BookOpen,
  habits: Target,
  social: Users,
  creativity: Palette,
  fitness: Activity,
  mindfulness: Heart,
};

export default function Challenges() {
  const [selectedType, setSelectedType] = useState<ChallengeType | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');

  const filteredChallenges = mockChallenges.filter(challenge => {
    const matchesType = selectedType === 'all' || challenge.type === selectedType;
    const matchesDifficulty = selectedDifficulty === 'all' || challenge.difficulty === selectedDifficulty;
    return matchesType && matchesDifficulty;
  });

  const getStatusIcon = (status: ChallengeStatus) => {
    switch (status) {
      case 'active': return <Play className="h-4 w-4 text-green-500" />;
      case 'completed': return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'expired': return <Timer className="h-4 w-4 text-gray-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: ChallengeStatus) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: ChallengeStatus) => {
    switch (status) {
      case 'active': return 'Active';
      case 'completed': return 'Completed';
      case 'failed': return 'Failed';
      case 'expired': return 'Expired';
      default: return 'Unknown';
    }
  };

  const getTimeRemaining = (endDate: Date) => {
    const now = new Date();
    const diff = endDate.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h`;
    return 'Expiring soon';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Trophy className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Challenges</h1>
        </div>
        <p className="text-muted-foreground">
          Take on exciting challenges to earn XP, unlock achievements, and push your learning to the next level.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Trophy className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Challenges</p>
                <p className="text-2xl font-bold">{mockChallenges.filter(c => c.status === 'active').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{mockChallenges.filter(c => c.status === 'completed').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Zap className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total XP Earned</p>
                <p className="text-2xl font-bold">
                  {mockChallenges.filter(c => c.status === 'completed').reduce((sum, c) => sum + c.xpReward, 0)}
                </p>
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
                <p className="text-sm text-muted-foreground">Total Participants</p>
                <p className="text-2xl font-bold">
                  {mockChallenges.reduce((sum, c) => sum + c.participants, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <Tabs value={selectedType} onValueChange={(value) => setSelectedType(value as ChallengeType | 'all')}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="all" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              All
            </TabsTrigger>
            {challengeTypes.map(({ type, label, icon: Icon }) => (
              <TabsTrigger key={type} value={type} className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Difficulty Filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          variant={selectedDifficulty === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedDifficulty('all')}
        >
          All Difficulties
        </Button>
        {Object.keys(difficultyColors).map((difficulty) => (
          <Button
            key={difficulty}
            variant={selectedDifficulty === difficulty ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedDifficulty(difficulty)}
          >
            {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
          </Button>
        ))}
      </div>

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredChallenges.map((challenge) => (
          <Card key={challenge.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getStatusIcon(challenge.status)}
                  <Badge className={getStatusColor(challenge.status)}>
                    {getStatusText(challenge.status)}
                  </Badge>
                </div>
                <Badge className={difficultyColors[challenge.difficulty]}>
                  {challenge.difficulty}
                </Badge>
              </div>
              <CardTitle className="text-lg">{challenge.title}</CardTitle>
              <CardDescription className="line-clamp-2">
                {challenge.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{challenge.progress.percentage}%</span>
                </div>
                <Progress value={challenge.progress.percentage} className="h-2" />
                <p className="text-xs text-muted-foreground">
                  {challenge.progress.current} / {challenge.progress.target} {challenge.requirements.unit}
                </p>
              </div>

              {/* Requirements */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Target className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Target:</span>
                  <span className="font-medium">
                    {challenge.requirements.target} {challenge.requirements.unit}
                  </span>
                </div>
                {challenge.requirements.timeLimit && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Time Limit:</span>
                    <span className="font-medium">{challenge.requirements.timeLimit}h</span>
                  </div>
                )}
              </div>

              {/* Rewards */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-medium">XP Reward</span>
                  </div>
                  <span className="text-lg font-bold text-primary">{challenge.xpReward} XP</span>
                </div>
                {challenge.bonusRewards && (
                  <div className="flex flex-wrap gap-1">
                    {challenge.bonusRewards.badge && (
                      <Badge variant="secondary" className="text-xs">
                        <Award className="h-3 w-3 mr-1" />
                        {challenge.bonusRewards.badge}
                      </Badge>
                    )}
                    {challenge.bonusRewards.title && (
                      <Badge variant="secondary" className="text-xs">
                        <Crown className="h-3 w-3 mr-1" />
                        {challenge.bonusRewards.title}
                      </Badge>
                    )}
                  </div>
                )}
              </div>

              {/* Time Remaining */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Timer className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Time Remaining:</span>
                </div>
                <span className="font-medium">{getTimeRemaining(challenge.endDate)}</span>
              </div>

              {/* Participants */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Participants:</span>
                </div>
                <span className="font-medium">{challenge.participants.toLocaleString()}</span>
              </div>

              {/* Action Button */}
              <Button className="w-full" size="lg" disabled={challenge.status !== 'active'}>
                {challenge.status === 'active' ? 'Join Challenge' : 
                 challenge.status === 'completed' ? 'Completed' : 'Challenge Ended'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredChallenges.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No challenges found</h3>
          <p className="text-muted-foreground">
            Try adjusting your filters to find challenges that match your interests and skill level.
          </p>
        </div>
      )}
    </div>
  );
} 