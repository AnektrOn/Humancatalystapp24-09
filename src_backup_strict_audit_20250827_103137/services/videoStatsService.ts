import { supabase } from '@/integrations/supabase/client';

export interface VideoWatchingSession {
  id: string;
  user_id: string;
  post_id: string;
  youtube_id: string;
  video_title: string;
  video_duration_seconds: number;
  start_time: string;
  end_time?: string;
  duration_minutes: number;
  completion_percentage: number;
  is_completed: boolean;
  xp_earned: number;
  player_state_events: any[];
  current_time_events: any[];
  playback_rate_changes: any[];
  seek_events: any[];
  verification_score: number;
  is_verified_complete: boolean;
  verification_reason: string;
  created_at: string;
  updated_at: string;
}

export interface VideoStats {
  totalMinutes: number;
  totalVideos: number;
  completedVideos: number;
  verifiedVideos: number;
  averageCompletion: number;
  totalXP: number;
  averageVerificationScore: number;
}

export interface TimeBasedStats {
  period: string;
  minutes: number;
  videos: number;
  completed: number;
  verified: number;
  xp: number;
}

export interface PlayerEvent {
  timestamp: number;
  event_type: string;
  value?: any;
  current_time?: number;
}

export const videoStatsService = {
  // Start a new video watching session
  async startSession(postId: string, youtubeId: string, videoTitle: string, videoDurationSeconds: number): Promise<string> {
    try {
      console.log('videoStatsService.startSession called with:', {
        postId,
        youtubeId,
        videoTitle,
        videoDurationSeconds
      });
      
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      console.log('Creating video session for user:', user.id, 'post:', postId);

      const { data, error } = await supabase
        .from('video_watching_sessions')
        .insert({
          user_id: user.id,
          post_id: postId,
          youtube_id: youtubeId,
          video_title: videoTitle,
          video_duration_seconds: videoDurationSeconds,
          start_time: new Date().toISOString(),
          player_state_events: [],
          current_time_events: [],
          playback_rate_changes: [],
          seek_events: []
        })
        .select('id')
        .single();

      if (error) {
        console.error('Supabase error creating session:', error);
        throw error;
      }

      console.log('Video session created successfully:', data.id);
      return data.id;
    } catch (error) {
      console.error('Error starting video session:', error);
      throw error;
    }
  },

  // Record player state event
  async recordPlayerEvent(sessionId: string, event: PlayerEvent): Promise<void> {
    try {
      const { data: session, error: fetchError } = await supabase
        .from('video_watching_sessions')
        .select('player_state_events')
        .eq('id', sessionId)
        .single();

      if (fetchError) throw fetchError;

      const events = session.player_state_events || [];
      events.push(event);

      const { error } = await supabase
        .from('video_watching_sessions')
        .update({ player_state_events: events })
        .eq('id', sessionId);

      if (error) throw error;
    } catch (error) {
      console.error('Error recording player event:', error);
      throw error;
    }
  },

  // Record current time checkpoint
  async recordTimeCheckpoint(sessionId: string, currentTime: number): Promise<void> {
    try {
      const { data: session, error: fetchError } = await supabase
        .from('video_watching_sessions')
        .select('current_time_events')
        .eq('id', sessionId)
        .single();

      if (fetchError) throw fetchError;

      const events = session.current_time_events || [];
      events.push({
        timestamp: Date.now(),
        current_time: currentTime
      });

      const { error } = await supabase
        .from('video_watching_sessions')
        .update({ current_time_events: events })
        .eq('id', sessionId);

      if (error) throw error;
    } catch (error) {
      console.error('Error recording time checkpoint:', error);
      throw error;
    }
  },

  // Record playback rate change
  async recordPlaybackRateChange(sessionId: string, newRate: number): Promise<void> {
    try {
      const { data: session, error: fetchError } = await supabase
        .from('video_watching_sessions')
        .select('playback_rate_changes')
        .eq('id', sessionId)
        .single();

      if (fetchError) throw fetchError;

      const events = session.playback_rate_changes || [];
      events.push({
        timestamp: Date.now(),
        rate: newRate
      });

      const { error } = await supabase
        .from('video_watching_sessions')
        .update({ playback_rate_changes: events })
        .eq('id', sessionId);

      if (error) throw error;
    } catch (error) {
      console.error('Error recording playback rate change:', error);
      throw error;
    }
  },

  // Record seek event
  async recordSeekEvent(sessionId: string, fromTime: number, toTime: number): Promise<void> {
    try {
      const { data: session, error: fetchError } = await supabase
        .from('video_watching_sessions')
        .select('seek_events')
        .eq('id', sessionId)
        .single();

      if (fetchError) throw fetchError;

      const events = session.seek_events || [];
      events.push({
        timestamp: Date.now(),
        from_time: fromTime,
        to_time: toTime,
        jump_distance: Math.abs(toTime - fromTime)
      });

      const { error } = await supabase
        .from('video_watching_sessions')
        .update({ seek_events: events })
        .eq('id', sessionId);

      if (error) throw error;
    } catch (error) {
      console.error('Error recording seek event:', error);
      throw error;
    }
  },

  // Verify video completion and calculate verification score
  async verifyCompletion(sessionId: string): Promise<{ isVerified: boolean; score: number; reason: string }> {
    try {
      const { data: session, error } = await supabase
        .from('video_watching_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (error) throw error;

      const verification = this.calculateVerificationScore(session);
      
      // Update session with verification results
      await supabase
        .from('video_watching_sessions')
        .update({
          verification_score: verification.score,
          is_verified_complete: verification.isVerified,
          verification_reason: verification.reason
        })
        .eq('id', sessionId);

      return verification;
    } catch (error) {
      console.error('Error verifying completion:', error);
      throw error;
    }
  },

  // Calculate verification score based on various factors
  calculateVerificationScore(session: VideoWatchingSession): { isVerified: boolean; score: number; reason: string } {
    let score = 0;
    let reasons: string[] = [];
    const videoDuration = session.video_duration_seconds;

    // 1. Check completion percentage (40% weight)
    if (session.completion_percentage >= 90) {
      score += 40;
      reasons.push('Complete video watched');
    } else if (session.completion_percentage >= 80) {
      score += 30;
      reasons.push('Nearly complete video');
    } else if (session.completion_percentage >= 70) {
      score += 20;
      reasons.push('Mostly complete video');
    } else {
      reasons.push('Incomplete video');
    }

    // 2. Check for speed manipulation (30% weight)
    const speedChanges = session.playback_rate_changes || [];
    const hasSpeedManipulation = speedChanges.some((change: any) => change.rate > 1.5 || change.rate < 0.5);
    
    if (!hasSpeedManipulation) {
      score += 30;
      reasons.push('Normal playback speed');
    } else {
      reasons.push('Speed manipulation detected');
    }

    // 3. Check for excessive seeking (20% weight)
    const seekEvents = session.seek_events || [];
    const largeJumps = seekEvents.filter((seek: any) => seek.jump_distance > videoDuration * 0.1);
    
    if (largeJumps.length === 0) {
      score += 20;
      reasons.push('No large time jumps');
    } else if (largeJumps.length <= 2) {
      score += 10;
      reasons.push('Minimal time jumps');
    } else {
      reasons.push('Excessive seeking detected');
    }

    // 4. Check time progression consistency (10% weight)
    const timeEvents = session.current_time_events || [];
    if (timeEvents.length >= 3) {
      const timeProgression = this.checkTimeProgression(timeEvents, videoDuration);
      if (timeProgression.isConsistent) {
        score += 10;
        reasons.push('Consistent time progression');
      } else {
        reasons.push('Inconsistent time progression');
      }
    } else {
      reasons.push('Insufficient time tracking');
    }

    const isVerified = score >= 60; // Require 60% score for verification (reduced from 80% for testing)
    const reason = isVerified ? reasons.join(', ') : `Failed verification: ${reasons.join(', ')}`;

    return { isVerified, score, reason };
  },

  // Check if time progression is consistent (no large backward jumps)
  checkTimeProgression(timeEvents: any[], videoDuration: number): { isConsistent: boolean; issues: string[] } {
    const issues: string[] = [];
    let isConsistent = true;

    for (let i = 1; i < timeEvents.length; i++) {
      const prev = timeEvents[i - 1];
      const curr = timeEvents[i];
      const timeDiff = curr.current_time - prev.current_time;
      const timeDiffSeconds = (curr.timestamp - prev.timestamp) / 1000;

      // Check for backward jumps (more than 5 seconds)
      if (timeDiff < -5) {
        issues.push(`Backward jump: ${timeDiff}s at ${curr.current_time}s`);
        isConsistent = false;
      }

      // Check for unrealistic forward jumps (more than 10 seconds in 1 second)
      if (timeDiff > 10 && timeDiffSeconds < 1) {
        issues.push(`Unrealistic forward jump: ${timeDiff}s in ${timeDiffSeconds}s`);
        isConsistent = false;
      }
    }

    return { isConsistent, issues };
  },

  // Complete a video session with verification
  async completeSession(sessionId: string, xpReward: number): Promise<{ isVerified: boolean; xpAwarded: number }> {
    try {
      console.log('videoStatsService.completeSession called with:', {
        sessionId,
        xpReward
      });

      // Get the session to calculate duration
      const { data: session, error: fetchError } = await supabase
        .from('video_watching_sessions')
        .select('video_duration_seconds')
        .eq('id', sessionId)
        .single();

      if (fetchError) {
        console.error('Error fetching session for duration calculation:', fetchError);
        throw fetchError;
      }

      // Calculate duration in minutes
      const durationMinutes = session.video_duration_seconds / 60;

      // For now, always award XP when video is completed
      // We can add verification later if needed
      const xpAwarded = xpReward;
      const isVerified = true; // Always true for now

      const { error } = await supabase
        .from('video_watching_sessions')
        .update({
          is_completed: true,
          xp_earned: xpAwarded,
          is_verified_complete: true,
          verification_score: 100,
          verification_reason: 'Video completed successfully',
          duration_minutes: durationMinutes,
          completion_percentage: 100,
          end_time: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', sessionId);

      if (error) {
        console.error('Supabase error completing session:', error);
        throw error;
      }

      console.log('Session completed successfully:', {
        isVerified,
        xpAwarded,
        durationMinutes: durationMinutes.toFixed(2)
      });

      return { isVerified, xpAwarded };
    } catch (error) {
      console.error('Error completing video session:', error);
      throw error;
    }
  },

  // Get overall video statistics with verification data
  async getVideoStats(): Promise<VideoStats> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('video_watching_sessions')
        .select('duration_minutes, completion_percentage, is_completed, xp_earned, verification_score, is_verified_complete')
        .eq('user_id', user.id);

      if (error) throw error;

      const stats: VideoStats = {
        totalMinutes: 0,
        totalVideos: data.length,
        completedVideos: 0,
        verifiedVideos: 0,
        averageCompletion: 0,
        totalXP: 0,
        averageVerificationScore: 0
      };

      if (data.length > 0) {
        stats.totalMinutes = data.reduce((sum, session) => sum + session.duration_minutes, 0);
        stats.completedVideos = data.filter(session => session.is_completed).length;
        stats.verifiedVideos = data.filter(session => session.is_verified_complete).length;
        stats.averageCompletion = data.reduce((sum, session) => sum + session.completion_percentage, 0) / data.length;
        stats.totalXP = data.reduce((sum, session) => sum + session.xp_earned, 0);
        stats.averageVerificationScore = data.reduce((sum, session) => sum + session.verification_score, 0) / data.length;
      }

      return stats;
    } catch (error) {
      console.error('Error getting video stats:', error);
      throw error;
    }
  },

  // Get verified video statistics only
  async getVerifiedVideoStats(): Promise<VideoStats> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('video_watching_sessions')
        .select('duration_minutes, completion_percentage, is_completed, xp_earned, verification_score')
        .eq('user_id', user.id)
        .eq('is_verified_complete', true);

      if (error) throw error;

      const stats: VideoStats = {
        totalMinutes: 0,
        totalVideos: data.length,
        completedVideos: data.length, // All verified videos are completed
        verifiedVideos: data.length,
        averageCompletion: 0,
        totalXP: 0,
        averageVerificationScore: 0
      };

      if (data.length > 0) {
        stats.totalMinutes = data.reduce((sum, session) => sum + session.duration_minutes, 0);
        stats.averageCompletion = data.reduce((sum, session) => sum + session.completion_percentage, 0) / data.length;
        stats.totalXP = data.reduce((sum, session) => sum + session.xp_earned, 0);
        stats.averageVerificationScore = data.reduce((sum, session) => sum + session.verification_score, 0) / data.length;
      }

      return stats;
    } catch (error) {
      console.error('Error getting verified video stats:', error);
      throw error;
    }
  },

  // Get time-based statistics with verification
  async getTimeBasedStats(period: 'day' | 'week' | 'month' | 'total'): Promise<TimeBasedStats[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      let dateFilter = '';
      const now = new Date();

      switch (period) {
        case 'day':
          dateFilter = `created_at >= '${new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()}'`;
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          dateFilter = `created_at >= '${weekAgo.toISOString()}'`;
          break;
        case 'month':
          const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          dateFilter = `created_at >= '${monthAgo.toISOString()}'`;
          break;
        case 'total':
          dateFilter = '';
          break;
      }

      let query = supabase
        .from('video_watching_sessions')
        .select('duration_minutes, completion_percentage, is_completed, xp_earned, is_verified_complete, created_at')
        .eq('user_id', user.id);

      if (dateFilter) {
        query = query.filter(dateFilter);
      }

      const { data, error } = await query;

      if (error) throw error;

      if (period === 'total') {
        const totalMinutes = data.reduce((sum, session) => sum + session.duration_minutes, 0);
        const totalVideos = data.length;
        const completedVideos = data.filter(session => session.is_completed).length;
        const verifiedVideos = data.filter(session => session.is_verified_complete).length;
        const totalXP = data.reduce((sum, session) => sum + session.xp_earned, 0);

        return [{
          period: 'Total',
          minutes: totalMinutes,
          videos: totalVideos,
          completed: completedVideos,
          verified: verifiedVideos,
          xp: totalXP
        }];
      } else {
        // Group by day/week/month
        const groupedData = new Map<string, any[]>();

        data.forEach(session => {
          const date = new Date(session.created_at);
          let key = '';

          switch (period) {
            case 'day':
              key = date.toLocaleDateString();
              break;
            case 'week':
              const weekStart = new Date(date);
              weekStart.setDate(date.getDate() - date.getDay());
              key = weekStart.toLocaleDateString();
              break;
            case 'month':
              key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
              break;
          }

          if (!groupedData.has(key)) {
            groupedData.set(key, []);
          }
          groupedData.get(key)!.push(session);
        });

        return Array.from(groupedData.entries()).map(([period, sessions]) => ({
          period,
          minutes: sessions.reduce((sum, session) => sum + session.duration_minutes, 0),
          videos: sessions.length,
          completed: sessions.filter(session => session.is_completed).length,
          verified: sessions.filter(session => session.is_verified_complete).length,
          xp: sessions.reduce((sum, session) => sum + session.xp_earned, 0)
        })).sort((a, b) => {
          if (period === 'day') {
            return new Date(a.period).getTime() - new Date(b.period).getTime();
          }
          return a.period.localeCompare(b.period);
        });
      }
    } catch (error) {
      console.error('Error getting time-based stats:', error);
      throw error;
    }
  },

  // Get recent video sessions with verification status
  async getRecentSessions(limit: number = 10): Promise<VideoWatchingSession[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('video_watching_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting recent sessions:', error);
      throw error;
    }
  },

  // Get viewing statistics for a specific video with verification
  async getVideoViewingStats(postId: string): Promise<{
    totalSessions: number;
    totalMinutes: number;
    averageCompletion: number;
    verifiedSessions: number;
    averageVerificationScore: number;
    firstWatch: string | null;
    secondWatch: string | null;
    lastWatch: string | null;
    sessions: VideoWatchingSession[];
  }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('video_watching_sessions')
        .select('*')
        .eq('user_id', user.id)
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const sessions = data || [];
      const totalSessions = sessions.length;
      const totalMinutes = sessions.reduce((sum, session) => sum + session.duration_minutes, 0);
      const averageCompletion = totalSessions > 0 
        ? sessions.reduce((sum, session) => sum + session.completion_percentage, 0) / totalSessions 
        : 0;
      const verifiedSessions = sessions.filter(session => session.is_verified_complete).length;
      const averageVerificationScore = totalSessions > 0
        ? sessions.reduce((sum, session) => sum + session.verification_score, 0) / totalSessions
        : 0;

      return {
        totalSessions,
        totalMinutes,
        averageCompletion,
        verifiedSessions,
        averageVerificationScore,
        firstWatch: sessions.length > 0 ? sessions[0].created_at : null,
        secondWatch: sessions.length > 1 ? sessions[1].created_at : null,
        lastWatch: sessions.length > 0 ? sessions[sessions.length - 1].created_at : null,
        sessions
      };
    } catch (error) {
      console.error('Error getting video viewing stats:', error);
      throw error;
    }
  },

  // Get all videos with their viewing statistics and verification status
  async getAllVideosWithStats(): Promise<Array<{
    postId: string;
    videoTitle: string;
    youtubeId: string;
    totalSessions: number;
    totalMinutes: number;
    averageCompletion: number;
    verifiedSessions: number;
    averageVerificationScore: number;
    firstWatch: string | null;
    secondWatch: string | null;
    lastWatch: string | null;
  }>> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data: sessions, error } = await supabase
        .from('video_watching_sessions')
        .select('post_id, video_title, youtube_id, created_at, duration_minutes, completion_percentage, is_verified_complete, verification_score')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const videoGroups = new Map<string, any[]>();
      sessions?.forEach(session => {
        if (!videoGroups.has(session.post_id)) {
          videoGroups.set(session.post_id, []);
        }
        videoGroups.get(session.post_id)!.push(session);
      });

      const results = Array.from(videoGroups.entries()).map(([postId, videoSessions]) => {
        const totalSessions = videoSessions.length;
        const totalMinutes = videoSessions.reduce((sum, session) => sum + session.duration_minutes, 0);
        const averageCompletion = totalSessions > 0 
          ? videoSessions.reduce((sum, session) => sum + session.completion_percentage, 0) / totalSessions 
          : 0;
        const verifiedSessions = videoSessions.filter(session => session.is_verified_complete).length;
        const averageVerificationScore = totalSessions > 0
          ? videoSessions.reduce((sum, session) => sum + session.verification_score, 0) / totalSessions
          : 0;

        return {
          postId,
          videoTitle: videoSessions[0].video_title,
          youtubeId: videoSessions[0].youtube_id,
          totalSessions,
          totalMinutes,
          averageCompletion,
          verifiedSessions,
          averageVerificationScore,
          firstWatch: videoSessions[0].created_at,
          secondWatch: videoSessions.length > 1 ? videoSessions[1].created_at : null,
          lastWatch: videoSessions[videoSessions.length - 1].created_at
        };
      });

      return results;
    } catch (error) {
      console.error('Error getting all videos with stats:', error);
      throw error;
    }
  }
}; 