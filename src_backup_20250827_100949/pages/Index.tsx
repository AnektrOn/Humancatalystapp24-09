
import React, { useState, useEffect } from 'react';
import { HabitCard } from '@/components/HabitCard';
import { StatsOverview } from '@/components/StatsOverview';
import { AddHabitModal } from '@/components/AddHabitModal';
import { AchievementToast } from '@/components/AchievementToast';
import { Plus, Sparkles, Target, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  streak: number;
  completedToday: boolean;
  totalCompleted: number;
  createdAt: Date;
}

export interface UserStats {
  level: number;
  xp: number;
  xpToNext: number;
  totalHabits: number;
  completedToday: number;
  longestStreak: number;
}

const SUGGESTED_HABITS = [
  { name: "Drink 8 glasses of water", description: "Stay hydrated throughout the day", icon: "💧", color: "bg-blue-500" },
  { name: "10 minute meditation", description: "Practice mindfulness and reduce stress", icon: "🧘", color: "bg-purple-500" },
  { name: "30 minute exercise", description: "Keep your body active and healthy", icon: "🏃", color: "bg-green-500" },
  { name: "Read for 20 minutes", description: "Expand your knowledge and imagination", icon: "📚", color: "bg-orange-500" },
  { name: "Write in journal", description: "Reflect on your thoughts and experiences", icon: "✍️", color: "bg-pink-500" },
  { name: "Practice gratitude", description: "List 3 things you're grateful for", icon: "🙏", color: "bg-yellow-500" },
  { name: "8 hours of sleep", description: "Get quality rest for better health", icon: "😴", color: "bg-indigo-500" },
  { name: "Eat 5 fruits/vegetables", description: "Nourish your body with healthy foods", icon: "🥗", color: "bg-emerald-500" },
];

const Index = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    level: 1,
    xp: 0,
    xpToNext: 100,
    totalHabits: 0,
    completedToday: 0,
    longestStreak: 0,
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [achievements, setAchievements] = useState<string[]>([]);
  const { toast } = useToast();

  // Load data from localStorage on mount
  useEffect(() => {
    const savedHabits = localStorage.getItem('habits');
    const savedStats = localStorage.getItem('userStats');
    
    if (savedHabits) {
      const parsedHabits = JSON.parse(savedHabits).map((h: any) => ({
        ...h,
        createdAt: new Date(h.createdAt)
      }));
      setHabits(parsedHabits);
    }
    
    if (savedStats) {
      setUserStats(JSON.parse(savedStats));
    }
  }, []);

  // Save to localStorage whenever habits or stats change
  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
    localStorage.setItem('userStats', JSON.stringify(userStats));
  }, [habits, userStats]);

  const addHabit = (habitData: { name: string; description: string; icon: string; color: string }) => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      ...habitData,
      streak: 0,
      completedToday: false,
      totalCompleted: 0,
      createdAt: new Date(),
    };
    
    setHabits(prev => [...prev, newHabit]);
    setUserStats(prev => ({ ...prev, totalHabits: prev.totalHabits + 1 }));
    setShowAddModal(false);
    
    toast({
      title: "New habit added! 🎉",
      description: `Start building your ${habitData.name} streak today!`,
    });
  };

  const toggleHabit = (habitId: string) => {
    setHabits(prev => prev.map(habit => {
      if (habit.id === habitId) {
        const wasCompleted = habit.completedToday;
        const newCompleted = !wasCompleted;
        const newStreak = newCompleted ? habit.streak + 1 : Math.max(0, habit.streak - 1);
        const newTotalCompleted = newCompleted ? habit.totalCompleted + 1 : habit.totalCompleted - 1;
        
        // Update user stats
        setUserStats(prevStats => {
          const xpChange = newCompleted ? 10 : -10;
          const newXP = Math.max(0, prevStats.xp + xpChange);
          const newLevel = Math.floor(newXP / 100) + 1;
          const completedChange = newCompleted ? 1 : -1;
          
          return {
            ...prevStats,
            xp: newXP,
            level: newLevel,
            xpToNext: 100 - (newXP % 100),
            completedToday: Math.max(0, prevStats.completedToday + completedChange),
            longestStreak: Math.max(prevStats.longestStreak, newStreak),
          };
        });
        
        // Show achievement notifications
        if (newCompleted) {
          if (newStreak === 7) {
            toast({
              title: "Week Warrior! 🔥",
              description: `7-day streak on ${habit.name}!`,
            });
          } else if (newStreak === 30) {
            toast({
              title: "Monthly Master! 🏆",
              description: `30-day streak on ${habit.name}!`,
            });
          }
        }
        
        return {
          ...habit,
          completedToday: newCompleted,
          streak: newStreak,
          totalCompleted: newTotalCompleted,
        };
      }
      return habit;
    }));
  };

  const deleteHabit = (habitId: string) => {
    setHabits(prev => prev.filter(habit => habit.id !== habitId));
    setUserStats(prev => ({ 
      ...prev, 
      totalHabits: Math.max(0, prev.totalHabits - 1),
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-8 w-8 text-purple-600" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Habit Quest
            </h1>
            <Target className="h-8 w-8 text-blue-600" />
          </div>
          <p className="text-gray-600 text-lg">Level up your life, one habit at a time</p>
        </div>

        {/* Stats Overview */}
        <StatsOverview stats={userStats} />

        {/* Add Habit Button */}
        <div className="flex justify-center mb-8">
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add New Habit
          </Button>
        </div>

        {/* Habits Grid */}
        {habits.length === 0 ? (
          <div className="text-center py-16">
            <Trophy className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-500 mb-2">No habits yet!</h3>
            <p className="text-gray-400 mb-6">Start your journey by adding your first habit</p>
            <Button
              onClick={() => setShowAddModal(true)}
              variant="outline"
              className="border-purple-200 text-purple-600 hover:bg-purple-50"
            >
              <Plus className="h-4 w-4 mr-2" />
              Get Started
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onToggle={toggleHabit}
                onDelete={deleteHabit}
              />
            ))}
          </div>
        )}

        {/* Add Habit Modal */}
        <AddHabitModal
          open={showAddModal}
          onClose={() => setShowAddModal(false)}
          onAdd={addHabit}
          suggestedHabits={SUGGESTED_HABITS}
        />
      </div>
    </div>
  );
};

export default Index;
