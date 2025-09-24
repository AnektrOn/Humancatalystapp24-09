
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUserProgress } from '@/hooks/useUserProgress';
import { 
  Trophy, 
  Medal, 
  Award, 
  Crown, 
  Zap, 
  Target, 
  UserPlus, 
  Swords, 
  Copy,
  Flame,
  Star,
  ChevronUp,
  ChevronDown,
  Shield,
  Skull
} from 'lucide-react';

interface LeaderboardUser {
  id: number;
  name: string;
  level: number;
  xp: number;
  streaks: number;
  completedHabits: number;
  initials: string;
  rank: number;
  isFollowing?: boolean;
  recentTasks: string[];
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme';
  consistencyScore: number;
}

// Generate more realistic leaderboard data with current user progress
const generateLeaderboardData = (userProgress: any): LeaderboardUser[] => {
  const baseUsers = [
    { name: 'Alex Champion', initials: 'AC', xpMultiplier: 2.1, streakMultiplier: 2.8, difficulty: 'Extreme' as const },
    { name: 'Sarah Warrior', initials: 'SW', xpMultiplier: 1.8, streakMultiplier: 2.2, difficulty: 'Hard' as const },
    { name: 'Mike Titan', initials: 'MT', xpMultiplier: 1.6, streakMultiplier: 1.9, difficulty: 'Hard' as const },
    { name: 'Emma Builder', initials: 'EB', xpMultiplier: 1.3, streakMultiplier: 1.5, difficulty: 'Medium' as const },
    { name: 'Jordan Swift', initials: 'JS', xpMultiplier: 1.1, streakMultiplier: 1.3, difficulty: 'Medium' as const },
    { name: 'Casey Bold', initials: 'CB', xpMultiplier: 0.9, streakMultiplier: 1.1, difficulty: 'Easy' as const },
    { name: 'Riley Storm', initials: 'RS', xpMultiplier: 0.8, streakMultiplier: 0.9, difficulty: 'Easy' as const },
  ];

  const userLevel = userProgress?.level || 1;
  const userXP = userProgress?.totalXP || 0;
  const userStreak = userProgress?.currentStreak || 0;

  const leaderboardUsers = baseUsers.map((user, index) => ({
    id: index + 1,
    name: user.name,
    level: Math.max(1, Math.floor(userLevel * user.xpMultiplier)),
    xp: Math.floor(userXP * user.xpMultiplier),
    streaks: Math.max(1, Math.floor(userStreak * user.streakMultiplier)),
    completedHabits: Math.floor((userProgress?.completedHabits?.length || 0) * user.xpMultiplier),
    initials: user.initials,
    rank: index + 1,
    isFollowing: Math.random() > 0.7,
    recentTasks: generateRecentTasks(user.difficulty),
    difficulty: user.difficulty,
    consistencyScore: Math.floor(85 + Math.random() * 15)
  }));

  // Add current user
  const currentUser: LeaderboardUser = {
    id: 999,
    name: 'You',
    level: userLevel,
    xp: userXP,
    streaks: userStreak,
    completedHabits: userProgress?.completedHabits?.length || 0,
    initials: 'YU',
    rank: 0, // Will be calculated
    isFollowing: false,
    recentTasks: ['Morning Workout', 'Healthy Breakfast', 'Drink Water'],
    difficulty: 'Medium',
    consistencyScore: 85
  };

  // Insert user at appropriate position and recalculate ranks
  const allUsers = [...leaderboardUsers, currentUser].sort((a, b) => b.xp - a.xp);
  return allUsers.map((user, index) => ({ ...user, rank: index + 1 }));
};

const generateRecentTasks = (difficulty: string) => {
  const tasksByDifficulty = {
    'Easy': ['Walk 30min', 'Drink Water', 'Make Bed', 'Read 15min'],
    'Medium': ['Workout 45min', 'Meditate 20min', 'No Social Media', 'Learn New Skill'],
    'Hard': ['Run 10K', 'Cold Shower', 'Fast 16hrs', 'Study 2hrs'],
    'Extreme': ['Marathon Training', '5AM Wake-up', '100 Push-ups', 'No Phone Day']
  };
  const tasks = tasksByDifficulty[difficulty as keyof typeof tasksByDifficulty] || tasksByDifficulty.Medium;
  return tasks.slice(0, 3);
};

