
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { HabitFrequency } from '@/pages/HabitTracker';

interface AddHabitModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (habit: { name: string; description: string; icon: string; color: string; frequency: HabitFrequency; customDays: number[] }) => void;
  suggestedHabits: Array<{
    name: string;
    description: string;
    icon: string;
    color: string;
  }>;
}

const COLORS = [
  'bg-red-500',
  'bg-orange-500',
  'bg-yellow-500',
  'bg-green-500',
  'bg-blue-500',
  'bg-indigo-500',
  'bg-purple-500',
  'bg-pink-500',
];

const ICONS = ['🎯', '💪', '📚', '🧘', '💧', '🏃', '🎨', '🎵', '✍️', '🌱', '☀️', '🔥'];

export const AddHabitModal: React.FC<AddHabitModalProps> = ({
  open,
  onClose,
  onAdd,
  suggestedHabits,
}) => {
  const [customHabit, setCustomHabit] = useState({
    name: '',
    description: '',
    icon: '🎯',
    color: 'bg-blue-500',
    frequency: 'daily' as HabitFrequency,
    customDays: [] as number[],
  });

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customHabit.name.trim()) {
      onAdd(customHabit);
      setCustomHabit({ name: '', description: '', icon: '🎯', color: 'bg-blue-500', frequency: 'daily', customDays: [] });
      onClose();
    }
  };

  const handleSuggestedHabit = (habit: typeof suggestedHabits[0]) => {
    onAdd({ ...habit, frequency: 'daily', customDays: [] });
    onClose();
  };

  const toggleCustomDay = (day: number) => {
    setCustomHabit(prev => ({
      ...prev,
      customDays: prev.customDays.includes(day)
        ? prev.customDays.filter(d => d !== day)
        : [...prev.customDays, day],
    }));
  };

  const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-purple-600" />
            Add New Habit
          </DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="suggested" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="suggested">Suggested Habits</TabsTrigger>
            <TabsTrigger value="custom">Create Custom</TabsTrigger>
          </TabsList>
          <TabsContent value="suggested" className="space-y-4">
            <p className="text-sm text-gray-600">
              Choose from our curated list of healthy habits to get started quickly:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
              {suggestedHabits.map((habit, index) => (
                <Card 
                  key={index}
                  className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-purple-200"
                  onClick={() => handleSuggestedHabit(habit)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center text-lg",
                        habit.color
                      )}>
                        {habit.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{habit.name}</h4>
                        <p className="text-xs text-gray-500 mt-1">{habit.description}</p>
                      </div>
                      <Plus className="h-4 w-4 text-gray-400" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="custom" className="space-y-6">
            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Habit Name</Label>
                <Input
                  id="name"
                  value={customHabit.name}
                  onChange={(e) => setCustomHabit(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Morning workout"
                  className="mt-1"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={customHabit.description}
                  onChange={(e) => setCustomHabit(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of your habit..."
                  className="mt-1 h-20"
                />
              </div>
              <div>
                <Label>Choose an Icon</Label>
                <div className="grid grid-cols-6 gap-2 mt-2">
                  {ICONS.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setCustomHabit(prev => ({ ...prev, icon }))}
                      className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center text-lg transition-colors",
                        customHabit.icon === icon
                          ? "bg-purple-100 border-2 border-purple-500"
                          : "bg-gray-100 hover:bg-gray-200 border-2 border-transparent"
                      )}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label>Choose a Color</Label>
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCustomHabit(prev => ({ ...prev, color }))}
                      className={cn(
                        "w-12 h-12 rounded-lg transition-transform",
                        color,
                        customHabit.color === color
                          ? "ring-2 ring-offset-2 ring-purple-500 scale-110"
                          : "hover:scale-105"
                      )}
                    />
                  ))}
                </div>
              </div>
              <div>
                <Label>Frequency</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  <button type="button" className={cn("px-3 py-1 rounded-full border text-xs font-medium", customHabit.frequency === 'daily' && 'bg-primary text-white border-primary')} onClick={() => setCustomHabit(prev => ({ ...prev, frequency: 'daily' }))}>Daily</button>
                  <button type="button" className={cn("px-3 py-1 rounded-full border text-xs font-medium", customHabit.frequency === 'twice_a_day' && 'bg-primary text-white border-primary')} onClick={() => setCustomHabit(prev => ({ ...prev, frequency: 'twice_a_day' }))}>2x a Day</button>
                  <button type="button" className={cn("px-3 py-1 rounded-full border text-xs font-medium", customHabit.frequency === 'twice_a_week' && 'bg-primary text-white border-primary')} onClick={() => setCustomHabit(prev => ({ ...prev, frequency: 'twice_a_week' }))}>2x a Week</button>
                  <button type="button" className={cn("px-3 py-1 rounded-full border text-xs font-medium", customHabit.frequency === 'thrice_a_week' && 'bg-primary text-white border-primary')} onClick={() => setCustomHabit(prev => ({ ...prev, frequency: 'thrice_a_week' }))}>3x a Week</button>
                  <button type="button" className={cn("px-3 py-1 rounded-full border text-xs font-medium", customHabit.frequency === 'on_demand' && 'bg-primary text-white border-primary')} onClick={() => setCustomHabit(prev => ({ ...prev, frequency: 'on_demand' }))}>On Demand</button>
                  <button type="button" className={cn("px-3 py-1 rounded-full border text-xs font-medium", customHabit.frequency === 'custom_days' && 'bg-primary text-white border-primary')} onClick={() => setCustomHabit(prev => ({ ...prev, frequency: 'custom_days' }))}>Custom Days</button>
                </div>
                {customHabit.frequency === 'custom_days' && (
                  <div className="flex gap-2 mt-2">
                    {daysOfWeek.map((d, i) => (
                      <button
                        key={i}
                        type="button"
                        className={cn(
                          "w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold",
                          customHabit.customDays.includes(i)
                            ? 'bg-primary text-white border-primary'
                            : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-primary/10'
                        )}
                        onClick={() => toggleCustomDay(i)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                >
                  Create Habit
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
