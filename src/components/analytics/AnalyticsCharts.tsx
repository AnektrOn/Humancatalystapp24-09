import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface ChartData {
  name: string;
  value: number;
  [key: string]: any;
}

interface AnalyticsChartsProps {
  className?: string;
}

interface BarChartProps {
  data: ChartData[];
  title: string;
  xKey: string;
  yKey: string;
  color?: string;
  height?: number;
}

interface LineChartProps {
  data: ChartData[];
  title: string;
  xKey: string;
  yKey: string;
  color?: string;
  height?: number;
}

interface PieChartProps {
  data: ChartData[];
  title: string;
  colorKey?: string;
  height?: number;
}

export const AnalyticsBarChart: React.FC<BarChartProps> = ({ 
  data, 
  title, 
  xKey, 
  yKey, 
  color = '#3b82f6',
  height = 300 
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey={yKey} fill={color} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export const AnalyticsLineChart: React.FC<LineChartProps> = ({ 
  data, 
  title, 
  xKey, 
  yKey, 
  color = '#3b82f6',
  height = 300 
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey={yKey} stroke={color} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export const AnalyticsPieChart: React.FC<PieChartProps> = ({ 
  data, 
  title, 
  colorKey = 'color',
  height = 300 
}) => {
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry[colorKey] || COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

// Predefined chart configurations
export const createWeeklyStudyChart = (weeklyData: any) => {
  if (!weeklyData?.series) return null;

  const data = weeklyData.series.map((day: any, index: number) => ({
    day: day.label || ['S', 'M', 'T', 'W', 'T', 'F', 'S'][index],
    minutes: day.minutes || 0,
    hours: Math.round((day.minutes || 0) / 60 * 10) / 10
  }));

  return {
    data,
    title: 'Weekly Study Time',
    xKey: 'day',
    yKey: 'hours',
    color: '#8b5cf6'
  };
};

export const createHabitCompletionChart = (habits: any[]) => {
  const data = habits.map(habit => ({
    name: habit.name,
    completed: habit.totalCompleted || 0,
    streak: habit.streak || 0
  }));

  return {
    data,
    title: 'Habit Completion',
    xKey: 'name',
    yKey: 'completed',
    color: '#10b981'
  };
};

export const createStreakChart = (habits: any[]) => {
  const data = habits.map(habit => ({
    name: habit.name,
    streak: habit.streak || 0
  }));

  return {
    data,
    title: 'Current Streaks',
    xKey: 'name',
    yKey: 'streak',
    color: '#f59e0b'
  };
};

export const createCategoryPieChart = (habits: any[]) => {
  const categoryMap = new Map<string, number>();
  
  habits.forEach(habit => {
    const category = habit.category || 'Other';
    categoryMap.set(category, (categoryMap.get(category) || 0) + 1);
  });

  const data = Array.from(categoryMap.entries()).map(([name, value]) => ({
    name,
    value,
    color: getCategoryColor(name)
  }));

  return {
    data,
    title: 'Habit Categories'
  };
};

const getCategoryColor = (category: string): string => {
  const colors: { [key: string]: string } = {
    'Fitness': '#8b5cf6',
    'Mindfulness': '#06b6d4',
    'Learning': '#10b981',
    'Health': '#f59e0b',
    'Social': '#ef4444',
    'Other': '#6b7280'
  };
  return colors[category] || colors['Other'];
};

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ className = '' }) => {
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Charts will be rendered here by parent components */}
    </div>
  );
};

export default AnalyticsCharts;
