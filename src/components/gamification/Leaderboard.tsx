import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, Medal, Crown, Star, Zap, Target, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LeaderboardUser {
  id: string;
  name: string;
  avatar?: string;
  xp: number;
  level: number;
  rank: number;
  achievements: number;
  streak: number;
  coursesCompleted: number;
  lastActive: Date;
}

interface LeaderboardProps {
  users: LeaderboardUser[];
  className?: string;
}

const getRankIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return <Crown className="h-5 w-5 text-yellow-500" />;
    case 2:
      return <Medal className="h-5 w-5 text-gray-400" />;
    case 3:
      return <Trophy className="h-5 w-5 text-amber-600" />;
    default:
      return <Star className="h-4 w-4 text-muted-foreground" />;
  }
};

const getRankColor = (rank: number) => {
  switch (rank) {
    case 1:
      return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white';
    case 2:
      return 'bg-gradient-to-r from-gray-300 to-gray-500 text-white';
    case 3:
      return 'bg-gradient-to-r from-amber-500 to-amber-700 text-white';
    default:
      return 'bg-muted/50';
  }
};

export const Leaderboard: React.FC<LeaderboardProps> = ({ users, className }) => {
  return (
    <Card className={cn("glass-card", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-yellow-500" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {users.map((user) => (
            <div
              key={user.id}
              className={cn(
                "flex items-center gap-4 p-4 rounded-lg transition-all duration-200 hover:shadow-md",
                getRankColor(user.rank)
              )}
            >
              {/* Rank */}
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-background/20">
                {getRankIcon(user.rank)}
              </div>

              {/* Avatar */}
              <Avatar className="w-10 h-10">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="text-sm font-medium">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm truncate">{user.name}</h3>
                  <Badge variant="outline" className="text-xs">
                    Level {user.level}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Zap className="h-3 w-3" />
                    {user.xp.toLocaleString()} XP
                  </div>
                  <div className="flex items-center gap-1">
                    <Target className="h-3 w-3" />
                    {user.coursesCompleted} courses
                  </div>
                  <div className="flex items-center gap-1">
                    <Trophy className="h-3 w-3" />
                    {user.achievements} achievements
                  </div>
                </div>
              </div>

              {/* Streak */}
              <div className="text-right">
                <div className="flex items-center gap-1 text-sm font-medium">
                  <Flame className="h-4 w-4 text-orange-500" />
                  {user.streak} days
                </div>
                <p className="text-xs text-muted-foreground">
                  {user.lastActive.toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

// Mock data for testing
export const mockLeaderboardUsers: LeaderboardUser[] = [
  {
    id: '1',
    name: 'Alex Chen',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    xp: 15420,
    level: 15,
    rank: 1,
    achievements: 23,
    streak: 45,
    coursesCompleted: 12,
    lastActive: new Date()
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    xp: 12850,
    level: 12,
    rank: 2,
    achievements: 19,
    streak: 32,
    coursesCompleted: 10,
    lastActive: new Date(Date.now() - 86400000)
  },
  {
    id: '3',
    name: 'Michael Torres',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    xp: 11230,
    level: 11,
    rank: 3,
    achievements: 17,
    streak: 28,
    coursesCompleted: 9,
    lastActive: new Date(Date.now() - 172800000)
  },
  {
    id: '4',
    name: 'Emma Wilson',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    xp: 9870,
    level: 9,
    rank: 4,
    achievements: 14,
    streak: 21,
    coursesCompleted: 8,
    lastActive: new Date(Date.now() - 259200000)
  },
  {
    id: '5',
    name: 'David Kim',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    xp: 8540,
    level: 8,
    rank: 5,
    achievements: 12,
    streak: 18,
    coursesCompleted: 7,
    lastActive: new Date(Date.now() - 345600000)
  }
]; 