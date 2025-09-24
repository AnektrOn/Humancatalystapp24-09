// src/components/dashboard/GlobalEventTracker.tsx
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Globe, 
  Users, 
  Star, 
  Clock, 
  Gift, 
  Zap,
  Target,
  TrendingUp
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useDashboard } from '../../contexts/DashboardContext';
import { cn } from '@/lib/utils';

interface GlobalEvent {
  event_id: number;
  title: string;
  description: string;
  goal_metric: string;
  current_progress: number;
  goal_target: number;
  progress_percentage: number;
  reward_description: string;
  expires_at: string;
  time_remaining: string;
  user_contribution: number;
}

export const GlobalEventTracker: React.FC<{ className?: string }> = ({ className }) => {
  const { profile } = useDashboard();
  const [activeEvent, setActiveEvent] = useState<GlobalEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchActiveEvent();
    
    // Set up real-time subscription for event updates
    const channel = supabase
      .channel('global-events')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'global_events'
        },
        () => {
          fetchActiveEvent();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [profile]);

  const fetchActiveEvent = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!profile) {
        setActiveEvent(null);
        return;
      }

      const { data, error: fetchError } = await supabase
        .rpc('get_active_global_event_with_contribution', { 
          user_uuid: profile.id 
        });

      if (fetchError) {
        console.error('Error fetching global event:', fetchError);
        setError(fetchError.message);
        return;
      }

      if (data && data.length > 0) {
        setActiveEvent(data[0]);
      } else {
        setActiveEvent(null);
      }
    } catch (err) {
      console.error('Error in fetchActiveEvent:', err);
      setError('Failed to load global event');
    } finally {
      setLoading(false);
    }
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'HABITS_COMPLETED': return Target;
      case 'LESSONS_WATCHED': return Star;
      case 'XP_EARNED': return Zap;
      default: return TrendingUp;
    }
  };

  const getMetricLabel = (metric: string) => {
    switch (metric) {
      case 'HABITS_COMPLETED': return 'Habits';
      case 'LESSONS_WATCHED': return 'Lessons';
      case 'XP_EARNED': return 'XP';
      default: return metric.replace('_', ' ');
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toLocaleString();
  };

  if (loading) {
    return (
      <Card className={cn('animate-pulse', className)}>
        <CardHeader>
          <div className="h-6 bg-gray-200 rounded w-1/2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="h-4 bg-gray-200 rounded" />
          <div className="h-8 bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded w-3/4" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={cn('border-red-200', className)}>
        <CardContent className="p-6 text-center">
          <Globe className="w-12 h-12 mx-auto mb-4 text-red-300" />
          <p className="text-red-600 font-medium">Failed to load global event</p>
          <p className="text-sm text-red-500 mt-2">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!activeEvent) {
    return (
      <Card className={cn('border-dashed border-gray-300', className)}>
        <CardContent className="p-6 text-center">
          <Globe className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <h3 className="font-semibold text-gray-600 mb-2">No Cosmic Events Active</h3>
          <p className="text-sm text-gray-500">
            No cosmic events are currently active. A new one is aligning soon!
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Check back later for community challenges
          </p>
        </CardContent>
      </Card>
    );
  }

  const MetricIcon = getMetricIcon(activeEvent.goal_metric);
  const isExpiringSoon = activeEvent.time_remaining.includes('h') && !activeEvent.time_remaining.includes('d');
  const progressPercentage = Math.min(100, activeEvent.progress_percentage);

  return (
    <Card className={cn('relative overflow-hidden border-2', className)} data-cy="global-event-tracker">
      {/* Background gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 opacity-60" />
      
      <CardHeader className="relative">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Globe className="w-5 h-5 text-blue-500" />
          {activeEvent.title}
          <Badge 
            variant="outline" 
            className={cn(
              'ml-auto',
              isExpiringSoon ? 'border-orange-300 text-orange-700 bg-orange-50' : 'border-blue-300 text-blue-700 bg-blue-50'
            )}
          >
            <Clock className="w-3 h-3 mr-1" />
            {activeEvent.time_remaining}
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="relative space-y-6">
        {/* Event Description */}
        <p className="text-sm text-gray-600">
          {activeEvent.description}
        </p>

        {/* Progress Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MetricIcon className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">Global Progress</span>
            </div>
            <span className="text-lg font-bold text-blue-600">
              {Math.round(progressPercentage)}%
            </span>
          </div>

          {/* Large Progress Bar */}
          <div className="space-y-2">
            <Progress 
              value={progressPercentage} 
              className="h-4 bg-gray-200"
            />
            <div className="flex justify-between text-sm text-gray-600">
              <span>{formatNumber(activeEvent.current_progress)} {getMetricLabel(activeEvent.goal_metric)}</span>
              <span>{formatNumber(activeEvent.goal_target)} target</span>
            </div>
          </div>
        </div>

        {/* User Contribution */}
        <div className="bg-white/60 rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-500" />
              <span className="text-sm font-medium">Your Contribution</span>
            </div>
            <span className="text-lg font-bold text-purple-600">
              {activeEvent.user_contribution.toLocaleString()}
            </span>
          </div>
          <div className="text-xs text-gray-500">
            {activeEvent.user_contribution > 0 
              ? `You've contributed ${activeEvent.user_contribution} ${getMetricLabel(activeEvent.goal_metric).toLowerCase()} to this event!`
              : `Start contributing ${getMetricLabel(activeEvent.goal_metric).toLowerCase()} to help the community reach the goal!`
            }
          </div>
        </div>

        {/* Reward Section */}
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-4 border border-yellow-200">
          <div className="flex items-start gap-3">
            <Gift className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-yellow-800 text-sm mb-1">Community Reward</h4>
              <p className="text-xs text-yellow-700">
                {activeEvent.reward_description}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center pt-2">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              <span>Active Event</span>
            </div>
            <div className="flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>Community effort</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
