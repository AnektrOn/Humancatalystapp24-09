import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { videoStatsService, VideoStats, TimeBasedStats } from '@/services/videoStatsService';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  Play, 
  FastForward, 
  CheckCircle, 
  XCircle, 
  Shield,
  Trophy,
  Clock,
  AlertTriangle
} from 'lucide-react';

const VideoStatsTest = () => {
  const [stats, setStats] = useState<VideoStats | null>(null);
  const [timeStats, setTimeStats] = useState<TimeBasedStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [sessions, setSessions] = useState<any[]>([]);
  const { toast } = useToast();

  const loadStats = async () => {
    try {
      setLoading(true);
      const [videoStats, timeBasedStats, recentSessions] = await Promise.all([
        videoStatsService.getVideoStats(),
        videoStatsService.getTimeBasedStats('total'),
        videoStatsService.getRecentSessions(10)
      ]);
      setStats(videoStats);
      setTimeStats(timeBasedStats);
      setSessions(recentSessions);
      toast({
        title: "Stats Loaded",
        description: "Video statistics loaded successfully",
      });
    } catch (error) {
      console.error('Error loading stats:', error);
      toast({
        title: "Error",
        description: "Failed to load video statistics",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const testLegitimateSession = async () => {
    try {
      setLoading(true);
      
      // Create a test session with legitimate viewing data
      const sessionId = await videoStatsService.startSession(
        'test-post-id',
        'dQw4w9WgXcQ', // Rick Roll video ID
        'Test Video - Legitimate Viewing',
        212 // 3:32 duration
      );

      // Simulate legitimate viewing events
      await videoStatsService.recordPlayerEvent(sessionId, {
        timestamp: Date.now(),
        event_type: 'statechange',
        value: 'playing',
        current_time: 0
      });

      // Record time checkpoints every 30 seconds
      for (let i = 30; i <= 180; i += 30) {
        await videoStatsService.recordTimeCheckpoint(sessionId, i);
        await new Promise(resolve => setTimeout(resolve, 100)); // Small delay
      }

      // Complete the session
      const result = await videoStatsService.completeSession(sessionId, 50);
      
      console.log('Legitimate session completed:', result);
      
      toast({
        title: "Legitimate Session Created",
        description: `Session completed with verification: ${result.isVerified ? 'PASSED' : 'FAILED'}`,
        variant: result.isVerified ? "default" : "destructive"
      });
      
      // Reload stats
      await loadStats();
    } catch (error) {
      console.error('Error creating legitimate session:', error);
      toast({
        title: "Error",
        description: "Failed to create legitimate session",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const testManipulatedSession = async () => {
    try {
      setLoading(true);
      
      // Create a test session with speed manipulation
      const sessionId = await videoStatsService.startSession(
        'test-post-id-2',
        'dQw4w9WgXcQ',
        'Test Video - Speed Manipulated',
        212
      );

      // Record speed changes (manipulation)
      await videoStatsService.recordPlaybackRateChange(sessionId, 2.0); // 2x speed
      await videoStatsService.recordPlaybackRateChange(sessionId, 3.0); // 3x speed

      // Record large seek events (skipping)
      await videoStatsService.recordSeekEvent(sessionId, 0, 100);
      await videoStatsService.recordSeekEvent(sessionId, 100, 200);

      // Complete the session
      const result = await videoStatsService.completeSession(sessionId, 50);
      
      console.log('Manipulated session completed:', result);
      
      toast({
        title: "Manipulated Session Created",
        description: `Session completed with verification: ${result.isVerified ? 'PASSED' : 'FAILED'}`,
        variant: result.isVerified ? "default" : "destructive"
      });
      
      // Reload stats
      await loadStats();
    } catch (error) {
      console.error('Error creating manipulated session:', error);
      toast({
        title: "Error",
        description: "Failed to create manipulated session",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const testSession = async () => {
    try {
      // Create a test session (legacy method)
      const sessionId = await videoStatsService.startSession(
        'test-post-id-legacy',
        'dQw4w9WgXcQ',
        'Test Video - Legacy Method',
        212
      );
      
      // Complete the session
      const result = await videoStatsService.completeSession(sessionId, 100);
      
      toast({
        title: "Legacy Test Session Created",
        description: `Session completed with verification: ${result.isVerified ? 'PASSED' : 'FAILED'}`,
        variant: result.isVerified ? "default" : "destructive"
      });
      
      // Reload stats
      await loadStats();
    } catch (error) {
      console.error('Error creating test session:', error);
      toast({
        title: "Error",
        description: "Failed to create test session",
        variant: "destructive"
      });
    }
  };

  const checkTableExists = async () => {
    try {
      const { data, error } = await supabase
        .from('video_watching_sessions')
        .select('count')
        .limit(1);
      
      if (error) {
        console.error('Table check error:', error);
        toast({
          title: "Table Error",
          description: `Database table error: ${error.message}`,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Table Check",
          description: "Video watching sessions table exists and is accessible",
        });
      }
    } catch (error) {
      console.error('Error checking table:', error);
      toast({
        title: "Error",
        description: "Failed to check database table",
        variant: "destructive"
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getVerificationBadge = (session: any) => {
    if (!session.is_completed) {
      return <Badge variant="secondary">In Progress</Badge>;
    }
    
    if (session.is_verified_complete) {
      return (
        <Badge variant="default" className="bg-green-600">
          <CheckCircle className="h-3 w-3 mr-1" />
          Verified
        </Badge>
      );
    } else {
      return (
        <Badge variant="destructive" className="bg-orange-600">
          <XCircle className="h-3 w-3 mr-1" />
          Unverified
        </Badge>
      );
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="space-y-6">
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-500" />
            Video Verification System Test
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Button onClick={loadStats} disabled={loading}>
              {loading ? 'Loading...' : 'Load Stats'}
            </Button>
            <Button onClick={testLegitimateSession} disabled={loading} variant="default">
              <Play className="h-4 w-4 mr-2" />
              Create Legitimate Session
            </Button>
            <Button onClick={testManipulatedSession} disabled={loading} variant="destructive">
              <FastForward className="h-4 w-4 mr-2" />
              Create Manipulated Session
            </Button>
            <Button onClick={testSession} disabled={loading} variant="outline">
              Create Legacy Session
            </Button>
            <Button onClick={checkTableExists} disabled={loading} variant="outline">
              Check Table
            </Button>
          </div>

          {loading && (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
              <p className="text-sm text-muted-foreground mt-2">Processing...</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statistics Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                All Video Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Total Videos:</span>
                  <span className="font-medium">{stats.totalVideos}</span>
                </div>
                <div className="flex justify-between">
                  <span>Completed Videos:</span>
                  <span className="font-medium">{stats.completedVideos}</span>
                </div>
                <div className="flex justify-between">
                  <span>Verified Videos:</span>
                  <span className="font-medium text-green-600">{stats.verifiedVideos}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total XP Earned:</span>
                  <span className="font-medium">{stats.totalXP}</span>
                </div>
                <div className="flex justify-between">
                  <span>Avg Verification Score:</span>
                  <span className="font-medium">{stats.averageVerificationScore?.toFixed(1) || 'N/A'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-purple-500" />
                Time-Based Stats
              </CardTitle>
            </CardHeader>
            <CardContent>
              {timeStats.map((stat, index) => (
                <div key={index} className="space-y-2">
                  <h3 className="font-semibold">{stat.period}</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>Minutes: {stat.minutes.toFixed(1)}</div>
                    <div>Videos: {stat.videos}</div>
                    <div>Completed: {stat.completed}</div>
                    <div>Verified: {stat.verified}</div>
                    <div>XP: {stat.xp}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Sessions */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-purple-500" />
            Recent Video Sessions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {sessions.length > 0 ? (
            <div className="space-y-4">
              {sessions.map((session) => (
                <div key={session.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">{session.video_title}</h3>
                    {getVerificationBadge(session)}
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Duration:</span>
                      <p className="font-medium">{formatTime(session.video_duration_seconds || 0)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">XP Earned:</span>
                      <p className="font-medium">{session.xp_earned}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Verification Score:</span>
                      <p className="font-medium">{session.verification_score?.toFixed(1) || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Created:</span>
                      <p className="font-medium">{formatDate(session.created_at)}</p>
                    </div>
                  </div>
                  
                  {session.verification_reason && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Reason:</span>
                      <p className="font-medium">{session.verification_reason}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No video sessions found</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default VideoStatsTest; 