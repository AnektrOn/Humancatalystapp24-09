import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  ChevronRight,
  Clock,
  Pause,
  Play,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

import {
  getAllUserData,
  logStudySession,
  getWeeklyStudyAnalytics,
} from '../utils/simpleDatabase';
import LearningCalendar from '../components/dashboard/LearningCalendar';
import { useUnifiedCalendarData } from '../hooks/useUnifiedCalendarData';
import { DashboardHeader, ProfileCard, CoursesCard } from '../components/dashboard';
import { FriendsSidebar } from '../components/dashboard/FriendsSidebar';

interface LastSuccessData {
  type: 'lesson' | 'video' | 'study_session';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [studyTime, setStudyTime] = useState(0);
  const [isStudying, setIsStudying] = useState(false);
  const [weekly, setWeekly] = useState<{ totalMinutes: number; series: { label: string; minutes: number }[] } | null>(null);
  const [lastSuccess, setLastSuccess] = useState<LastSuccessData | null>(null);

  const { events } = useUnifiedCalendarData();

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    let interval: any;
    if (isStudying) interval = setInterval(() => setStudyTime((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [isStudying]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [allData, weeklyData] = await Promise.all([
        getAllUserData(),
        getWeeklyStudyAnalytics(),
      ]);
      setUserData(allData);
      setWeekly(weeklyData as any);
      
      // Load last success data
      await loadLastSuccessData();
    } catch (e) {
      console.log('Error loading dashboard:', e);
    } finally {
      setLoading(false);
    }
  };

  const loadLastSuccessData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get user progress data to find last activity
      const { data: progressData } = await supabase
        .from('user_progress')
        .select('last_lesson_started_at, last_lesson_completed_at, last_study_session_at')
        .eq('user_id', user.id)
        .single();

      // Type assertion to handle missing columns in TypeScript types
      const progress = progressData as any;

      if (!progress) return;

      // Determine the most recent activity
      const activities = [
        {
          type: 'lesson' as const,
          timestamp: progress.last_lesson_completed_at,
          title: 'Lesson Completed',
          description: 'You completed a lesson!',
          icon: '📚'
        },
        {
          type: 'study_session' as const,
          timestamp: progress.last_study_session_at,
          title: 'Study Session',
          description: 'You had a productive study session',
          icon: '⏱️'
        },
        {
          type: 'lesson' as const,
          timestamp: progress.last_lesson_started_at,
          title: 'Lesson Started',
          description: 'You started a new lesson',
          icon: '🎯'
        }
      ].filter(activity => activity.timestamp);

      if (activities.length > 0) {
        // Sort by timestamp and get the most recent
        const mostRecent = activities.sort((a, b) => 
          new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime()
        )[0];

        setLastSuccess({
          type: mostRecent.type,
          title: mostRecent.title,
          description: mostRecent.description,
          timestamp: mostRecent.timestamp!,
          icon: mostRecent.icon
        });
      }
    } catch (error) {
      console.error('Error loading last success data:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInHours = Math.floor((now.getTime() - time.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  };

  const handleStop = async () => {
    setIsStudying(false);
    const minutes = Math.max(1, Math.round(studyTime / 60));
    if (minutes > 0) {
      await logStudySession(minutes);
      await loadDashboardData();
    }
    setStudyTime(0);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-[#f0e8d6] border-t-[#f1b84a] rounded-full animate-spin mx-auto" />
          <div className="text-lg text-foreground">Loading your learning journey…</div>
        </div>
      </div>
    );
  }

  const progress = userData?.progress;
  const lessonsCompleted = progress?.lessons_completed?.length || 0;
  const coursesCompleted = progress?.courses_completed?.length || 0;

  return (
    <div className="min-h-screen flex relative z-10">
      {/* Main Dashboard Content */}
      <div className="flex-1 p-6">
        {/* New Dashboard Header */}
        <div className="mb-6">
          <DashboardHeader />
        </div>

        {/* Grid rows */}
        <div className="grid grid-cols-12 gap-6">
          {/* New Profile Card - Made Larger */}
          <div className="col-span-5 row-span-2">
            <ProfileCard />
          </div>

          {/* Progress card - Reduced size to fit Last Success in same row */}
          <div className="col-span-4 row-span-2 bg-white/80 rounded-2xl p-6 border border-[#efe8d6] shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-7 h-7 text-blue-600" />
              <div>
                <h3 className="text-lg font-semibold text-foreground">Progress</h3>
                <p className="text-muted-foreground text-sm">Learning Time</p>
              </div>
            </div>
            <div className="mb-6">
              <div className="text-4xl font-bold text-foreground">{Math.floor(((weekly?.totalMinutes)||0) / 60)}.{String(Math.floor(((weekly?.totalMinutes)||0) % 60)).padStart(1, '0')}h</div>
              <div className="text-muted-foreground">Work Time this week</div>
            </div>
            <div className="flex items-end justify-between h-16 mb-6">
              {(weekly?.series || ['S','M','T','W','T','F','S'].map((d)=>({label:d, minutes:0}))).map((d, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="w-4 bg-amber-400 rounded-full" style={{ height: `${Math.min(100, (d.minutes / 60) * 100)}%` }} />
                  <span className="text-xs text-muted-foreground font-medium">{(d as any).label || d}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#efe8d6]">
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">{coursesCompleted}</div>
                <div className="text-sm text-muted-foreground">Courses</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">{lessonsCompleted}</div>
                <div className="text-sm text-muted-foreground">Lessons</div>
              </div>
            </div>
          </div>

          {/* Last Success Card - Now in same row as Progress */}
          <div className="col-span-3 bg-white/80 rounded-2xl p-6 border border-[#efe8d6] shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">✓</span>
              </div>
              <h3 className="text-lg font-semibold text-foreground">Last Success</h3>
            </div>
            {lastSuccess ? (
              <div className="text-center py-6">
                <div className="text-3xl mb-2">{lastSuccess.icon}</div>
                <div className="text-sm font-semibold text-foreground">{lastSuccess.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{lastSuccess.description}</div>
                <div className="text-xs text-muted-foreground mt-2">{formatTimeAgo(lastSuccess.timestamp)}</div>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="text-3xl mb-2">🎯</div>
                <div className="text-sm font-semibold text-foreground">No Recent Activity</div>
                <div className="text-xs text-muted-foreground mt-1">Start learning to see your progress!</div>
              </div>
            )}
          </div>

          {/* Calendar double width */}
          <div className="col-span-8 bg-white/80 rounded-2xl p-6 border border-[#efe8d6] shadow-xl">
            <LearningCalendar userData={userData} events={events} />
          </div>

          {/* Course Roadmap Card - Second Row */}
          <div className="col-span-4 bg-white/80 rounded-2xl p-6 border border-[#efe8d6] shadow-xl">
            <CoursesCard />
          </div>
        </div>
      </div>

      {/* Friends Sidebar */}
      <FriendsSidebar />
    </div>
  );
}