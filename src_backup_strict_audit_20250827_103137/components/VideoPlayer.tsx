import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import { useToast } from '@/hooks/use-toast';
import { useUserProgress } from '@/hooks/useUserProgress';

import { supabase } from '@/integrations/supabase/client';
import { Post } from '@/types/elearning';
import { videoStatsService, PlayerEvent } from '@/services/videoStatsService';
import { 
  Youtube, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX,
  Trophy,
  CheckCircle
} from 'lucide-react';

// Declare YouTube Player API types
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

interface VideoPlayerProps {
  post: Post;
  onComplete?: () => void;
}

const VideoPlayer = ({ post, onComplete }: VideoPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [progress, setProgress] = useState(0);
  const [player, setPlayer] = useState<any>(null);
  const [isYouTubeAPIReady, setIsYouTubeAPIReady] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [trackingActive, setTrackingActive] = useState(false);
  const [trackingInterval, setTrackingInterval] = useState<NodeJS.Timeout | null>(null);
  const [capturedDuration, setCapturedDuration] = useState<number>(0);

  const [lastRecordedTime, setLastRecordedTime] = useState<number>(0);
  const [timeCheckpointInterval, setTimeCheckpointInterval] = useState<NodeJS.Timeout | null>(null);
  
  const playerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { addXP } = useUserProgress();


  // Check if user has already completed this video
  useEffect(() => {
    checkCompletionStatus();
  }, [post.id]);

  // Load YouTube API
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

      window.onYouTubeIframeAPIReady = () => {
        setIsYouTubeAPIReady(true);
      };
    } else {
      setIsYouTubeAPIReady(true);
    }
  }, []);

  // Initialize YouTube player when API is ready
  useEffect(() => {
    console.log('Player initialization check:', {
      isYouTubeAPIReady,
      hasPlayerRef: !!playerRef.current,
      hasYoutubeId: !!post.youtube_id,
      youtubeId: post.youtube_id
    });
    
    if (isYouTubeAPIReady && playerRef.current && post.youtube_id) {
      console.log('Creating YouTube player...');
      const newPlayer = new window.YT.Player(playerRef.current, {
        height: '100%',
        width: '100%',
        videoId: post.youtube_id,
        playerVars: {
          'autoplay': 0,
          'controls': 1,
          'rel': 0,
          'showinfo': 0,
          'modestbranding': 1,
          'fs': 1,
        },
        events: {
          'onReady': onPlayerReady,
          'onStateChange': onPlayerStateChange,
          'onError': onPlayerError
        }
      });
      setPlayer(newPlayer);
    }
  }, [isYouTubeAPIReady, post.youtube_id]);

  // Cleanup tracking intervals on unmount
  useEffect(() => {
    return () => {
      if (trackingInterval) {
        clearInterval(trackingInterval);
      }
      if (timeCheckpointInterval) {
        clearInterval(timeCheckpointInterval);
      }
    };
  }, [trackingInterval, timeCheckpointInterval]);

  const onPlayerReady = async (event: any) => {
    console.log('onPlayerReady called!');
    const player = event.target;
    
    let initialDuration = 0;
    
    try {
      initialDuration = player.getDuration();
      setDuration(initialDuration);
      setCapturedDuration(initialDuration);
      console.log('YouTube player ready, initial duration:', initialDuration, 'seconds');
    } catch (error) {
      console.log('Error getting initial duration, player may not be ready:', error);
      setDuration(0);
      setCapturedDuration(0);
    }
    
    // Start video session tracking with verification
    try {
      console.log('Starting video session for:', {
        postId: post.id,
        youtubeId: post.youtube_id,
        title: post.title,
        duration: initialDuration
      });
      
      if (!post.id || !post.youtube_id || !post.title) {
        throw new Error('Missing required post data');
      }
      
      const sessionId = await videoStatsService.startSession(
        post.id,
        post.youtube_id,
        post.title,
        initialDuration || 0
      );
      console.log('Video session started with ID:', sessionId);
      setSessionId(sessionId);
      setSessionStartTime(Date.now());
      
      // Start time checkpoint tracking
      startTimeCheckpointTracking(sessionId);
      
    } catch (error) {
      console.error('Error starting video session:', error);
      toast({
        title: "Video Tracking Error",
        description: `Could not start video tracking: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive"
      });
    }
  };

  const onPlayerStateChange = (event: any) => {
    const playerState = event.data;
    console.log('Player state changed:', playerState);
    
    if (!sessionId) return;
    
    // Record player state event
    const playerEvent: PlayerEvent = {
      timestamp: Date.now(),
      event_type: 'statechange',
      value: playerState,
      current_time: player ? player.getCurrentTime() : 0
    };
    
    videoStatsService.recordPlayerEvent(sessionId, playerEvent).catch(error => {
      console.error('Error recording player event:', error);
    });
    
    switch (playerState) {
      case window.YT.PlayerState.PLAYING:
        setIsPlaying(true);
        if (player) {
          try {
            const playDuration = player.getDuration();
            if (playDuration > 0) {
              setCapturedDuration(playDuration);
              console.log('Captured duration when video started playing:', playDuration, 'seconds');
            }
          } catch (error) {
            console.log('Could not capture duration when video started playing:', error);
          }
        }
        if (!trackingActive) {
          startProgressTracking();
        }
        break;
      case window.YT.PlayerState.PAUSED:
        setIsPlaying(false);
        break;
      case window.YT.PlayerState.ENDED:
        console.log('YouTube player state: ENDED - video finished');
        setIsPlaying(false);
        
        // Record final checkpoint before completion
        if (sessionId && player) {
          try {
            const finalTime = player.getCurrentTime();
            videoStatsService.recordTimeCheckpoint(sessionId, finalTime).catch(error => {
              console.error('Error recording final time checkpoint:', error);
            });
          } catch (error) {
            console.log('Error recording final time checkpoint:', error);
          }
        }
        
        handleVideoComplete();
        break;
      case window.YT.PlayerState.BUFFERING:
        break;
      case window.YT.PlayerState.CUED:
        break;
      default:
        break;
    }
  };

  const onPlayerError = (event: any) => {
    console.error('YouTube player error:', event.data);
    toast({
      title: "Video Error",
      description: "There was an error loading the video",
      variant: "destructive"
    });
  };

  const startTimeCheckpointTracking = (sessionId: string) => {
    // Record initial checkpoint immediately
    if (player) {
      try {
        const currentTime = player.getCurrentTime();
        videoStatsService.recordTimeCheckpoint(sessionId, currentTime).catch(error => {
          console.error('Error recording initial time checkpoint:', error);
        });
      } catch (error) {
        console.log('Error recording initial time checkpoint:', error);
      }
    }

    // Record time checkpoints every 5 seconds (more frequent for better tracking)
    const interval = setInterval(() => {
      if (player && isPlaying && !isCompleted) {
        try {
          const currentTime = player.getCurrentTime();
          videoStatsService.recordTimeCheckpoint(sessionId, currentTime).catch(error => {
            console.error('Error recording time checkpoint:', error);
          });
        } catch (error) {
          console.log('Error in time checkpoint tracking:', error);
        }
      }
    }, 5000); // Every 5 seconds (reduced from 10 seconds)

    setTimeCheckpointInterval(interval);
  };

  const startProgressTracking = () => {
    if (!sessionId) {
      console.log('No session ID available for progress tracking');
      return;
    }

    console.log('Starting progress tracking...');
    setTrackingActive(true);

    const interval = setInterval(() => {
      if (player && !isCompleted) {
        try {
          const currentTime = player.getCurrentTime();
          const duration = player.getDuration();
          const newProgress = (currentTime / duration) * 100;
          
          setCurrentTime(currentTime);
          setDuration(duration);
          setCapturedDuration(duration);
          setProgress(newProgress);
          
          // Record seek events if there's a large jump
          if (Math.abs(currentTime - lastRecordedTime) > 5) {
            videoStatsService.recordSeekEvent(sessionId, lastRecordedTime, currentTime).catch(error => {
              console.error('Error recording seek event:', error);
            });
          }
          setLastRecordedTime(currentTime);
          
          console.log('Progress tracking:', {
            currentTime: currentTime.toFixed(1),
            duration: duration.toFixed(1),
            progress: newProgress.toFixed(1)
          });
        } catch (error) {
          console.log('Error in progress tracking, player may be null:', error);
          clearInterval(interval);
          setTrackingActive(false);
        }
      }
    }, 1000);

    setTrackingInterval(interval);
  };

  const checkCompletionStatus = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const completedVideos = JSON.parse(localStorage.getItem('completedVideos') || '[]');
      if (completedVideos.includes(post.id)) {
        setIsCompleted(true);
        setProgress(100);
      }
    } catch (error) {
      console.error('Error checking completion status:', error);
    }
  };

  const handleVideoComplete = async () => {
    console.log('handleVideoComplete called, isCompleted:', isCompleted);
    if (isCompleted) {
      console.log('Video already completed, skipping...');
      return;
    }
    
    console.log('Video completed! Completing session:', sessionId);
    
    let currentSessionId = sessionId;
    if (!currentSessionId) {
      console.log('No session ID available, attempting to create session now...');
      try {
        currentSessionId = await videoStatsService.startSession(
          post.id,
          post.youtube_id!,
          post.title,
          capturedDuration || 0
        );
        console.log('Session created on completion:', currentSessionId);
      } catch (error) {
        console.error('Failed to create session on completion:', error);
        return;
      }
    }

    try {
      setIsCompleted(true);
      setTrackingActive(false);
      
      if (trackingInterval) {
        clearInterval(trackingInterval);
        setTrackingInterval(null);
      }
      if (timeCheckpointInterval) {
        clearInterval(timeCheckpointInterval);
        setTimeCheckpointInterval(null);
      }

      const finalDuration = capturedDuration > 0 ? capturedDuration : 60;
      const finalDurationMinutes = finalDuration / 60;
      const finalCompletionPercentage = 100;
      
      console.log('Completing video with verification:', {
        durationSeconds: finalDuration,
        durationMinutes: finalDurationMinutes.toFixed(2),
        completionPercentage: finalCompletionPercentage
      });

      // Complete the session with verification
      const completionResult = await videoStatsService.completeSession(currentSessionId, post.xp_reward || 0);
      

      
      console.log('Session completed with verification:', {
        isVerified: completionResult.isVerified,
        xpAwarded: completionResult.xpAwarded
      });

      // Always show success toast and award XP
      toast({
        title: "🎉 Video Completed!",
        description: `You earned ${completionResult.xpAwarded} XP!`,
        duration: 5000,
      });
      
      // Add XP to user progress
      if (completionResult.xpAwarded > 0) {
        addXP(completionResult.xpAwarded);
      }
      
      // Show completion modal
      setShowCompletionModal(true);
      
      // Call onComplete callback if provided
      if (onComplete) {
        onComplete();
      }

    } catch (error) {
      console.error('Error completing video session:', error);
      toast({
        title: "Error",
        description: "Failed to complete video session",
        variant: "destructive"
      });
    }
  };

  const togglePlay = () => {
    if (player) {
      if (isPlaying) {
        player.pauseVideo();
      } else {
        player.playVideo();
      }
    }
  };

  const toggleMute = () => {
    if (player) {
      if (isMuted) {
        player.unMute();
        setIsMuted(false);
      } else {
        player.mute();
        setIsMuted(true);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Youtube className="h-5 w-5 text-red-500" />
            {post.title}
            {isCompleted && (
              <Badge variant="default" className="bg-green-600">
                <CheckCircle className="h-3 w-3 mr-1" />
                Completed
              </Badge>
            )}

          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* YouTube Player */}
          <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black">
            <div ref={playerRef} className="w-full h-full" />
          </div>

          {/* Video Controls */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={togglePlay}
                disabled={isCompleted || !player}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isPlaying ? 'Pause' : 'Play'}
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={toggleMute}
                disabled={!player}
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>

              <div className="flex-1">
                {/* Progress tracking handled by YouTube API */}
              </div>

              <span className="text-sm text-muted-foreground">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* XP Reward Info */}
          <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-green-600" />
              <span className="font-medium">XP Reward</span>
            </div>
            <Badge variant="outline" className="text-green-600">
              <Play className="h-3 w-3 mr-1" />
              {post.xp_reward} XP
            </Badge>
          </div>



          {/* Debug Info */}
          <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
            <div className="text-sm text-muted-foreground mb-2">Debug Info:</div>
            <div className="text-xs space-y-1">
              <div>Session ID: {sessionId || 'None'}</div>
              <div>Progress: {progress.toFixed(1)}%</div>
              <div>Current Time: {formatTime(currentTime)}</div>
              <div>Duration: {formatTime(duration)}</div>
              <div>Is Playing: {isPlaying ? 'Yes' : 'No'}</div>
              <div>Is Completed: {isCompleted ? 'Yes' : 'No'}</div>
              <div>Tracking Active: {trackingActive ? 'Yes' : 'No'}</div>
            </div>
            
            <Button 
              size="sm" 
              variant="outline" 
              className="mt-2"
              onClick={() => {
                console.log('Manual trigger: completing video');
                handleVideoComplete();
              }}
              disabled={isCompleted}
            >
              {isCompleted ? 'Already Completed' : 'Complete Video'}
            </Button>
          </div>

          {/* Stellar Nexus Info */}
          <div className="grid grid-cols-2 gap-4 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
            <div>
              <p className="text-sm text-muted-foreground">Level</p>
              <p className="font-medium">{post.level}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Constellation</p>
              <p className="font-medium">{post.constellation}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Family</p>
              <p className="font-medium">{post.constellation_family}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Difficulty</p>
              <p className="font-medium">{post.difficulty}/10</p>
            </div>
          </div>

          {/* Content */}
          {post.content && (
            <div className="prose prose-sm max-w-none">
              <p>{post.content}</p>
            </div>
          )}

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {post.tags.map((tag, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Completion Modal */}
      {showCompletionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="glass-card max-w-md mx-4">
            <CardContent className="p-6 text-center">
              <div className="mb-4">
                <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2">🎉 Congratulations!</h2>
                <p className="text-muted-foreground mb-4">
                  You've successfully completed this video!
                </p>
              </div>
              
              <div className="p-4 rounded-lg mb-4 bg-green-50 dark:bg-green-950/20">
                <p className="text-sm text-muted-foreground">XP Earned</p>
                <p className="text-3xl font-bold text-green-600">
                  +{post.xp_reward}
                </p>
                <p className="text-sm text-green-600 mt-1">
                  <CheckCircle className="h-3 w-3 inline mr-1" />
                  Video Completed Successfully
                </p>
              </div>

              <div className="space-y-2 text-sm text-muted-foreground mb-6">
                <p>Video: {post.title}</p>
                <p>Constellation: {post.constellation}</p>
                <p>Level: {post.level}</p>
              </div>

              <Button 
                onClick={() => setShowCompletionModal(false)}
                className="w-full"
              >
                Continue Learning
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer; 