const Leaderboard = () => {
  const { progress } = useUserProgress();
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<LeaderboardUser | null>(null);
  const [activeTab, setActiveTab] = useState('rankings');

  useEffect(() => {
    setUsers(generateLeaderboardData(progress));
  }, [progress]);

  const currentUser = users.find(u => u.name === 'You');
  const rivals = users.filter(u => u.name !== 'You' && Math.abs(u.xp - (currentUser?.xp || 0)) < 1000);
  const nemesis = users.find(u => u.name !== 'You' && u.rank === (currentUser?.rank || 1) - 1);
  const worstEnemy = users[0]; // Top ranked player
  const bulliedUsers = users.filter(u => u.name !== 'You' && u.rank > (currentUser?.rank || 999));

  const toggleFollow = (userId: number) => {
    setUsers(users.map(user => 
      user.id === userId 
        ? { ...user, isFollowing: !user.isFollowing }
        : user
    ));
  };

  const stealTask = (task: string, fromUser: string) => {
    // In a real app, this would add the task to the user's habit list
    console.log(`Stealing "${task}" from ${fromUser}`);
  };

  const challengeUser = (user: LeaderboardUser) => {
    setSelectedUser(user);
    setActiveTab('battle');
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Trophy className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Medal className="h-6 w-6 text-amber-600" />;
      default:
        return <Award className="h-5 w-5 text-gray-500" />;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'from-yellow-400 to-yellow-600';
      case 2:
        return 'from-gray-300 to-gray-500';
      case 3:
        return 'from-amber-400 to-amber-600';
      default:
        return 'from-gray-100 to-gray-200';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-700';
      case 'Medium': return 'bg-yellow-100 text-yellow-700';
      case 'Hard': return 'bg-orange-100 text-orange-700';
      case 'Extreme': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Global Leaderboard</h1>
        <p className="text-gray-600">Compete, follow, and learn from the best habit champions</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="rankings">
            <Trophy className="h-4 w-4 mr-2" />
            Rankings
          </TabsTrigger>
          <TabsTrigger value="battle">
            <Swords className="h-4 w-4 mr-2" />
            Battle Mode
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rankings" className="space-y-6 mt-6">

      {/* Champions Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {users.slice(0, 3).map((user, index) => (
          <Card key={user.id} className={`bg-gradient-to-br ${getRankColor(user.rank)} text-white border-0 ${index === 0 ? 'order-2 md:order-1 scale-105' : index === 1 ? 'order-1 md:order-2' : 'order-3'}`}>
            <CardHeader className="text-center pb-2">
              <div className="flex justify-center mb-2">
                {getRankIcon(user.rank)}
              </div>
              <CardTitle className="text-lg">#{user.rank}</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <Avatar className="w-16 h-16 mx-auto mb-3 border-2 border-white">
                <AvatarFallback className="bg-white text-gray-800 font-bold">
                  {user.initials}
                </AvatarFallback>
              </Avatar>
              <h3 className="font-semibold text-lg mb-2">{user.name}</h3>
              <div className="space-y-1 text-sm opacity-90">
                <div className="flex items-center justify-center gap-1">
                  <Zap className="h-4 w-4" />
                  Level {user.level}
                </div>
                <div>{user.xp} XP</div>
                <div className="flex items-center justify-center gap-1">
                  <Flame className="h-4 w-4" />
                  {user.streaks} day streak
                </div>
                <Badge className={`${getDifficultyColor(user.difficulty)} mt-2`}>
                  {user.difficulty} Tasks
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Enhanced Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-600" />
            Full Rankings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((user) => (
              <div 
                key={user.id} 
                className={`p-6 rounded-lg border-2 transition-all duration-200 ${
                  user.name === 'You' 
                    ? 'border-purple-200 bg-purple-50' 
                    : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 font-bold text-gray-700">
                      #{user.rank}
                    </div>
                    
                    <Avatar className="w-12 h-12">
                      <AvatarFallback className="bg-gradient-to-br from-purple-400 to-blue-500 text-white font-bold">
                        {user.initials}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-lg">{user.name}</h3>
                        {user.name === 'You' && (
                          <Badge variant="secondary">You</Badge>
                        )}
                        <Badge className={getDifficultyColor(user.difficulty)}>
                          {user.difficulty}
                        </Badge>
                        <div className="flex items-center gap-1 text-sm text-orange-600">
                          <Star className="h-4 w-4" />
                          {user.consistencyScore}%
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Zap className="h-4 w-4 text-purple-500" />
                          Level {user.level}
                        </span>
                        <span className="flex items-center gap-1">
                          <Target className="h-4 w-4 text-green-500" />
                          {user.completedHabits} habits
                        </span>
                        <span className="flex items-center gap-1">
                          <Flame className="h-4 w-4 text-orange-500" />
                          {user.streaks} streak
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xl font-bold text-purple-600">
                      {user.xp} XP
                    </div>
                    <div className="flex gap-2 mt-2">
                      {user.name !== 'You' && (
                        <>
                          <Button
                            size="sm"
                            variant={user.isFollowing ? "default" : "outline"}
                            onClick={() => toggleFollow(user.id)}
                          >
                            <UserPlus className="h-4 w-4 mr-1" />
                            {user.isFollowing ? 'Following' : 'Follow'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => challengeUser(user)}
                          >
                            <Swords className="h-4 w-4 mr-1" />
                            Challenge
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Recent Tasks - Expandable */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Recent Tasks:</span>
                    <span className="text-xs text-gray-500">Click to steal</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {user.recentTasks.map((task, index) => (
                      <Button
                        key={index}
                        size="sm"
                        variant="outline"
                        className="text-xs hover:bg-purple-50 hover:border-purple-200"
                        onClick={() => stealTask(task, user.name)}
                        disabled={user.name === 'You'}
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        {task}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

        </TabsContent>

        <TabsContent value="battle" className="space-y-6 mt-6">
          {/* Your Stats Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-600" />
                Your Battle Stats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{currentUser?.rank || 'N/A'}</div>
                  <div className="text-sm text-muted-foreground">Current Rank</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{currentUser?.xp || 0}</div>
                  <div className="text-sm text-muted-foreground">Total XP</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{currentUser?.streaks || 0}</div>
                  <div className="text-sm text-muted-foreground">Current Streak</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{currentUser?.consistencyScore || 0}%</div>
                  <div className="text-sm text-muted-foreground">Consistency</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Potential Opponents */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-green-600" />
                Potential Opponents ({rivals.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {rivals.slice(0, 5).map((rival) => (
                  <div key={rival.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-gradient-to-br from-green-400 to-blue-500 text-white font-bold">
                          {rival.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{rival.name}</p>
                        <p className="text-sm text-muted-foreground">Level {rival.level} • {rival.xp} XP</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      <Swords className="h-4 w-4 mr-1" />
                      Challenge
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Special Targets */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Worst Enemy (Top Player) */}
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700">
                  <Skull className="h-5 w-5" />
                  Worst Enemy
                </CardTitle>
              </CardHeader>
              <CardContent>
                {worstEnemy && (
                  <div className="text-center">
                    <Avatar className="w-16 h-16 mx-auto mb-3">
                      <AvatarFallback className="bg-gradient-to-br from-red-400 to-red-600 text-white font-bold">
                        {worstEnemy.initials}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-semibold">{worstEnemy.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">Rank #{worstEnemy.rank}</p>
                    <Button size="sm" className="bg-red-600 hover:bg-red-700 w-full">
                      <Swords className="h-4 w-4 mr-1" />
                      Challenge Champion
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Nemesis (One rank above) */}
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-700">
                  <Target className="h-5 w-5" />
                  Nemesis
                </CardTitle>
              </CardHeader>
              <CardContent>
                {nemesis ? (
                  <div className="text-center">
                    <Avatar className="w-16 h-16 mx-auto mb-3">
                      <AvatarFallback className="bg-gradient-to-br from-orange-400 to-orange-600 text-white font-bold">
                        {nemesis.initials}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-semibold">{nemesis.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">Rank #{nemesis.rank}</p>
                    <Button size="sm" className="bg-orange-600 hover:bg-orange-700 w-full">
                      <Swords className="h-4 w-4 mr-1" />
                      Overthrow
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-muted-foreground">You're at the top!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bullied (Lower ranked) */}
            <Card className="border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <ChevronDown className="h-5 w-5" />
                  Bullied ({bulliedUsers.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {bulliedUsers.slice(0, 3).map((user) => (
                    <div key={user.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-gradient-to-br from-green-400 to-green-600 text-white text-xs font-bold">
                            {user.initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{user.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">#{user.rank}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Global Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <Trophy className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">15,847</div>
            <div className="text-sm opacity-90">Active Challengers</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <Target className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">1.2M</div>
            <div className="text-sm opacity-90">Tasks Completed Today</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <Flame className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">127</div>
            <div className="text-sm opacity-90">Average Streak Length</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Leaderboard;
