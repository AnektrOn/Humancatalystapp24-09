import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Trophy, 
  Star, 
  Award, 
  Zap, 
  Target,
  CheckCircle,
  Lock,
  Crown,
  Gem,
  Medal,
  Flame,
  Heart,
  Brain,
  Users,
  BookOpen,
  Calendar,
  TrendingUp,
  Gift,
  Sparkles,
  Diamond,
  Circle,
  Square
} from 'lucide-react';
import { Achievement } from '@/types/elearning';

// TODO: Replace mockAchievements and all achievement state with Supabase achievements, unlocks, and progress data
// TODO: Add loading and error state for achievements fetch
// TODO: Add aria-labels and tabIndex to all interactive elements (buttons, filters, etc.)
// TODO: Remove all console.log and debug code
const mockAchievements: Achievement[] = [
  {
    id: '1',
    title: 'First Steps',
    description: 'Complete your first lesson and begin your learning journey.',
    category: 'learning',
    tier: 'bronze',
    rarity: 'common',
    icon: '🎯',
    xpReward: 50,
    unlocked: true,
    unlockedAt: new Date('2024-01-10'),
    requirements: [
      { type: 'completion', target: 1, description: 'Complete 1 lesson', progress: 1 }
    ],
    rewards: [
      { type: 'xp', value: 50, description: '50 XP' },
      { type: 'badge', value: 'First Steps', description: 'First Steps Badge' }
    ],
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    title: 'Streak Master',
    description: 'Maintain a 7-day learning streak to prove your dedication.',
    category: 'habits',
    tier: 'silver',
    rarity: 'uncommon',
    icon: '🔥',
    xpReward: 100,
    unlocked: true,
    unlockedAt: new Date('2024-01-15'),
    requirements: [
      { type: 'streak', target: 7, description: '7-day streak', progress: 7 }
    ],
    rewards: [
      { type: 'xp', value: 100, description: '100 XP' },
      { type: 'badge', value: 'Streak Master', description: 'Streak Master Badge' },
      { type: 'title', value: 'Consistent Learner', description: 'Consistent Learner Title' }
    ],
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '3',
    title: 'Course Conqueror',
    description: 'Complete 5 courses to demonstrate your commitment to learning.',
    category: 'learning',
    tier: 'gold',
    rarity: 'rare',
    icon: '📚',
    xpReward: 250,
    unlocked: false,
    progress: {
      current: 3,
      target: 5,
      percentage: 60
    },
    requirements: [
      { type: 'completion', target: 5, description: 'Complete 5 courses', progress: 3 }
    ],
    rewards: [
      { type: 'xp', value: 250, description: '250 XP' },
      { type: 'badge', value: 'Course Conqueror', description: 'Course Conqueror Badge' },
      { type: 'title', value: 'Knowledge Seeker', description: 'Knowledge Seeker Title' },
      { type: 'access', value: 'Advanced Courses', description: 'Access to Advanced Courses' }
    ],
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '4',
    title: 'Social Butterfly',
    description: 'Connect with 20 friends and actively participate in the community.',
    category: 'social',
    tier: 'platinum',
    rarity: 'epic',
    icon: '🦋',
    xpReward: 500,
    unlocked: false,
    progress: {
      current: 12,
      target: 20,
      percentage: 60
    },
    requirements: [
      { type: 'social', target: 20, description: 'Connect with 20 friends', progress: 12 },
      { type: 'social', target: 10, description: 'Participate in 10 discussions', progress: 8 }
    ],
    rewards: [
      { type: 'xp', value: 500, description: '500 XP' },
      { type: 'badge', value: 'Social Butterfly', description: 'Social Butterfly Badge' },
      { type: 'title', value: 'Community Leader', description: 'Community Leader Title' },
      { type: 'access', value: 'Exclusive Groups', description: 'Access to Exclusive Groups' }
    ],
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '5',
    title: 'Challenge Champion',
    description: 'Complete 10 challenges of any difficulty to prove your versatility.',
    category: 'challenges',
    tier: 'diamond',
    rarity: 'legendary',
    icon: '🏆',
    xpReward: 1000,
    unlocked: false,
    progress: {
      current: 6,
      target: 10,
      percentage: 60
    },
    requirements: [
      { type: 'challenge', target: 10, description: 'Complete 10 challenges', progress: 6 }
    ],
    rewards: [
      { type: 'xp', value: 1000, description: '1000 XP' },
      { type: 'badge', value: 'Challenge Champion', description: 'Challenge Champion Badge' },
      { type: 'title', value: 'Ultimate Achiever', description: 'Ultimate Achiever Title' },
      { type: 'access', value: 'Exclusive Challenges', description: 'Access to Exclusive Challenges' },
      { type: 'item', value: 'Golden Avatar Frame', description: 'Golden Avatar Frame' }
    ],
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '6',
    title: 'Mindfulness Master',
    description: 'Complete 30 days of mindfulness practice to achieve inner peace.',
    category: 'habits',
    tier: 'gold',
    rarity: 'rare',
    icon: '🧘',
    xpReward: 300,
    unlocked: false,
    progress: {
      current: 18,
      target: 30,
      percentage: 60
    },
    requirements: [
      { type: 'streak', target: 30, description: '30-day mindfulness streak', progress: 18 }
    ],
    rewards: [
      { type: 'xp', value: 300, description: '300 XP' },
      { type: 'badge', value: 'Mindfulness Master', description: 'Mindfulness Master Badge' },
      { type: 'title', value: 'Zen Master', description: 'Zen Master Title' }
    ],
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '7',
    title: 'Knowledge Explorer',
    description: 'Watch 50 educational videos to expand your horizons.',
    category: 'learning',
    tier: 'silver',
    rarity: 'uncommon',
    icon: '🔍',
    xpReward: 150,
    unlocked: false,
    progress: {
      current: 32,
      target: 50,
      percentage: 64
    },
    requirements: [
      { type: 'completion', target: 50, description: 'Watch 50 videos', progress: 32 }
    ],
    rewards: [
      { type: 'xp', value: 150, description: '150 XP' },
      { type: 'badge', value: 'Knowledge Explorer', description: 'Knowledge Explorer Badge' }
    ],
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '8',
    title: 'Task Master',
    description: 'Complete 100 tasks to demonstrate exceptional organization skills.',
    category: 'learning',
    tier: 'platinum',
    rarity: 'epic',
    icon: '✅',
    xpReward: 400,
    unlocked: false,
    progress: {
      current: 67,
      target: 100,
      percentage: 67
    },
    requirements: [
      { type: 'completion', target: 100, description: 'Complete 100 tasks', progress: 67 }
    ],
    rewards: [
      { type: 'xp', value: 400, description: '400 XP' },
      { type: 'badge', value: 'Task Master', description: 'Task Master Badge' },
      { type: 'title', value: 'Productivity Guru', description: 'Productivity Guru Title' }
    ],
    createdAt: new Date('2024-01-01'),
  },
];

