import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sparkles, Clock, Users, Star, Gift, Zap, Calendar, Crown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

interface ActiveEvent {
  id: string;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  event_modifier_json: any;
  exclusive_reward_id: string | null;
  banner_image_url: string | null;
  event_type: string;
  max_participants: number | null;
  current_participants: number;
  time_remaining_seconds: number;
  user_participating: boolean;
}

interface CosmicEventBannerProps {
  className?: string;
  onEventJoin?: (eventTitle: string) => void;
}

export const CosmicEventBanner: React.FC<CosmicEventBannerProps> = ({ 
  className, 
  onEventJoin 
}) => {
  const [activeEvent, setActiveEvent] = useState<ActiveEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [showEventModal, setShowEventModal] = useState(false);
  const [joiningEvent, setJoiningEvent] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchActiveEvent();
    const interval = setInterval(fetchActiveEvent, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  // Update countdown timer
  useEffect(() => {
    if (!activeEvent || activeEvent.time_remaining_seconds <= 0) return;

    const updateCountdown = () => {
      const now = Date.now();
      const endTime = new Date(activeEvent.end_time).getTime();
      const timeDiff = Math.max(0, endTime - now);

      if (timeDiff <= 0) {
        setTimeLeft('Event Ended');
        fetchActiveEvent(); // Refresh to hide expired event
        return;
      }

      const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      } else {
        setTimeLeft(`${minutes}m ${seconds}s`);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [activeEvent]);

  const fetchActiveEvent = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_active_cosmic_event');

      if (error) {
        console.error('Error fetching active event:', error);
        // Fallback - hide banner when no events available
        setActiveEvent(null);
        return;
      }

      if (data && data.length > 0) {
        setActiveEvent(data[0]);
      } else {
        setActiveEvent(null);
      }
    } catch (error) {
      console.error('Error fetching active event:', error);
    } finally {
      setLoading(false);
    }
  };

  const joinEvent = async () => {
    if (!activeEvent) return;

    setJoiningEvent(true);
    try {
      const { data, error } = await supabase.rpc('join_cosmic_event', {
        event_uuid: activeEvent.id
      });

      if (error) {
        console.error('Error joining event:', error);
        toast({
          title: "Failed to Join Event",
          description: "Unable to join the cosmic event. Please try again.",
          variant: "destructive"
        });
        return;
      }

      if (data && data.length > 0) {
        const result = data[0];
        
        if (result.success) {
          toast({
            title: "Event Joined! 🌟",
            description: `You're now participating in ${result.event_title}`,
            variant: "default"
          });
          
          setShowEventModal(false);
          fetchActiveEvent(); // Refresh to show participation status
          onEventJoin?.(result.event_title);
        } else {
          toast({
            title: "Join Failed",
            description: result.message,
            variant: "destructive"
          });
        }
      }
    } catch (error) {
      console.error('Error joining event:', error);
      toast({
        title: "Error",
        description: "Failed to join cosmic event. Please try again.",
        variant: "destructive"
      });
    } finally {
      setJoiningEvent(false);
    }
  };

  const getEventTypeIcon = (eventType: string) => {
    switch (eventType) {
      case 'MODIFIER': return <Zap className="w-4 h-4" />;
      case 'COLLECTION': return <Gift className="w-4 h-4" />;
      case 'COMPETITION': return <Crown className="w-4 h-4" />;
      default: return <Star className="w-4 h-4" />;
    }
  };

  const getEventTypeColor = (eventType: string) => {
    switch (eventType) {
      case 'MODIFIER': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'COLLECTION': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'COMPETITION': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  const formatModifierText = (modifierJson: any) => {
    if (!modifierJson) return '';
    
    const modifiers = [];
    
    if (modifierJson.xp_multiplier && modifierJson.xp_multiplier !== 1) {
      modifiers.push(`${modifierJson.xp_multiplier}x XP`);
    }
    
    if (modifierJson.fragment_multiplier && modifierJson.fragment_multiplier !== 1) {
      modifiers.push(`${modifierJson.fragment_multiplier}x Fragments`);
    }
    
    if (modifierJson.school) {
      modifiers.push(`${modifierJson.school} school focus`);
    }
    
    return modifiers.join(' • ');
  };

  if (loading) {
    return (
      <Card className={cn('animate-pulse border-2 border-purple-200', className)}>
        <CardContent className="p-4">
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
          <div className="h-3 bg-gray-200 rounded w-3/4" />
        </CardContent>
      </Card>
    );
  }

  if (!activeEvent) {
    return null; // Don't render anything if no active event
  }

  return (
    <>
      <Card 
        className={cn(
          'relative overflow-hidden border-2 border-purple-300 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-orange-500/10',
          'hover:shadow-lg transition-all duration-300 cursor-pointer',
          className
        )}
        onClick={() => setShowEventModal(true)}
        data-cy="cosmic-event-banner"
      >
        {/* Animated background effect */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(139,69,19,0.3),transparent_50%)]" />
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <Star 
              key={i}
              className="absolute w-2 h-2 text-purple-400 opacity-60 animate-pulse"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animationDelay: `${i * 0.4}s`
              }}
            />
          ))}
        </div>

        <CardContent className="relative p-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-purple-500 animate-spin" />
                <h3 className="font-bold text-lg text-purple-800">{activeEvent.title}</h3>
                <Badge className={cn('border-2', getEventTypeColor(activeEvent.event_type))}>
                  {getEventTypeIcon(activeEvent.event_type)}
                  <span className="ml-1">{activeEvent.event_type}</span>
                </Badge>
                {activeEvent.user_participating && (
                  <Badge variant="default" className="bg-green-100 text-green-800 border-green-300">
                    Participating
                  </Badge>
                )}
              </div>
              
              <p className="text-sm text-gray-700 mb-2 line-clamp-2">
                {activeEvent.description}
              </p>
              
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1 text-purple-600 font-semibold">
                  <Clock className="w-4 h-4" />
                  {timeLeft}
                </div>
                
                {activeEvent.max_participants && (
                  <div className="flex items-center gap-1 text-orange-600">
                    <Users className="w-4 h-4" />
                    {activeEvent.current_participants}/{activeEvent.max_participants}
                  </div>
                )}
                
                {formatModifierText(activeEvent.event_modifier_json) && (
                  <div className="flex items-center gap-1 text-green-600 font-medium">
                    <Zap className="w-4 h-4" />
                    {formatModifierText(activeEvent.event_modifier_json)}
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex flex-col items-center gap-2 ml-4">
              <Button
                size="sm"
                className="bg-purple-500 hover:bg-purple-600 shadow-lg"
                disabled={activeEvent.user_participating}
              >
                {activeEvent.user_participating ? 'Joined' : 'View Event'}
              </Button>
              
              {activeEvent.exclusive_reward_id && (
                <div className="flex items-center gap-1 text-xs text-orange-600">
                  <Gift className="w-3 h-3" />
                  Exclusive Reward
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Event Details Modal */}
      <Dialog open={showEventModal} onOpenChange={setShowEventModal}>
        <DialogContent className="max-w-md" data-cy="event-details-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              {activeEvent.title}
            </DialogTitle>
            <DialogDescription>
              {activeEvent.description}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="text-center space-y-4">
              <div className="p-6 bg-purple-50 rounded-full mx-auto w-fit">
                {getEventTypeIcon(activeEvent.event_type)}
              </div>
              
              <Badge className={cn('text-lg px-4 py-2', getEventTypeColor(activeEvent.event_type))}>
                {activeEvent.event_type} EVENT
              </Badge>
            </div>

            <div className="space-y-3">
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Event Duration:</span>
                  <span className="font-bold">{timeLeft} remaining</span>
                </div>
                
                {activeEvent.max_participants && (
                  <div className="flex justify-between text-sm">
                    <span>Participants:</span>
                    <span className="font-bold">
                      {activeEvent.current_participants}/{activeEvent.max_participants}
                    </span>
                  </div>
                )}
                
                {formatModifierText(activeEvent.event_modifier_json) && (
                  <div className="flex justify-between text-sm">
                    <span>Bonuses:</span>
                    <span className="font-bold text-green-600">
                      {formatModifierText(activeEvent.event_modifier_json)}
                    </span>
                  </div>
                )}
              </div>

              {activeEvent.exclusive_reward_id && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-orange-700">
                    <Gift className="w-4 h-4" />
                    <span className="font-semibold">Exclusive Reward Available</span>
                  </div>
                  <div className="text-sm text-orange-600 mt-1">
                    Complete event objectives to unlock special rewards!
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowEventModal(false)}
                className="flex-1"
              >
                Close
              </Button>
              
              {!activeEvent.user_participating && (
                <Button
                  onClick={joinEvent}
                  disabled={joiningEvent || (activeEvent.max_participants && activeEvent.current_participants >= activeEvent.max_participants)}
                  className="flex-1 bg-purple-500 hover:bg-purple-600"
                >
                  {joiningEvent ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      Joining...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Join Event
                    </div>
                  )}
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
