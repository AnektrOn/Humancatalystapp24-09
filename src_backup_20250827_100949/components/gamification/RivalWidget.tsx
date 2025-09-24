import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sword, Trophy, Zap, Clock, User, Star, Crown, Target } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface RivalInfo {
  rival_id: string | null;
  rival_display_name: string | null;
  rival_level: number | null;
  rival_title: string | null;
  user_weekly_xp: number;
  rival_weekly_xp: number;
  xp_difference: number;
  user_is_leading: boolean;
  days_remaining: number;
  week_start: string;
  week_end: string;
  total_matchups: number;
  user_wins: number;
  rival_wins: number;
}

interface RivalWidgetProps {
  className?: string;
  onChallengeAccepted?: () => void;
}

export const RivalWidget: React.FC<RivalWidgetProps> = ({ 
  className, 
  onChallengeAccepted 
}) => {
  const [rivalInfo, setRivalInfo] = useState<RivalInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRivalModal, setShowRivalModal] = useState(false);

  useEffect(() => {
    fetchRivalInfo();
    
    // Set up subscription for real-time updates
    const setupSubscription = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const channel = supabase
            .channel('rival-updates')
            .on(
              'postgres_changes',
              {
                event: 'UPDATE',
                schema: 'public',
                table: 'user_progress',
                filter: `user_id=eq.${user.id}`
              },
              () => {
                fetchRivalInfo();
              }
            )
            .subscribe();

          return () => {
            supabase.removeChannel(channel);
          };
        }
      } catch (error) {
        console.error('Error setting up rival subscription:', error);
      }
    };
    
    setupSubscription();
  }, []);

  const fetchRivalInfo = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.rpc('get_user_rival_info', {
        user_uuid: user.id
      });

      if (error) {
        console.error('Error fetching rival info:', error);
        return;
      }

      if (data && data.length > 0) {
        setRivalInfo(data[0]);
      }
    } catch (error) {
      console.error('Error fetching rival info:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWinPercentage = () => {
    if (!rivalInfo || rivalInfo.total_matchups === 0) return 0;
    return Math.round((rivalInfo.user_wins / rivalInfo.total_matchups) * 100);
  };

  const getCompetitionProgress = () => {
    if (!rivalInfo) return 50;
    const totalXP = rivalInfo.user_weekly_xp + rivalInfo.rival_weekly_xp;
    if (totalXP === 0) return 50;
    return Math.round((rivalInfo.user_weekly_xp / totalXP) * 100);
  };

  const getStatusMessage = () => {
    if (!rivalInfo || !rivalInfo.rival_id) return 'No rival assigned yet';
    
    if (rivalInfo.user_weekly_xp === rivalInfo.rival_weekly_xp) {
      return `Tied at ${rivalInfo.user_weekly_xp} XP`;
    }
    
    if (rivalInfo.user_is_leading) {
      return `Leading by ${Math.abs(rivalInfo.xp_difference)} XP`;
    } else {
      return `Behind by ${Math.abs(rivalInfo.xp_difference)} XP`;
    }
  };

  const getMotivationalMessage = () => {
    if (!rivalInfo || !rivalInfo.rival_id) return 'Complete activities to get matched with a rival!';
    
    if (rivalInfo.user_weekly_xp === 0 && rivalInfo.rival_weekly_xp === 0) {
      return 'The competition begins! Start earning XP to take the lead.';
    }
    
    if (rivalInfo.user_is_leading) {
      const messages = [
        "You're in the lead! Keep pushing to stay ahead.",
        "Excellent work! Your rival is trying to catch up.",
        "Dominating this week! Maintain your momentum."
      ];
      return messages[Math.floor(Math.random() * messages.length)];
    } else {
      const messages = [
        "Time to step up your game and overtake your rival!",
        "Your rival is ahead, but the week isn't over yet!",
        "Every XP counts - you can still turn this around!"
      ];
      return messages[Math.floor(Math.random() * messages.length)];
    }
  };

  if (loading) {
    return (
      <Card className={cn('animate-pulse', className)} data-cy="rival-widget">
        <CardHeader>
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded" />
            <div className="h-3 bg-gray-200 rounded w-3/4" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!rivalInfo || !rivalInfo.rival_id) {
    return (
      <Card className={cn('border-dashed border-2 border-gray-300', className)} data-cy="rival-widget-no-rival">
        <CardContent className="p-6 text-center space-y-3">
          <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
            <Target className="w-6 h-6 text-gray-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-700">No Rival Yet</h3>
            <p className="text-sm text-gray-500 mt-1">
              {getMotivationalMessage()}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchRivalInfo()}
            className="mt-3"
          >
            Check for Rival
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card 
        className={cn(
          'relative overflow-hidden border-2 cursor-pointer transition-all duration-300 hover:shadow-lg',
          rivalInfo.user_is_leading 
            ? 'border-green-300 bg-gradient-to-br from-green-50 to-emerald-50' 
            : 'border-orange-300 bg-gradient-to-br from-orange-50 to-red-50',
          className
        )}
        onClick={() => setShowRivalModal(true)}
        data-cy="rival-widget"
      >
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <Sword 
              key={i}
              className="absolute w-3 h-3 text-gray-300 opacity-40 animate-pulse"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.5}s`
              }}
            />
          ))}
        </div>

        <CardHeader className="relative pb-2">
          <CardTitle className="flex items-center justify-between text-lg">
            <div className="flex items-center gap-2">
              <Sword className="w-5 h-5 text-orange-500" />
              Weekly Rival
            </div>
            <Badge 
              className={cn(
                'border-2',
                rivalInfo.user_is_leading 
                  ? 'bg-green-100 text-green-800 border-green-300' 
                  : 'bg-orange-100 text-orange-800 border-orange-300'
              )}
            >
              {rivalInfo.user_is_leading ? 'Leading' : 'Behind'}
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="relative space-y-4">
          {/* Rival vs User Display */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-medium">You</div>
                  <div className="text-xs text-muted-foreground">
                    {rivalInfo.user_weekly_xp.toLocaleString()} XP
                  </div>
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-xs text-muted-foreground">VS</div>
                <Sword className="w-4 h-4 text-orange-500 mx-auto" />
              </div>
              
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <div className="text-sm font-medium">{rivalInfo.rival_display_name}</div>
                  <div className="text-xs text-muted-foreground">
                    {rivalInfo.rival_weekly_xp.toLocaleString()} XP
                  </div>
                </div>
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <Crown className="w-4 h-4 text-purple-600" />
                </div>
              </div>
            </div>

            {/* Competition Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>You</span>
                <span>{rivalInfo.rival_display_name}</span>
              </div>
              <div className="relative">
                <Progress 
                  value={getCompetitionProgress()} 
                  className="h-3"
                  data-cy="rival-progress"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-xs font-bold text-white drop-shadow">
                    {Math.abs(rivalInfo.xp_difference)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Status and Motivation */}
          <div className="text-center space-y-1">
            <div className="text-sm font-semibold text-primary">
              {getStatusMessage()}
            </div>
            <div className="text-xs text-muted-foreground">
              {getMotivationalMessage()}
            </div>
          </div>

          {/* Time Remaining */}
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>{rivalInfo.days_remaining} days remaining</span>
          </div>

          {/* Win Record (if any matches) */}
          {rivalInfo.total_matchups > 0 && (
            <div className="flex items-center justify-center gap-4 text-xs">
              <div className="flex items-center gap-1">
                <Trophy className="w-3 h-3 text-yellow-500" />
                <span>{rivalInfo.user_wins}W</span>
              </div>
              <div className="text-muted-foreground">
                {getWinPercentage()}% win rate
              </div>
              <div className="text-red-500">
                {rivalInfo.rival_wins}L
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rival Details Modal */}
      <Dialog open={showRivalModal} onOpenChange={setShowRivalModal}>
        <DialogContent className="max-w-md" data-cy="rival-details-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sword className="w-5 h-5 text-orange-500" />
              Weekly Rivalry
            </DialogTitle>
            <DialogDescription>
              Compete head-to-head with {rivalInfo.rival_display_name} this week
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Detailed Competition View */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {rivalInfo.user_weekly_xp.toLocaleString()}
                  </div>
                  <div className="text-sm text-blue-600 font-medium">Your XP</div>
                  <div className="text-xs text-muted-foreground mt-1">This Week</div>
                </div>
                
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {rivalInfo.rival_weekly_xp.toLocaleString()}
                  </div>
                  <div className="text-sm text-purple-600 font-medium">
                    {rivalInfo.rival_display_name}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Lvl {rivalInfo.rival_level} • {rivalInfo.rival_title}
                  </div>
                </div>
              </div>

              {/* Competition Stats */}
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Competition Status:</span>
                  <span className={cn(
                    'font-bold',
                    rivalInfo.user_is_leading ? 'text-green-600' : 'text-orange-600'
                  )}>
                    {getStatusMessage()}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span>Days Remaining:</span>
                  <span className="font-bold">{rivalInfo.days_remaining}</span>
                </div>
                
                {rivalInfo.total_matchups > 0 && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span>Total Matchups:</span>
                      <span className="font-bold">{rivalInfo.total_matchups}</span>
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span>Your Win Rate:</span>
                      <span className="font-bold text-green-600">{getWinPercentage()}%</span>
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span>Record:</span>
                      <span className="font-bold">
                        {rivalInfo.user_wins}W - {rivalInfo.rival_wins}L
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Motivational Message */}
              <div className="bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-lg p-3">
                <div className="flex items-center gap-2 text-orange-700 mb-2">
                  <Star className="w-4 h-4" />
                  <span className="font-semibold">Competition Update</span>
                </div>
                <div className="text-sm text-orange-600">
                  {getMotivationalMessage()}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowRivalModal(false)}
                className="flex-1"
              >
                Close
              </Button>
              
              <Button
                onClick={() => {
                  setShowRivalModal(false);
                  onChallengeAccepted?.();
                }}
                className="flex-1 bg-orange-500 hover:bg-orange-600"
              >
                <Zap className="w-4 h-4 mr-2" />
                Accept Challenge
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
