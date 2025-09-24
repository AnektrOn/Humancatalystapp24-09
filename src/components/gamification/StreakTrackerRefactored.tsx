// src/components/gamification/StreakTrackerRefactored.tsx
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Flame, Shield, Snowflake, Clock, Zap, AlertTriangle, Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import { Database } from '@/integrations/supabase/types';

type Progress = Database['public']['Tables']['user_progress']['Row'];

interface StreakProtectionStatus {
  shields_available: number;
  is_frozen: boolean;
  freeze_expires_at: string | null;
  current_streak: number;
  protection_events_count: number;
}

interface StreakTrackerRefactoredProps {
  progress: Progress;
  className?: string;
  showProtectionControls?: boolean;
}

export const StreakTrackerRefactored: React.FC<StreakTrackerRefactoredProps> = ({ 
  progress,
  className, 
  showProtectionControls = true 
}) => {
  const [protectionStatus, setProtectionStatus] = useState<StreakProtectionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [activatingFreeze, setActivatingFreeze] = useState(false);
  const [showFreezeModal, setShowFreezeModal] = useState(false);
  const [freezeTimeLeft, setFreezeTimeLeft] = useState<string>('');
  const { toast } = useToast();

  // Get streak data from progress prop instead of fetching
  const currentStreak = progress.daily_streak || 0;
  const streakShields = progress.streak_shields || 0;
  const isFrozen = progress.streak_frozen_until ? new Date(progress.streak_frozen_until) > new Date() : false;
  const freezeExpiresAt = progress.streak_frozen_until;

  useEffect(() => {
    // Set protection status from progress data
    setProtectionStatus({
      shields_available: streakShields,
      is_frozen: isFrozen,
      freeze_expires_at: freezeExpiresAt,
      current_streak: currentStreak,
      protection_events_count: 0
    });
    setLoading(false);
  }, [progress]);

  // Update freeze countdown
  useEffect(() => {
    if (!isFrozen || !freezeExpiresAt) return;

    const updateCountdown = () => {
      const now = new Date();
      const expiry = new Date(freezeExpiresAt);
      const timeDiff = expiry.getTime() - now.getTime();

      if (timeDiff <= 0) {
        setFreezeTimeLeft('');
        return;
      }

      const hours = Math.floor(timeDiff / (1000 * 60 * 60));
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
      setFreezeTimeLeft(`${hours}h ${minutes}m`);
    };

    updateCountdown();
    const countdown = setInterval(updateCountdown, 60000); // Update every minute
    return () => clearInterval(countdown);
  }, [isFrozen, freezeExpiresAt]);

  const activateStreakFreeze = async () => {
    if (streakShields <= 0) {
      toast({
        title: "No Shields Available",
        description: "You need at least one Streak Shield to activate freeze protection.",
        variant: "destructive"
      });
      return;
    }

    setActivatingFreeze(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please log in to activate streak protection.",
          variant: "destructive"
        });
        return;
      }

      // Calculate freeze end time (24 hours from now)
      const freezeUntil = new Date();
      freezeUntil.setHours(freezeUntil.getHours() + 24);

      // Update user progress with shield usage and freeze activation
      const { error } = await supabase
        .from('user_progress')
        .update({
          streak_shields: Math.max(0, streakShields - 1),
          streak_frozen_until: freezeUntil.toISOString()
        })
        .eq('user_id', user.id);

      if (error) {
        console.error('Error activating streak freeze:', error);
        toast({
          title: "Activation Failed",
          description: "Unable to activate streak freeze. Please try again.",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Streak Frozen! ❄️",
        description: "Your streak is now protected for 24 hours.",
        variant: "default"
      });

      setShowFreezeModal(false);
    } catch (error) {
      console.error('Error activating streak freeze:', error);
      toast({
        title: "Error",
        description: "Failed to activate streak freeze. Please try again.",
        variant: "destructive"
      });
    } finally {
      setActivatingFreeze(false);
    }
  };

  const getStreakLevel = (streak: number) => {
    if (streak >= 100) return { level: 'Legendary', color: 'from-yellow-400 to-orange-500', icon: '🔥' };
    if (streak >= 50) return { level: 'Epic', color: 'from-purple-400 to-pink-500', icon: '⚡' };
    if (streak >= 30) return { level: 'Rare', color: 'from-blue-400 to-indigo-500', icon: '💎' };
    if (streak >= 14) return { level: 'Uncommon', color: 'from-green-400 to-emerald-500', icon: '🌟' };
    if (streak >= 7) return { level: 'Common', color: 'from-slate-400 to-slate-500', icon: '✨' };
    return { level: 'Starting', color: 'from-gray-400 to-gray-500', icon: '🌱' };
  };

  const streakLevel = getStreakLevel(currentStreak);

  if (loading) {
    return (
      <Card className={cn('animate-pulse', className)}>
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

  return (
    <>
      <Card className={cn('relative overflow-hidden border-2', className)} data-cy="streak-tracker">
        {/* Background gradient based on streak level */}
        <div className={cn('absolute inset-0 bg-gradient-to-br opacity-5', streakLevel.color)} />
        
        <CardHeader className="relative">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className={cn('w-5 h-5', currentStreak > 0 ? 'text-orange-500' : 'text-gray-400')} />
              Daily Streak
            </div>
            
            {currentStreak > 0 && (
              <Badge className={cn('bg-gradient-to-r text-white', streakLevel.color)}>
                {streakLevel.level}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Streak Display */}
          <div className="text-center space-y-2">
            <div className="text-4xl font-bold">
              {streakLevel.icon}
            </div>
            <div className="text-3xl font-bold text-primary">
              {currentStreak} Day{currentStreak !== 1 ? 's' : ''}
            </div>
            <div className="text-sm text-muted-foreground">
              {currentStreak === 0 
                ? "Start your journey today!"
                : `Keep it going! You're on fire! 🔥`
              }
            </div>
          </div>

          {/* Progress toward next milestone */}
          {currentStreak > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress to next level</span>
                <span>
                  {currentStreak >= 100 ? 'Max Level!' : 
                   currentStreak >= 50 ? `${100 - currentStreak} days to Legendary` :
                   currentStreak >= 30 ? `${50 - currentStreak} days to Epic` :
                   currentStreak >= 14 ? `${30 - currentStreak} days to Rare` :
                   currentStreak >= 7 ? `${14 - currentStreak} days to Uncommon` :
                   `${7 - currentStreak} days to Common`
                  }
                </span>
              </div>
              <Progress 
                value={
                  currentStreak >= 100 ? 100 :
                  currentStreak >= 50 ? ((currentStreak - 50) / 50) * 100 :
                  currentStreak >= 30 ? ((currentStreak - 30) / 20) * 100 :
                  currentStreak >= 14 ? ((currentStreak - 14) / 16) * 100 :
                  currentStreak >= 7 ? ((currentStreak - 7) / 7) * 100 :
                  (currentStreak / 7) * 100
                }
                className="h-2"
              />
            </div>
          )}

          {/* Protection Status */}
          {showProtectionControls && (
            <div className="space-y-3 pt-2 border-t">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium">Protection</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  {streakShields} Shield{streakShields !== 1 ? 's' : ''}
                </Badge>
              </div>

              {isFrozen ? (
                <div className="flex items-center gap-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                  <Snowflake className="w-4 h-4 text-blue-500" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-blue-700">Streak Frozen</div>
                    <div className="text-xs text-blue-600">
                      Protected for {freezeTimeLeft || 'some time'}
                    </div>
                  </div>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFreezeModal(true)}
                  disabled={streakShields <= 0}
                  className="w-full"
                >
                  <Snowflake className="w-4 h-4 mr-2" />
                  {streakShields > 0 ? 'Activate Freeze Protection' : 'No Shields Available'}
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Freeze Activation Modal */}
      <Dialog open={showFreezeModal} onOpenChange={setShowFreezeModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Snowflake className="w-5 h-5 text-blue-500" />
              Activate Streak Freeze
            </DialogTitle>
            <DialogDescription>
              Use one Streak Shield to protect your {currentStreak}-day streak for 24 hours
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2 text-blue-700">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-medium">Protection Details</span>
              </div>
              <ul className="text-sm text-blue-600 space-y-1 ml-6">
                <li>• Your streak will be frozen for 24 hours</li>
                <li>• Missing activities won't break your streak</li>
                <li>• One Streak Shield will be consumed</li>
                <li>• You currently have {streakShields} shield{streakShields !== 1 ? 's' : ''}</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowFreezeModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              
              <Button
                onClick={activateStreakFreeze}
                disabled={activatingFreeze || streakShields <= 0}
                className="flex-1 bg-blue-500 hover:bg-blue-600"
              >
                {activatingFreeze ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    Activating...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Use Shield
                  </div>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
