import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Compass, Eye, EyeOff, Star, Map, Trophy, Sparkles, Search, Crown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface ExplorationStatus {
  revealed_nodes: string[];
  total_revealed: number;
  total_nodes: number;
  exploration_percentage: number;
  recent_discoveries: any[];
  achievements: any[];
}

interface StellarNexusExplorationProps {
  className?: string;
  compact?: boolean;
}

export const StellarNexusExploration: React.FC<StellarNexusExplorationProps> = ({ 
  className, 
  compact = false 
}) => {
  const [explorationStatus, setExplorationStatus] = useState<ExplorationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [showExplorationModal, setShowExplorationModal] = useState(false);

  useEffect(() => {
    fetchExplorationStatus();
  }, []);

  const fetchExplorationStatus = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.rpc('get_user_exploration_status', {
        user_uuid: user.id
      });

      if (error) {
        console.error('Error fetching exploration status:', error);
        // Fallback data
        setExplorationStatus({
          revealed_nodes: [],
          total_revealed: 0,
          total_nodes: 50, // Estimated
          exploration_percentage: 0,
          recent_discoveries: [],
          achievements: []
        });
        return;
      }

      if (data && data.length > 0) {
        setExplorationStatus(data[0]);
      }
    } catch (error) {
      console.error('Error fetching exploration status:', error);
    } finally {
      setLoading(false);
    }
  };

  const getExplorationRank = (percentage: number) => {
    if (percentage >= 90) return { title: 'Cosmic Cartographer', color: 'text-purple-600', icon: Crown };
    if (percentage >= 70) return { title: 'Stellar Navigator', color: 'text-blue-600', icon: Compass };
    if (percentage >= 50) return { title: 'Nexus Explorer', color: 'text-green-600', icon: Map };
    if (percentage >= 25) return { title: 'Void Walker', color: 'text-orange-600', icon: Search };
    if (percentage >= 10) return { title: 'Star Seeker', color: 'text-yellow-600', icon: Eye };
    return { title: 'Cosmic Initiate', color: 'text-gray-600', icon: EyeOff };
  };

  const getAchievementIcon = (achievementType: string) => {
    switch (achievementType) {
      case 'FIRST_DISCOVERY': return '🔍';
      case 'EXPLORER_RANK': return '🗺️';
      case 'CONSTELLATION_COMPLETE': return '⭐';
      default: return '🏆';
    }
  };

  const getAchievementTitle = (achievementType: string) => {
    switch (achievementType) {
      case 'FIRST_DISCOVERY': return 'First Discovery';
      case 'EXPLORER_RANK': return 'Explorer Rank';
      case 'CONSTELLATION_COMPLETE': return 'Constellation Master';
      default: return 'Unknown Achievement';
    }
  };

  if (loading) {
    return (
      <Card className={cn('animate-pulse', className)} data-cy="stellar-exploration">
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

  if (!explorationStatus) {
    return (
      <Card className={cn('border-dashed border-2 border-gray-300', className)}>
        <CardContent className="p-6 text-center space-y-3">
          <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
            <Map className="w-6 h-6 text-gray-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-700">Stellar Nexus Locked</h3>
            <p className="text-sm text-gray-500 mt-1">
              Complete your first lesson to begin exploring the cosmic map
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const rank = getExplorationRank(explorationStatus.exploration_percentage);
  const RankIcon = rank.icon;

  if (compact) {
    return (
      <Card className={cn('border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-indigo-50', className)} data-cy="stellar-exploration-compact">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Compass className="w-6 h-6 text-purple-500" />
                {explorationStatus.exploration_percentage > 0 && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                )}
              </div>
              <div>
                <div className="font-semibold text-sm">Stellar Nexus</div>
                <div className="text-xs text-muted-foreground">
                  {explorationStatus.exploration_percentage.toFixed(1)}% Explored
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <Badge className={cn('text-xs px-2 py-1', rank.color)}>
                <RankIcon className="w-3 h-3 mr-1" />
                {rank.title}
              </Badge>
            </div>
          </div>
          
          <div className="mt-3 space-y-2">
            <Progress 
              value={explorationStatus.exploration_percentage} 
              className="h-2"
            />
            <div className="text-xs text-muted-foreground text-center">
              {explorationStatus.total_revealed} / {explorationStatus.total_nodes} nodes revealed
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card 
        className={cn(
          'relative overflow-hidden border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-indigo-50 cursor-pointer transition-all duration-300 hover:shadow-lg',
          className
        )}
        onClick={() => setShowExplorationModal(true)}
        data-cy="stellar-exploration"
      >
        {/* Background effects */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(147,51,234,0.1),transparent_50%)]" />
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <Star 
              key={i}
              className="absolute w-1 h-1 text-purple-400 opacity-60 animate-pulse"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.7}s`
              }}
            />
          ))}
        </div>

        <CardHeader className="relative">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-purple-500" />
              Stellar Nexus Exploration
            </div>
            <Badge className={cn('border-2', rank.color)}>
              <RankIcon className="w-3 h-3 mr-1" />
              {rank.title}
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="relative space-y-4">
          {/* Exploration Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Map className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium">Cosmic Map Progress</span>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-purple-600">
                  {explorationStatus.exploration_percentage.toFixed(1)}%
                </div>
                <div className="text-xs text-muted-foreground">
                  {explorationStatus.total_revealed} / {explorationStatus.total_nodes} nodes
                </div>
              </div>
            </div>

            <Progress 
              value={explorationStatus.exploration_percentage} 
              className="h-3"
              data-cy="exploration-progress"
            />
          </div>

          {/* Recent Discoveries */}
          {explorationStatus.recent_discoveries.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-purple-700">
                <Search className="w-4 h-4" />
                Recent Discoveries
              </div>
              <div className="space-y-1">
                {explorationStatus.recent_discoveries.slice(0, 3).map((discovery, index) => (
                  <div key={index} className="text-xs text-purple-600 flex items-center gap-2">
                    <div className="w-1 h-1 bg-purple-400 rounded-full" />
                    <span>
                      {discovery.discovery_method === 'LESSON_COMPLETION' ? '📚' : '🔍'} 
                      {discovery.discovery_method === 'LESSON_COMPLETION' ? 'Lesson completed' : 'Area explored'}
                      {discovery.xp_bonus > 0 && ` (+${discovery.xp_bonus} XP)`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Achievements */}
          {explorationStatus.achievements.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-orange-700">
                <Trophy className="w-4 h-4" />
                Exploration Achievements
              </div>
              <div className="flex flex-wrap gap-1">
                {explorationStatus.achievements.map((achievement, index) => (
                  <Badge 
                    key={index}
                    variant="outline" 
                    className="text-xs bg-orange-50 text-orange-700 border-orange-300"
                  >
                    {getAchievementIcon(achievement.achievement_type)} {getAchievementTitle(achievement.achievement_type)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Exploration Call to Action */}
          {explorationStatus.exploration_percentage < 100 && (
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-3">
              <div className="flex items-center gap-2 text-purple-700 mb-1">
                <Sparkles className="w-4 h-4" />
                <span className="font-semibold text-sm">Undiscovered Regions</span>
              </div>
              <div className="text-xs text-purple-600">
                {explorationStatus.total_nodes - explorationStatus.total_revealed} cosmic regions remain shrouded in mystery. 
                Complete lessons to clear the fog and discover hidden knowledge!
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Exploration Details Modal */}
      <Dialog open={showExplorationModal} onOpenChange={setShowExplorationModal}>
        <DialogContent className="max-w-md" data-cy="exploration-details-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-purple-500" />
              Stellar Nexus Exploration
            </DialogTitle>
            <DialogDescription>
              Your journey through the cosmic learning map
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="text-center space-y-4">
              <div className="p-6 bg-purple-50 rounded-full mx-auto w-fit">
                <RankIcon className="w-8 h-8 text-purple-500" />
              </div>
              
              <div>
                <div className={cn('text-2xl font-bold', rank.color)}>{rank.title}</div>
                <div className="text-sm text-muted-foreground">
                  {explorationStatus.exploration_percentage.toFixed(1)}% of the cosmic map explored
                </div>
              </div>

              <Progress 
                value={explorationStatus.exploration_percentage} 
                className="h-4"
              />
            </div>

            <div className="bg-gray-50 p-4 rounded-lg space-y-3">
              <div className="flex justify-between text-sm">
                <span>Nodes Revealed:</span>
                <span className="font-bold">
                  {explorationStatus.total_revealed} / {explorationStatus.total_nodes}
                </span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span>Explorer Rank:</span>
                <span className={cn('font-bold', rank.color)}>{rank.title}</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span>Achievements Earned:</span>
                <span className="font-bold">{explorationStatus.achievements.length}</span>
              </div>
            </div>

            {/* Recent Discoveries */}
            {explorationStatus.recent_discoveries.length > 0 && (
              <div>
                <h4 className="font-semibold text-purple-700 mb-2">Recent Discoveries</h4>
                <div className="space-y-2">
                  {explorationStatus.recent_discoveries.slice(0, 5).map((discovery, index) => (
                    <div key={index} className="bg-purple-50 p-2 rounded text-sm">
                      <div className="flex justify-between items-center">
                        <span>
                          {discovery.discovery_method === 'LESSON_COMPLETION' ? '📚 Lesson' : '🔍 Exploration'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(discovery.revealed_at).toLocaleDateString()}
                        </span>
                      </div>
                      {discovery.xp_bonus > 0 && (
                        <div className="text-xs text-green-600 mt-1">
                          +{discovery.xp_bonus} exploration bonus XP
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Achievements */}
            {explorationStatus.achievements.length > 0 && (
              <div>
                <h4 className="font-semibold text-orange-700 mb-2">Exploration Achievements</h4>
                <div className="space-y-2">
                  {explorationStatus.achievements.map((achievement, index) => (
                    <div key={index} className="bg-orange-50 p-2 rounded text-sm">
                      <div className="flex justify-between items-center">
                        <span>
                          {getAchievementIcon(achievement.achievement_type)} {getAchievementTitle(achievement.achievement_type)}
                        </span>
                        <span className="text-xs text-orange-600 font-bold">
                          +{achievement.xp_reward} XP
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Unlocked {new Date(achievement.unlocked_at).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Button 
              onClick={() => setShowExplorationModal(false)}
              className="w-full"
              variant="outline"
            >
              Continue Exploring
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
