// src/components/gamification/MissionLog.tsx
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Target, 
  Calendar, 
  Crown, 
  Gift, 
  Zap, 
  CheckCircle, 
  Clock,
  Award,
  Flame,
  Star
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useDashboard } from '@/contexts/DashboardContext';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

interface Mission {
  mission_id: string;
  title: string;
  description: string;
  category: 'DAILY' | 'WEEKLY' | 'MAIN_QUEST';
  requirements: any;
  rewards: any;
  status: 'ACTIVE' | 'COMPLETED' | 'CLAIMED';
  progress: any;
  progress_percentage: number;
  can_claim: boolean;
  order_index: number;
}

export const MissionLog: React.FC<{ className?: string }> = ({ className }) => {
  const { user, refreshData } = useDashboard();
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingMission, setClaimingMission] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchMissions();
    }
  }, [user]);

  const fetchMissions = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .rpc('get_user_missions_with_progress', { user_uuid: user.id });

      if (error) {
        console.error('Error fetching missions:', error);
        return;
      }

      setMissions(data || []);
    } catch (error) {
      console.error('Error fetching missions:', error);
    } finally {
      setLoading(false);
    }
  };

  const claimReward = async (missionId: string) => {
    if (!user) return;

    setClaimingMission(missionId);
    try {
      const { data, error } = await supabase
        .rpc('claim_mission_reward', { 
          user_uuid: user.id, 
          mission_uuid: missionId 
        });

      if (error) {
        toast({
          title: "Claim Failed",
          description: error.message,
          variant: "destructive"
        });
        return;
      }

      const result = data[0];
      if (result.success) {
        toast({
          title: "Mission Completed! 🎉",
          description: `You earned ${result.xp_awarded} XP and other rewards!`,
          variant: "default"
        });

        // Refresh missions and dashboard data
        await Promise.all([fetchMissions(), refreshData()]);
      } else {
        toast({
          title: "Claim Failed",
          description: result.error_message,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error claiming reward:', error);
      toast({
        title: "Error",
        description: "Failed to claim reward. Please try again.",
        variant: "destructive"
      });
    } finally {
      setClaimingMission(null);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'DAILY': return Calendar;
      case 'WEEKLY': return Target;
      case 'MAIN_QUEST': return Crown;
      default: return Target;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'DAILY': return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'WEEKLY': return 'bg-green-100 text-green-700 border-green-300';
      case 'MAIN_QUEST': return 'bg-purple-100 text-purple-700 border-purple-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getStatusIcon = (status: string, canClaim: boolean) => {
    if (status === 'CLAIMED') return CheckCircle;
    if (canClaim) return Gift;
    return Clock;
  };

  const getStatusColor = (status: string, canClaim: boolean) => {
    if (status === 'CLAIMED') return 'text-green-500';
    if (canClaim) return 'text-orange-500 animate-pulse';
    return 'text-gray-400';
  };

  const formatRewards = (rewards: any) => {
    const rewardItems = [];
    if (rewards.xp) rewardItems.push(`${rewards.xp} XP`);
    if (rewards.fragments) rewardItems.push(`${rewards.fragments} Fragments`);
    if (rewards.streak_shields) rewardItems.push(`${rewards.streak_shields} Shields`);
    if (rewards.title) rewardItems.push(`Title: "${rewards.title}"`);
    return rewardItems.join(', ') || 'Special Rewards';
  };

  if (loading) {
    return (
      <Card className={cn('animate-pulse', className)}>
        <CardHeader>
          <div className="h-6 bg-gray-200 rounded w-1/2" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="space-y-2">
              <div className="h-4 bg-gray-200 rounded" />
              <div className="h-2 bg-gray-200 rounded w-3/4" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  const groupedMissions = {
    DAILY: missions.filter(m => m.category === 'DAILY'),
    WEEKLY: missions.filter(m => m.category === 'WEEKLY'),
    MAIN_QUEST: missions.filter(m => m.category === 'MAIN_QUEST')
  };

  return (
    <Card className={cn('h-fit', className)} data-cy="mission-log">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-purple-500" />
          Mission Log
          <Badge variant="outline" className="ml-auto">
            {missions.filter(m => m.can_claim).length} Ready
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-6">
            {Object.entries(groupedMissions).map(([category, categoryMissions]) => {
              if (categoryMissions.length === 0) return null;
              
              const CategoryIcon = getCategoryIcon(category);
              
              return (
                <div key={category} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <CategoryIcon className="w-4 h-4" />
                    <h3 className="font-semibold text-sm">
                      {category === 'MAIN_QUEST' ? 'Main Quest' : category.charAt(0) + category.slice(1).toLowerCase()}
                    </h3>
                    <div className="flex-1 border-t border-gray-200" />
                  </div>

                  <div className="space-y-3">
                    {categoryMissions.map((mission) => {
                      const StatusIcon = getStatusIcon(mission.status, mission.can_claim);
                      const statusColor = getStatusColor(mission.status, mission.can_claim);
                      
                      return (
                        <div 
                          key={mission.mission_id}
                          className={cn(
                            'p-4 rounded-lg border-2 transition-all duration-200',
                            mission.can_claim 
                              ? 'border-orange-200 bg-orange-50 shadow-md' 
                              : mission.status === 'CLAIMED'
                              ? 'border-green-200 bg-green-50'
                              : 'border-gray-200 bg-white hover:border-gray-300'
                          )}
                        >
                          <div className="space-y-3">
                            {/* Mission Header */}
                            <div className="flex items-start justify-between">
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-semibold text-sm">{mission.title}</h4>
                                  <Badge className={cn('text-xs', getCategoryColor(mission.category))}>
                                    {category === 'MAIN_QUEST' ? 'Quest' : category}
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {mission.description}
                                </p>
                              </div>
                              
                              <StatusIcon className={cn('w-5 h-5 flex-shrink-0', statusColor)} />
                            </div>

                            {/* Progress Bar */}
                            <div className="space-y-2">
                              <div className="flex justify-between text-xs">
                                <span>Progress</span>
                                <span className="font-medium">
                                  {Math.round(mission.progress_percentage)}%
                                </span>
                              </div>
                              <Progress 
                                value={mission.progress_percentage} 
                                className="h-2"
                              />
                              <div className="text-xs text-muted-foreground">
                                {mission.progress.current || 0} / {mission.requirements.count || 1} completed
                              </div>
                            </div>

                            {/* Rewards */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Award className="w-3 h-3" />
                                <span>{formatRewards(mission.rewards)}</span>
                              </div>

                              {mission.can_claim && (
                                <Button
                                  size="sm"
                                  onClick={() => claimReward(mission.mission_id)}
                                  disabled={claimingMission === mission.mission_id}
                                  className="bg-orange-500 hover:bg-orange-600 text-white"
                                >
                                  {claimingMission === mission.mission_id ? (
                                    <div className="flex items-center gap-2">
                                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white" />
                                      Claiming...
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1">
                                      <Gift className="w-3 h-3" />
                                      Claim
                                    </div>
                                  )}
                                </Button>
                              )}

                              {mission.status === 'CLAIMED' && (
                                <Badge className="bg-green-100 text-green-700 text-xs">
                                  Completed
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {missions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No active missions at the moment.</p>
                <p className="text-sm">Check back later for new challenges!</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
