
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Check, Flame, Trash2, RotateCcw } from 'lucide-react';
import { Habit } from '@/pages/Index';
import { cn } from '@/lib/utils';

interface HabitCardProps {
  habit: Habit;
  onToggle: (habitId: string) => void;
  onDelete: (habitId: string) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onToggle, onDelete }) => {
  const streakColor = habit.streak >= 30 ? 'text-purple-600' : 
                     habit.streak >= 7 ? 'text-orange-500' : 
                     habit.streak >= 1 ? 'text-yellow-500' : 'text-gray-400';

  return (
    <Card className={cn(
      "group hover:shadow-lg transition-all duration-200 transform hover:scale-105 border-2",
      habit.completedToday 
        ? "bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 shadow-green-100" 
        : "bg-white border-gray-200 hover:border-gray-300"
    )}>
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center text-xl",
              habit.color,
              habit.completedToday ? "ring-2 ring-green-300" : ""
            )}>
              {habit.icon}
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 group-hover:text-gray-900">
                {habit.name}
              </h3>
              <p className="text-sm text-gray-500 mt-1">{habit.description}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(habit.id)}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        {/* Streak Display */}
        <div className="flex items-center gap-2 mb-4">
          <Flame className={cn("h-4 w-4", streakColor)} />
          <span className={cn("font-semibold", streakColor)}>
            {habit.streak} day streak
          </span>
          {habit.streak >= 7 && (
            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
              {habit.streak >= 30 ? '🏆 Master' : '🔥 Hot'}
            </span>
          )}
        </div>

        {/* Progress to next milestone */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Progress to next milestone</span>
            <span>{Math.min(habit.streak % 7, 7)}/7 days</span>
          </div>
          <Progress 
            value={(habit.streak % 7) * (100/7)} 
            className="h-1.5"
          />
        </div>

        {/* Stats */}
        <div className="flex justify-between text-sm text-gray-500 mb-4">
          <span>Total: {habit.totalCompleted}</span>
          <span>Started: {habit.createdAt.toLocaleDateString()}</span>
        </div>

        {/* Action Button */}
        <Button
          onClick={() => onToggle(habit.id)}
          className={cn(
            "w-full font-semibold transition-all duration-200",
            habit.completedToday
              ? "bg-green-500 hover:bg-green-600 text-white"
              : "bg-gray-100 hover:bg-gray-200 text-gray-700 hover:text-gray-800"
          )}
        >
          {habit.completedToday ? (
            <>
              <Check className="h-4 w-4 mr-2" />
              Completed! (+10 XP)
            </>
          ) : (
            <>
              <RotateCcw className="h-4 w-4 mr-2" />
              Mark Complete
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};
