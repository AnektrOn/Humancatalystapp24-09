import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  BookOpen, 
  Trophy, 
  Target,
  Activity,
  Calendar
} from 'lucide-react';

interface AnalyticsData {
  totalUsers: number;
  activeUsers: number;
  totalCourses: number;
  completedCourses: number;
  totalXP: number;
  averageXP: number;
  userGrowth: number;
  courseCompletion: number;
  recentActivity: Array<{
    action: string;
    user: string;
    time: string;
    type: 'course' | 'lesson' | 'quiz' | 'user';
  }>;
}

interface AdminAnalyticsProps {
  data: AnalyticsData;
}

const AdminAnalytics: React.FC<AdminAnalyticsProps> = ({ data }) => {
  const metrics = [
    {
      title: 'Total Users',
      value: data.totalUsers,
      change: data.userGrowth,
      icon: Users,
      color: 'text-blue-500'
    },
    {
      title: 'Active Users',
      value: data.activeUsers,
      change: 5.2,
      icon: Activity,
      color: 'text-green-500'
    },
    {
      title: 'Course Completion',
      value: `${data.courseCompletion}%`,
      change: 12.5,
      icon: Target,
      color: 'text-purple-500'
    },
    {
      title: 'Average XP',
      value: Math.round(data.averageXP),
      change: 8.1,
      icon: Trophy,
      color: 'text-yellow-500'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <Card key={index} className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
              <metric.icon className={`h-4 w-4 ${metric.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                {metric.change > 0 ? (
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
                )}
                {Math.abs(metric.change)}% from last month
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Course Statistics */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Course Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Total Courses</span>
                <Badge variant="outline">{data.totalCourses}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Completed Courses</span>
                <Badge variant="outline">{data.completedCourses}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Completion Rate</span>
                <Badge variant="default">{data.courseCompletion}%</Badge>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${data.courseCompletion}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* XP Distribution */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              XP Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Total XP Earned</span>
                <Badge variant="outline">{data.totalXP.toLocaleString()}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Average XP per User</span>
                <Badge variant="outline">{Math.round(data.averageXP)}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Active Learners</span>
                <Badge variant="default">{data.activeUsers}</Badge>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(data.activeUsers / data.totalUsers) * 100}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.type === 'course' ? 'bg-blue-500' :
                    activity.type === 'lesson' ? 'bg-green-500' :
                    activity.type === 'quiz' ? 'bg-purple-500' :
                    'bg-gray-500'
                  }`} />
                  <div>
                    <p className="font-medium">{activity.action}</p>
                    <p className="text-sm text-muted-foreground">by {activity.user}</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAnalytics; 