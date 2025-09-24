import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { videoStatsService } from '@/services/videoStatsService';
import { supabase } from '@/integrations/supabase/client';
import { 
  Play, 
  Pause, 
  FastForward, 
  Rewind, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Shield,
  Clock,
  Trophy
} from 'lucide-react';

interface TestSession {
  id: string;
  postId: string;
  youtubeId: string;
  videoTitle: string;
  videoDurationSeconds: number;
  isCompleted: boolean;
  isVerifiedComplete: boolean;
  verificationScore: number;
  verificationReason: string;
  xpEarned: number;
  createdAt: string;
}

const VideoVerificationTest = () => {
  const [sessions, setSessions] = useState<TestSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [verifiedStats, setVerifiedStats] = useState<any>(null);

  useEffect(() => {
    loadSessions();
    loadStats();
  }, []);

  const loadSessions = async () => {
    try {
      setLoading(true);
      const recentSessions = await videoStatsService.getRecentSessions(20);
      setSessions(recentSessions);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const allStats = await videoStatsService.getVideoStats();
      const verifiedOnlyStats = await videoStatsService.getVerifiedVideoStats();
      setStats(allStats);
      setVerifiedStats(verifiedOnlyStats);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const createTestSession = async () => {
    try {
      setLoading(true);
      
      // Create a test session with legitimate viewing data
      const sessionId = await videoStatsService.startSession(
        'test-post-id',
        'dQw4w9WgXcQ', // Rick Roll video ID
        'Test Video - Never Gonna Give You Up',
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
      
      console.log('Test session completed:', result);
      
      // Reload data
      await loadSessions();
      await loadStats();
      
    } catch (error) {
      console.error('Error creating test session:', error);
    } finally {
      setLoading(false);
    }
  };

  const createManipulatedSession = async () => {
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
      
      // Reload data
      await loadSessions();
      await loadStats();
      
    } catch (error) {
      console.error('Error creating manipulated session:', error);
    } finally {
      setLoading(false);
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

  const getVerificationBadge = (session: TestSession) => {
    if (!session.isCompleted) {
      return <Badge variant="secondary">In Progress</Badge>;
    }
    
    if (session.isVerifiedComplete) {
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
          <div className="flex gap-2">
            <Button 
              onClick={createTestSession} 
              disabled={loading}
              variant="default"
            >
              <Play className="h-4 w-4 mr-2" />
              Create Legitimate Session
            </Button>
            
            <Button 
              onClick={createManipulatedSession} 
              disabled={loading}
              variant="destructive"
            >
              <FastForward className="h-4 w-4 mr-2" />
              Create Manipulated Session
            </Button>
            
            <Button 
              onClick={() => { loadSessions(); loadStats(); }} 
              disabled={loading}
              variant="outline"
            >
              Refresh Data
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              All Video Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats ? (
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
            ) : (
              <p className="text-muted-foreground">No statistics available</p>
            )}
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-500" />
              Verified Only Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            {verifiedStats ? (
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Verified Videos:</span>
                  <span className="font-medium text-green-600">{verifiedStats.verifiedVideos}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Minutes:</span>
                  <span className="font-medium">{verifiedStats.totalMinutes?.toFixed(1) || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total XP Earned:</span>
                  <span className="font-medium">{verifiedStats.totalXP}</span>
                </div>
                <div className="flex justify-between">
                  <span>Avg Verification Score:</span>
                  <span className="font-medium">{verifiedStats.averageVerificationScore?.toFixed(1) || 'N/A'}</span>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">No verified statistics available</p>
            )}
          </CardContent>
        </Card>
      </div>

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
                    <h3 className="font-medium">{session.videoTitle}</h3>
                    {getVerificationBadge(session)}
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Duration:</span>
                      <p className="font-medium">{formatTime(session.videoDurationSeconds)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">XP Earned:</span>
                      <p className="font-medium">{session.xpEarned}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Verification Score:</span>
                      <p className="font-medium">{session.verificationScore?.toFixed(1) || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Created:</span>
                      <p className="font-medium">{formatDate(session.createdAt)}</p>
                    </div>
                  </div>
                  
                  {session.verificationReason && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Reason:</span>
                      <p className="font-medium">{session.verificationReason}</p>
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

export default VideoVerificationTest; 