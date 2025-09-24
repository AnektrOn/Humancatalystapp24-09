import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Flame, Sparkles, Clock, Gift, Star, Zap } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

interface RewardItem {
  id: string;
  item_type: string;
  value_string: string | null;
  value_integer: number | null;
  rarity: string;
  display_name: string;
  description: string | null;
  icon_url: string | null;
}

interface FlareClaimResponse {
  success: boolean;
  reward?: RewardItem;
  error?: string;
  nextClaimAvailable?: string;
}

interface StellarFlareProps {
  className?: string;
  onRewardClaimed?: (reward: RewardItem) => void;
}

export const StellarFlare: React.FC<StellarFlareProps> = ({ 
  className, 
  onRewardClaimed 
}) => {
  const [canClaim, setCanClaim] = useState(false);
  const [timeUntilNext, setTimeUntilNext] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [lastReward, setLastReward] = useState<RewardItem | null>(null);
  const [nextClaimTime, setNextClaimTime] = useState<Date | null>(null);
  const { toast } = useToast();

  // Check claim status on mount and periodically
  useEffect(() => {
    checkClaimStatus();
    const interval = setInterval(checkClaimStatus, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  // Update countdown timer
  useEffect(() => {
    if (!nextClaimTime || canClaim) return;

    const updateCountdown = () => {
      const now = new Date();
      const timeDiff = nextClaimTime.getTime() - now.getTime();

      if (timeDiff <= 0) {
        setCanClaim(true);
        setTimeUntilNext('');
        return;
      }

      const hours = Math.floor(timeDiff / (1000 * 60 * 60));
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

      setTimeUntilNext(`${hours}h ${minutes}m ${seconds}s`);
    };

    updateCountdown();
    const countdown = setInterval(updateCountdown, 1000);
    return () => clearInterval(countdown);
  }, [nextClaimTime, canClaim]);

  const checkClaimStatus = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Check if user can claim
      const { data: canClaimData, error } = await supabase
        .rpc('can_claim_daily_flare', { user_uuid: user.id });

      if (error) {
        console.error('Error checking claim status:', error);
        // Fallback behavior - assume they can claim
        setCanClaim(true);
        return;
      }

      setCanClaim(canClaimData);

      if (!canClaimData) {
        // Get the last claim time to calculate next available time
        const { data: userProgress } = await supabase
          .from('user_progress')
          .select('last_flare_claim')
          .eq('user_id', user.id)
          .single();

        if (userProgress?.last_flare_claim) {
          const nextTime = new Date(new Date(userProgress.last_flare_claim).getTime() + 22 * 60 * 60 * 1000);
          setNextClaimTime(nextTime);
        }
      }
    } catch (error) {
      console.error('Error checking claim status:', error);
    } finally {
      setLoading(false);
    }
  };

  const claimFlare = async () => {
    setClaiming(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast({
          title: "Authentication Required",
          description: "Please log in to claim your Stellar Flare",
          variant: "destructive"
        });
        return;
      }

      const response = await fetch('/supabase/functions/v1/claim-daily-flare', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      const result: FlareClaimResponse = await response.json();

      if (result.success && result.reward) {
        setLastReward(result.reward);
        setShowRewardModal(true);
        setCanClaim(false);
        
        if (result.nextClaimAvailable) {
          setNextClaimTime(new Date(result.nextClaimAvailable));
        }

        // Notify parent component
        onRewardClaimed?.(result.reward);

        toast({
          title: "Stellar Flare Claimed! ✨",
          description: `You received: ${result.reward.display_name}`,
          variant: "default"
        });
      } else {
        toast({
          title: "Claim Failed",
          description: result.error || "Unable to claim your Stellar Flare",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error claiming flare:', error);
      toast({
        title: "Error",
        description: "Failed to claim Stellar Flare. Please try again.",
        variant: "destructive"
      });
    } finally {
      setClaiming(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'COMMON': return 'text-gray-600 border-gray-300 bg-gray-50';
      case 'UNCOMMON': return 'text-green-600 border-green-300 bg-green-50';
      case 'RARE': return 'text-blue-600 border-blue-300 bg-blue-50';
      case 'EPIC': return 'text-purple-600 border-purple-300 bg-purple-50';
      case 'LEGENDARY': return 'text-yellow-600 border-yellow-300 bg-yellow-50';
      default: return 'text-gray-600 border-gray-300 bg-gray-50';
    }
  };

  const getRarityGlow = (rarity: string) => {
    switch (rarity) {
      case 'COMMON': return 'shadow-gray-200';
      case 'UNCOMMON': return 'shadow-green-200';
      case 'RARE': return 'shadow-blue-200';
      case 'EPIC': return 'shadow-purple-200';
      case 'LEGENDARY': return 'shadow-yellow-200';
      default: return 'shadow-gray-200';
    }
  };

  return (
    <>
      <Card className={cn('relative overflow-hidden border-2', className)} data-cy="stellar-flare-widget">
        {/* Animated background effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(120,119,198,0.3),transparent_50%)]" />
        
        <CardHeader className="relative">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Flame className={cn('w-5 h-5', canClaim ? 'text-orange-500 animate-pulse' : 'text-gray-500')} />
            Daily Stellar Flare
            {canClaim && <Sparkles className="w-4 h-4 text-yellow-500 animate-spin" />}
          </CardTitle>
        </CardHeader>

        <CardContent className="relative space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : canClaim ? (
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <div className="text-lg font-semibold text-primary">Your Stellar Flare is ready!</div>
                <div className="text-sm text-muted-foreground">
                  Claim your cosmic reward and discover what the universe has in store for you
                </div>
              </div>
              
              <Button 
                onClick={claimFlare}
                disabled={claiming}
                className={cn(
                  'w-full py-6 text-lg font-bold relative overflow-hidden',
                  'bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600',
                  'transform transition-all duration-300 hover:scale-105',
                  claiming && 'animate-pulse'
                )}
                data-cy="claim-flare-button"
              >
                {claiming ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                    Channeling Cosmic Energy...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Gift className="w-5 h-5" />
                    Claim Your Stellar Flare
                    <Sparkles className="w-5 h-5" />
                  </div>
                )}
                
                {/* Pulsing glow effect */}
                {canClaim && !claiming && (
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-pink-400 opacity-75 animate-ping" />
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">Next flare available in:</span>
                </div>
                <div className="text-2xl font-bold text-primary font-mono">
                  {timeUntilNext || '0h 0m 0s'}
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-xs text-muted-foreground text-center">
                  Stellar Energy Recharging...
                </div>
                <Progress 
                  value={nextClaimTime ? Math.max(0, 100 - ((nextClaimTime.getTime() - Date.now()) / (22 * 60 * 60 * 1000)) * 100) : 0}
                  className="h-2"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reward Modal */}
      <Dialog open={showRewardModal} onOpenChange={setShowRewardModal}>
        <DialogContent className="max-w-md" data-cy="reward-modal">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
              Stellar Flare Reward!
            </DialogTitle>
            <DialogDescription className="text-center">
              The cosmic energies have blessed you with a magnificent reward
            </DialogDescription>
          </DialogHeader>

          {lastReward && (
            <div className="space-y-6 py-4">
              {/* Reward Display */}
              <div className="flex flex-col items-center space-y-4">
                <div className={cn(
                  'relative p-8 rounded-full border-4 animate-pulse',
                  getRarityColor(lastReward.rarity),
                  getRarityGlow(lastReward.rarity)
                )}>
                  <div className="text-4xl">{lastReward.icon_url}</div>
                  
                  {/* Floating particles */}
                  <div className="absolute inset-0 overflow-hidden rounded-full">
                    {[...Array(6)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={cn(
                          'absolute w-2 h-2 animate-ping',
                          getRarityColor(lastReward.rarity).split(' ')[0]
                        )}
                        style={{
                          top: `${Math.random() * 100}%`,
                          left: `${Math.random() * 100}%`,
                          animationDelay: `${i * 0.2}s`
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <Badge className={cn('text-lg px-4 py-2', getRarityColor(lastReward.rarity))}>
                    {lastReward.rarity}
                  </Badge>
                  <h3 className="text-xl font-bold">{lastReward.display_name}</h3>
                  {lastReward.description && (
                    <p className="text-sm text-muted-foreground max-w-xs">
                      {lastReward.description}
                    </p>
                  )}
                </div>

                {/* Reward Value Display */}
                {lastReward.item_type === 'XP' && (
                  <div className="flex items-center gap-2 text-lg font-semibold text-primary">
                    <Zap className="w-5 h-5" />
                    +{lastReward.value_integer} XP
                  </div>
                )}

                {lastReward.item_type === 'XP_BOOST' && (
                  <div className="flex items-center gap-2 text-lg font-semibold text-orange-500">
                    <Sparkles className="w-5 h-5" />
                    {lastReward.value_integer}% XP Boost
                  </div>
                )}

                {lastReward.item_type === 'STREAK_SHIELD' && (
                  <div className="flex items-center gap-2 text-lg font-semibold text-blue-500">
                    <Star className="w-5 h-5" />
                    +{lastReward.value_integer} Streak Shield{lastReward.value_integer !== 1 ? 's' : ''}
                  </div>
                )}
              </div>

              <Button 
                onClick={() => setShowRewardModal(false)}
                className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600"
              >
                Claim Reward
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