const tierColors = {
  bronze: 'bg-amber-100 text-amber-800',
  silver: 'bg-gray-100 text-gray-800',
  gold: 'bg-yellow-100 text-yellow-800',
  platinum: 'bg-blue-100 text-blue-800',
  diamond: 'bg-purple-100 text-purple-800',
};

const rarityColors = {
  common: 'bg-gray-100 text-gray-800',
  uncommon: 'bg-green-100 text-green-800',
  rare: 'bg-blue-100 text-blue-800',
  epic: 'bg-purple-100 text-purple-800',
  legendary: 'bg-orange-100 text-orange-800',
};

const categoryIcons = {
  learning: BookOpen,
  social: Users,
  habits: Target,
  challenges: Trophy,
  special: Star,
};

const categoryColors = {
  learning: 'bg-blue-100 text-blue-800',
  social: 'bg-green-100 text-green-800',
  habits: 'bg-purple-100 text-purple-800',
  challenges: 'bg-orange-100 text-orange-800',
  special: 'bg-pink-100 text-pink-800',
};

export default function Achievements() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'unlocked' | 'locked'>('all');

  const filteredAchievements = mockAchievements.filter(achievement => {
    const matchesCategory = selectedCategory === 'all' || achievement.category === selectedCategory;
    const matchesTier = selectedTier === 'all' || achievement.tier === selectedTier;
    const matchesStatus = selectedStatus === 'all' || 
                         (selectedStatus === 'unlocked' && achievement.unlocked) ||
                         (selectedStatus === 'locked' && !achievement.unlocked);
    
    return matchesCategory && matchesTier && matchesStatus;
  });

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'bronze': return <Circle className="h-4 w-4" />;
      case 'silver': return <Square className="h-4 w-4" />;
      case 'gold': return <Star className="h-4 w-4" />;
      case 'platinum': return <Gem className="h-4 w-4" />;
      case 'diamond': return <Diamond className="h-4 w-4" />;
      default: return <Medal className="h-4 w-4" />;
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case 'common': return <Circle className="h-4 w-4" />;
      case 'uncommon': return <Star className="h-4 w-4" />;
      case 'rare': return <Sparkles className="h-4 w-4" />;
      case 'epic': return <Crown className="h-4 w-4" />;
      case 'legendary': return <Trophy className="h-4 w-4" />;
      default: return <Star className="h-4 w-4" />;
    }
  };

  const getTotalAchievements = () => mockAchievements.length;
  const getUnlockedAchievements = () => mockAchievements.filter(a => a.unlocked).length;
  const getTotalXPEarned = () => mockAchievements.filter(a => a.unlocked).reduce((sum, a) => sum + a.xpReward, 0);
  const getCompletionRate = () => (getUnlockedAchievements() / getTotalAchievements()) * 100;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-yellow-500/10 rounded-lg">
            <Trophy className="h-6 w-6 text-yellow-500" />
          </div>
          <h1 className="text-3xl font-bold">Achievements</h1>
        </div>
        <p className="text-muted-foreground">
          Track your accomplishments, unlock rewards, and showcase your learning milestones.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <Trophy className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Achievements</p>
                <p className="text-2xl font-bold">{getTotalAchievements()}</p>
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
                <p className="text-sm text-muted-foreground">Unlocked</p>
                <p className="text-2xl font-bold">{getUnlockedAchievements()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completion Rate</p>
                <p className="text-2xl font-bold">{getCompletionRate().toFixed(0)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <Zap className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">XP Earned</p>
                <p className="text-2xl font-bold">{getTotalXPEarned()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          variant={selectedCategory === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedCategory('all')}
        >
          All Categories
        </Button>
        {Object.keys(categoryColors).map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory(category)}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </Button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          variant={selectedTier === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedTier('all')}
        >
          All Tiers
        </Button>
        {Object.keys(tierColors).map((tier) => (
          <Button
            key={tier}
            variant={selectedTier === tier ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedTier(tier)}
          >
            {getTierIcon(tier)}
            <span className="ml-1">{tier.charAt(0).toUpperCase() + tier.slice(1)}</span>
          </Button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          variant={selectedStatus === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedStatus('all')}
        >
          All Achievements
        </Button>
        <Button
          variant={selectedStatus === 'unlocked' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedStatus('unlocked')}
        >
          <CheckCircle className="h-4 w-4 mr-1" />
          Unlocked
        </Button>
        <Button
          variant={selectedStatus === 'locked' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedStatus('locked')}
        >
          <Lock className="h-4 w-4 mr-1" />
          Locked
        </Button>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAchievements.map((achievement) => (
          <Card key={achievement.id} className={`hover:shadow-lg transition-shadow ${achievement.unlocked ? 'ring-2 ring-green-200' : ''}`}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {achievement.unlocked ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <Lock className="h-5 w-5 text-gray-400" />
                  )}
                  <Badge className={tierColors[achievement.tier]}>
                    {getTierIcon(achievement.tier)}
                    <span className="ml-1">{achievement.tier}</span>
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={rarityColors[achievement.rarity]}>
                    {getRarityIcon(achievement.rarity)}
                    <span className="ml-1">{achievement.rarity}</span>
                  </Badge>
                </div>
              </div>
              <div className="text-center py-4">
                <div className="text-4xl mb-2">{achievement.icon}</div>
                <CardTitle className="text-lg">{achievement.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {achievement.description}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Progress */}
              {!achievement.unlocked && achievement.progress && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{achievement.progress.percentage}%</span>
                  </div>
                  <Progress value={achievement.progress.percentage} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {achievement.progress.current} / {achievement.progress.target}
                  </p>
                </div>
              )}

              {/* Requirements */}
              <div className="space-y-2">
                <p className="text-sm font-medium">Requirements:</p>
                {achievement.requirements.map((req, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{req.description}</span>
                    <span className="font-medium">{req.progress} / {req.target}</span>
                  </div>
                ))}
              </div>

              {/* Rewards */}
              <div className="space-y-2">
                <p className="text-sm font-medium">Rewards:</p>
                <div className="flex flex-wrap gap-1">
                  {achievement.rewards.map((reward, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {reward.type === 'xp' && <Zap className="h-3 w-3 mr-1" />}
                      {reward.type === 'badge' && <Award className="h-3 w-3 mr-1" />}
                      {reward.type === 'title' && <Crown className="h-3 w-3 mr-1" />}
                      {reward.type === 'access' && <Lock className="h-3 w-3 mr-1" />}
                      {reward.type === 'item' && <Gift className="h-3 w-3 mr-1" />}
                      {reward.value}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div className="flex items-center gap-2">
                <Badge className={categoryColors[achievement.category]}>
                  {React.createElement(categoryIcons[achievement.category], { className: "h-3 w-3 mr-1" })}
                  {achievement.category}
                </Badge>
              </div>

              {/* XP Reward */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium">XP Reward</span>
                </div>
                <span className="text-lg font-bold text-primary">{achievement.xpReward} XP</span>
              </div>

              {/* Unlock Date */}
              {achievement.unlocked && achievement.unlockedAt && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Unlocked {achievement.unlockedAt.toLocaleDateString()}</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredAchievements.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No achievements found</h3>
          <p className="text-muted-foreground">
            Try adjusting your filters to find achievements that match your criteria.
          </p>
        </div>
      )}
    </div>
  );
} 