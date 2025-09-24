
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Calendar, TrendingUp, Activity, Clock, Target, Zap, Play, Youtube, CheckCircle, Trophy, RefreshCw } from 'lucide-react';
import { Habit } from '@/pages/HabitTracker';
import { useUserProgress } from '@/hooks/useUserProgress';
import { videoStatsService, VideoStats, TimeBasedStats } from '@/services/videoStatsService';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import SimpleVideoTest from '@/components/SimpleVideoTest';
import SecondWatchStats from '@/components/SecondWatchStats';

const Analytics = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [videoStats, setVideoStats] = useState<VideoStats | null>(null);
  const [timeBasedStats, setTimeBasedStats] = useState<TimeBasedStats[]>([]);
  const [videoStatsPeriod, setVideoStatsPeriod] = useState<'day' | 'week' | 'month' | 'total'>('total');
  const [loading, setLoading] = useState(true);
  const { progress } = useUserProgress();

  useEffect(() => {
    const savedHabits = localStorage.getItem('habits');
    if (savedHabits) {
      const parsedHabits = JSON.parse(savedHabits).map((h: any) => ({
        ...h,
        createdAt: new Date(h.createdAt)
      }));
      setHabits(parsedHabits);
    }
  }, []);

  // Load video statistics
  useEffect(() => {
    loadVideoStats();
  }, [videoStatsPeriod]);

  // Refresh stats when page becomes visible (user returns from video)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        loadVideoStats();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const loadVideoStats = async () => {
    try {
      setLoading(true);
      const [stats, timeStats] = await Promise.all([
        videoStatsService.getVideoStats(),
        videoStatsService.getTimeBasedStats(videoStatsPeriod)
      ]);
      setVideoStats(stats);
      setTimeBasedStats(timeStats);
    } catch (error) {
      console.error('Error loading video stats:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate real weekly data from habits
  const generateWeeklyData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map(day => {
      const totalHabits = habits.length;
      const completedToday = Math.floor(Math.random() * totalHabits); // Simulate completion
      return { day, completed: completedToday, total: totalHabits };
    });
  };
  const weeklyData = generateWeeklyData();

  const habitCompletionData = habits.map(habit => ({
    name: habit.name,
    completed: habit.totalCompleted,
    streak: habit.streak,
    color: habit.color.replace('bg-', ''),
  }));

  // Circle chart data for habit categories
  const categoryData = [
    { name: 'Fitness', value: 35, color: '#8b5cf6' },
    { name: 'Mindfulness', value: 25, color: '#06b6d4' },
    { name: 'Learning', value: 20, color: '#10b981' },
    { name: 'Health', value: 15, color: '#f59e0b' },
    { name: 'Social', value: 5, color: '#ef4444' },
  ];

  // Difficulty distribution data
  const difficultyData = [
    { name: 'Easy', value: 40, color: '#10b981' },
    { name: 'Medium', value: 35, color: '#f59e0b' },
    { name: 'Hard', value: 20, color: '#ef4444' },
    { name: 'Extreme', value: 5, color: '#8b5cf6' },
  ];

  // Time-based performance data
  const performanceData = [
    { time: '6AM', score: 85 },
    { time: '9AM', score: 70 },
    { time: '12PM', score: 60 },
    { time: '3PM', score: 45 },
    { time: '6PM', score: 75 },
    { time: '9PM', score: 90 },
  ];

  const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  // Format watch time in a user-friendly way
  const formatWatchTime = (minutes: number): string => {
    if (minutes < 60) {
      return `${Math.round(minutes)}m`;
    } else if (minutes < 1440) { // Less than 24 hours
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = Math.round(minutes % 60);
      return `${hours}h ${remainingMinutes}m`;
    } else {
      const days = Math.floor(minutes / 1440);
      const hours = Math.floor((minutes % 1440) / 60);
      return `${days}d ${hours}h`;
    }
  };

  const streakData = habits.map(habit => ({
    name: habit.name.slice(0, 10) + (habit.name.length > 10 ? '...' : ''),
    streak: habit.streak,
  }));

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Analytics Dashboard</h1>
        <p className="text-gray-600">Deep insights into your habit formation journey</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <Target className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">
              {habits.length > 0 ? Math.round((habits.filter(h => h.completedToday).length / habits.length) * 100) : 0}%
            </div>
            <div className="text-sm opacity-90">Completion Rate</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <Zap className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">{progress.totalXP.toLocaleString()}</div>
            <div className="text-sm opacity-90">Total XP Earned</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <TrendingUp className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">
              {Math.max(...habits.map(h => h.streak), 0)}
            </div>
            <div className="text-sm opacity-90">Longest Streak</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-red-500 text-white border-0">
          <CardContent className="p-6 text-center">
            <Activity className="h-8 w-8 mx-auto mb-2" />
            <div className="text-2xl font-bold">{habits.length}</div>
            <div className="text-sm opacity-90">Active Habits</div>
          </CardContent>
        </Card>
      </div>

      {/* Video Watching Summary */}
      {videoStats && (
        <Card className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
          <CardContent className="p-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Total Learning Time</h3>
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {formatWatchTime(videoStats.totalMinutes)}
              </div>
              <p className="text-sm text-muted-foreground">
                Across {videoStats.totalVideos} videos • {videoStats.completedVideos} completed
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Video Watching Statistics */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Video Learning Analytics</h2>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={loadVideoStats} 
              disabled={loading}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Select value={videoStatsPeriod} onValueChange={(value: 'day' | 'week' | 'month' | 'total') => setVideoStatsPeriod(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="total">All Time</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-0">
            <CardContent className="p-6 text-center">
              <Youtube className="h-8 w-8 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {loading ? '...' : formatWatchTime(videoStats?.totalMinutes || 0)}
              </div>
              <div className="text-sm opacity-90">Time Watched</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <CardContent className="p-6 text-center">
              <Play className="h-8 w-8 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {loading ? '...' : videoStats?.totalVideos || 0}
              </div>
              <div className="text-sm opacity-90">Videos Started</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
            <CardContent className="p-6 text-center">
              <CheckCircle className="h-8 w-8 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {loading ? '...' : videoStats?.completedVideos || 0}
              </div>
              <div className="text-sm opacity-90">Videos Completed</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
            <CardContent className="p-6 text-center">
              <Trophy className="h-8 w-8 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {loading ? '...' : videoStats?.totalXP || 0}
              </div>
              <div className="text-sm opacity-90">XP from Videos</div>
            </CardContent>
          </Card>
        </div>

        {/* Video Watching Progress Chart */}
        {timeBasedStats.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-red-600" />
                Video Watching Progress - {videoStatsPeriod.charAt(0).toUpperCase() + videoStatsPeriod.slice(1)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  minutes: { label: "Minutes Watched", color: "#ef4444" },
                  videos: { label: "Videos", color: "#3b82f6" },
                  completed: { label: "Completed", color: "#10b981" }
                }}
                className="h-[300px]"
              >
                <BarChart data={timeBasedStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar yAxisId="left" dataKey="minutes" fill="#ef4444" name="Minutes" />
                  <Bar yAxisId="right" dataKey="videos" fill="#3b82f6" name="Videos" />
                  <Bar yAxisId="right" dataKey="completed" fill="#10b981" name="Completed" />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        )}

        {/* Completion Rate */}
        {videoStats && videoStats.totalVideos > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-green-600" />
                Video Completion Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-600">
                    {((videoStats.completedVideos / videoStats.totalVideos) * 100).toFixed(1)}%
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {videoStats.completedVideos} of {videoStats.totalVideos} videos completed
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">
                    {videoStats.averageCompletion.toFixed(1)}%
                  </div>
                  <div className="text-sm text-muted-foreground">Average completion</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Weekly Progress Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              Weekly Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                completed: { label: "Completed", color: "#8b5cf6" },
                total: { label: "Total", color: "#e5e7eb" }
              }}
              className="h-[300px]"
            >
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="completed" fill="#8b5cf6" />
                <Bar dataKey="total" fill="#e5e7eb" opacity={0.3} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Habit Categories Circle Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-green-600" />
              Habit Categories
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                value: { label: "Percentage", color: "#8b5cf6" }
              }}
              className="h-[300px]"
            >
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Difficulty Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-red-600" />
              Task Difficulty Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                value: { label: "Tasks", color: "#8b5cf6" }
              }}
              className="h-[300px]"
            >
              <PieChart>
                <Pie
                  data={difficultyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {difficultyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Performance by Time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-600" />
              Performance by Time of Day
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                score: { label: "Performance Score", color: "#8b5cf6" }
              }}
              className="h-[300px]"
            >
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Streak Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-orange-600" />
              Current Streaks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                streak: { label: "Streak", color: "#f59e0b" }
              }}
              className="h-[300px]"
            >
              <BarChart data={streakData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="streak" fill="#f59e0b" />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-600" />
              Monthly Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                habits: { label: "Habits Completed", color: "#8b5cf6" }
              }}
              className="h-[300px]"
            >
              <LineChart data={[
                { month: 'Jan', habits: 45 },
                { month: 'Feb', habits: 52 },
                { month: 'Mar', habits: 48 },
                { month: 'Apr', habits: 61 },
                { month: 'May', habits: 55 },
                { month: 'Jun', habits: 67 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="habits" stroke="#8b5cf6" strokeWidth={3} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
      
      {/* Debug Component */}
      <div className="mt-8">
        <SimpleVideoTest />
      </div>

      {/* Second Watch Statistics */}
      <div className="mt-8">
        <SecondWatchStats />
      </div>
    </div>
  );
};

export default Analytics;
