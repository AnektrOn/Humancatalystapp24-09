import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Globe, Users, Target, Clock, Trophy, Star, Zap, Gift, Crown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface GlobalEvent {
  id: number;
  title: string;
  description: string;
  goal_metric: string;
  current_progress: number;
  goal_target: number;
  progress_percentage: number;
  reward_description: string;
  reward_type: string;
  time_remaining_hours: number | null;
  is_completed: boolean;
  user_contribution: number;
}

interface GlobalEventProgressProps {
  className?: string;
  showAllEvents?: boolean;
}

export const GlobalEventProgress: React.FC<GlobalEventProgressProps> = ({ 
  className, 
  showAllEvents = false 
}) => {
  const [globalEvents, setGlobalEvents] = useState<GlobalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<GlobalEvent | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);

  useEffect(() => {
    fetchGlobalEvents();
    
    // Refresh every 5 minutes to show updated progress
    const interval = setInterval(fetchGlobalEvents, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchGlobalEvents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_active_global_events');

      if (error) {
        console.error('Error fetching global events:', error);
        // Fallback - show empty state
        setGlobalEvents([]);
        return;
      }

      setGlobalEvents(data || []);
    } catch (error) {
      console.error('Error fetching global events:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'LESSONS_COMPLETED': return <Target className="w-4 h-4" />;
      case 'HABITS_COMPLETED': return <Zap className="w-4 h-4" />;
      case 'XP_EARNED': return <Star className="w-4 h-4" />;
      case 'STREAKS_MAINTAINED': return <Trophy className="w-4 h-4" />;
      default: return <Globe className="w-4 h-4" />;
    }
  };

  const getMetricLabel = (metric: string) => {
    switch (metric) {
      case 'LESSONS_COMPLETED': return 'Lessons';
      case 'HABITS_COMPLETED': return 'Habits';
      case 'XP_EARNED': return 'XP';
      case 'STREAKS_MAINTAINED': return 'Streaks';
      default: return 'Progress';
    }
  };

  const getRewardTypeColor = (rewardType: string) => {
    switch (rewardType) {
      case 'XP_WEEKEND': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'FRAGMENT_BOOST': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'COMMUNITY_BONUS': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toLocaleString();
  };

  const formatTimeRemaining = (hours: number | null) => {
    if (!hours) return 'No time limit';
    
    if (hours < 24) {
      return `${Math.floor(hours)}h remaining`;
    }
    
    const days = Math.floor(hours / 24);
    const remainingHours = Math.floor(hours % 24);
    
    if (days > 7) {
      const weeks = Math.floor(days / 7);
      return `${weeks}w ${days % 7}d remaining`;
    }
    
    return `${days}d ${remainingHours}h remaining`;
  };

  const openEventDetails = (event: GlobalEvent) => {
    setSelectedEvent(event);
    setShowEventModal(true);
  };

  if (loading) {
    return (
      <Card className={cn('animate-pulse', className)} data-cy="global-events">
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

  if (globalEvents.length === 0) {
    return (
      <Card className={cn('border-dashed border-2 border-gray-300', className)}>
        <CardContent className="p-6 text-center space-y-3">
          <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
            <Globe className="w-6 h-6 text-gray-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-700">No Active Global Events</h3>
            <p className="text-sm text-gray-500 mt-1">
              Check back soon for community challenges!
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const displayEvents = showAllEvents ? globalEvents : globalEvents.slice(0, 1);

  return (
    <>
      <div className={cn('space-y-4', className)} data-cy="global-events">
        {displayEvents.map((event) => (
          <Card 
            key={event.id}
            className={cn(
              'relative overflow-hidden border-2 cursor-pointer transition-all duration-300 hover:shadow-lg',
              event.is_completed 
                ? 'border-green-300 bg-gradient-to-br from-green-50 to-emerald-50' 
                : 'border-blue-300 bg-gradient-to-br from-blue-50 to-indigo-50'
            )}
            onClick={() => openEventDetails(event)}
          >
            {/* Background effects */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(6)].map((_, i) => (
                <Star 
                  key={i}
                  className="absolute w-2 h-2 text-blue-400 opacity-40 animate-pulse"
                  style={{
                    top: `${Math.random() * 100}%`,
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${i * 0.6}s`
                  }}
                />
              ))}
            </div>

            <CardHeader className="relative pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2 text-lg mb-2">
                    <Globe className="w-5 h-5 text-blue-500" />
                    {event.title}
                    {event.is_completed && (
                      <Badge className="bg-green-100 text-green-800 border-green-300">
                        <Trophy className="w-3 h-3 mr-1" />
                        Completed
                      </Badge>
                    )}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {event.description}
                  </p>
                </div>
                
                <Badge className={cn('border-2 ml-3', getRewardTypeColor(event.reward_type))}>
                  {event.reward_type.replace('_', ' ')}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="relative space-y-4">
              {/* Progress Display */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getMetricIcon(event.goal_metric)}
                    <span className="text-sm font-medium">
                      {getMetricLabel(event.goal_metric)} Progress
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-primary">
                      {event.progress_percentage.toFixed(1)}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatNumber(event.current_progress)} / {formatNumber(event.goal_target)}
                    </div>
                  </div>
                </div>

                <Progress 
                  value={Math.min(event.progress_percentage, 100)} 
                  className="h-3"
                  data-cy="global-progress"
                />
              </div>

              {/* Community Stats */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-blue-600">
                  <Users className="w-4 h-4" />
                  <span>Community Goal</span>
                </div>
                
                {event.user_contribution > 0 && (
                  <div className="flex items-center gap-1 text-green-600">
                    <Star className="w-3 h-3" />
                    <span>You: {formatNumber(event.user_contribution)}</span>
                  </div>
                )}
                
                {event.time_remaining_hours && (
                  <div className="flex items-center gap-1 text-orange-600">
                    <Clock className="w-3 h-3" />
                    <span>{formatTimeRemaining(event.time_remaining_hours)}</span>
                  </div>
                )}
              </div>

              {/* Reward Preview */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center gap-2 text-blue-700 mb-1">
                  <Gift className="w-4 h-4" />
                  <span className="font-semibold text-sm">Community Reward</span>
                </div>
                <div className="text-xs text-blue-600 line-clamp-2">
                  {event.reward_description}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {!showAllEvents && globalEvents.length > 1 && (
          <Button
            variant="outline"
            onClick={() => setShowAllEvents?.(true)}
            className="w-full"
          >
            View All Global Events ({globalEvents.length})
          </Button>
        )}
      </div>

      {/* Event Details Modal */}
      <Dialog open={showEventModal} onOpenChange={setShowEventModal}>
        <DialogContent className="max-w-md" data-cy="global-event-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-500" />
              {selectedEvent?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedEvent?.description}
            </DialogDescription>
          </DialogHeader>

          {selectedEvent && (
            <div className="space-y-6 py-4">
              <div className="text-center space-y-4">
                <div className="p-6 bg-blue-50 rounded-full mx-auto w-fit">
                  {getMetricIcon(selectedEvent.goal_metric)}
                </div>
                
                <div>
                  <div className="text-3xl font-bold text-primary">
                    {selectedEvent.progress_percentage.toFixed(1)}%
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {formatNumber(selectedEvent.current_progress)} of {formatNumber(selectedEvent.goal_target)} {getMetricLabel(selectedEvent.goal_metric)}
                  </div>
                </div>

                <Progress 
                  value={Math.min(selectedEvent.progress_percentage, 100)} 
                  className="h-4"
                />
              </div>

              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Goal Target:</span>
                  <span className="font-bold">
                    {formatNumber(selectedEvent.goal_target)} {getMetricLabel(selectedEvent.goal_metric)}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span>Progress:</span>
                  <span className="font-bold">
                    {formatNumber(selectedEvent.current_progress)}
                  </span>
                </div>
                
                {selectedEvent.user_contribution > 0 && (
                  <div className="flex justify-between text-sm">
                    <span>Your Contribution:</span>
                    <span className="font-bold text-green-600">
                      {formatNumber(selectedEvent.user_contribution)}
                    </span>
                  </div>
                )}
                
                {selectedEvent.time_remaining_hours && (
                  <div className="flex justify-between text-sm">
                    <span>Time Remaining:</span>
                    <span className="font-bold text-orange-600">
                      {formatTimeRemaining(selectedEvent.time_remaining_hours)}
                    </span>
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-purple-700 mb-2">
                  <Crown className="w-4 h-4" />
                  <span className="font-semibold">Community Reward</span>
                </div>
                <div className="text-sm text-purple-600">
                  {selectedEvent.reward_description}
                </div>
              </div>

              {selectedEvent.is_completed && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                  <Trophy className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <div className="font-bold text-green-700">Event Completed!</div>
                  <div className="text-sm text-green-600 mt-1">
                    The community achieved this goal together!
                  </div>
                </div>
              )}

              <Button 
                onClick={() => setShowEventModal(false)}
                className="w-full"
                variant="outline"
              >
                Close
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
