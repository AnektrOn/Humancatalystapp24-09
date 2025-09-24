import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Dialog as FrequencyDialog, DialogContent as FrequencyDialogContent, DialogHeader as FrequencyDialogHeader, DialogTitle as FrequencyDialogTitle } from '@/components/ui/dialog';
import { HabitFrequency } from '@/pages/HabitTracker';
import { SkillsServiceSimple } from '@/services/skillsServiceSimple';
import { createHabit as dbCreateHabit, recordHabitEvent } from '@/utils/simpleDatabase'
import { supabase } from '@/integrations/supabase/client';

// TODO: Replace toolboxSections and all toolbox state with Supabase toolbox items and data
// TODO: Replace all localStorage usage for habits with Supabase habits
// TODO: Add loading and error state for toolbox fetch
// TODO: Add aria-labels and tabIndex to all interactive elements (buttons, filters, etc.)
// TODO: Remove all console.log and debug code
const toolboxSections = [
  {
    title: 'Prana Pulse',
    description: 'A set of science-backed breathing protocols to balance autonomic tone.',
    objective: 'Modulate nervous system, increase focus & resilience.',
    duration: '2–10 min',
    skillEmphasis: ['Breathwork', 'Awareness', 'Resilience'],
    recommendedFrequency: 'daily',
  },
  {
    title: 'Elixir Lab',
    description: 'Recipes for anti-inflammatory smoothies and quantum-inspired elixirs.',
    objective: 'Support cellular regeneration and mind-body coherence.',
    duration: '5–15 min prep',
    skillEmphasis: ['Nutrition', 'Consistency', 'Vitality'],
    recommendedFrequency: 'tri-weekly',
  },
  {
    title: 'Inner Voyage',
    description: 'Layered journeys blending focused attention, open awareness & visualization.',
    objective: 'Enhance meta-awareness and shift brainwave states.',
    duration: '5–20 min',
    skillEmphasis: ['Meditation', 'Awareness', 'Psychology'],
    recommendedFrequency: 'daily',
  },
  {
    title: 'Spark Rituals',
    description: 'Quick reset rituals: cold showers, gratitude scans, mindful walking prompts.',
    objective: 'Anchor daily presence and reinforce habit formation.',
    duration: '1–5 min',
    skillEmphasis: ['Consistency', 'Habit Tracking', 'Awareness'],
    recommendedFrequency: 'on-demand',
  },
];

const badgeColors = [
  'bg-blue-200 text-blue-800',
  'bg-green-200 text-green-800',
  'bg-yellow-200 text-yellow-800',
  'bg-purple-200 text-purple-800',
  'bg-pink-200 text-pink-800',
  'bg-orange-200 text-orange-800',
  'bg-gray-200 text-gray-800',
];

// Radar graph subjects from Profile
const radarSubjects = [
  'Movement',
  'Workout Habit',
  'Nutrition',
  'Breathwork',
  'Creative Expression',
  'Adaptation',
  'Journaling Habit',
  'Neuroscience',
  'Psychology',
  'Quantum Understanding',
  'Reading',
  'Consistency',
  'Ritual Discipline',
  'Habit Tracking',
  'Awareness',
  'Shadow Work',
  'Meditation Habit',
  'Community Engagement',
  'Advocacy',
  'Peer Coaching',
];

export default function Toolbox() {
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [frequencyModal, setFrequencyModal] = useState<{ open: boolean, section: any | null }>({ open: false, section: null });
  const [selectedFrequency, setSelectedFrequency] = useState<HabitFrequency>('daily');
  const [customDays, setCustomDays] = useState<number[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();

  // Get current user ID for skills
  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
      }
    };
    getCurrentUser();
  }, []);

  // Award skill points for completing a toolbox item
  const awardToolboxSkillPoints = async (toolboxTitle: string) => {
    if (!currentUserId) {
      console.log('No current user ID, skipping skill award');
      return;
    }

    try {
      console.log('Awarding skill points for toolbox item:', toolboxTitle);
      
      // Map toolbox titles to skill patterns
      const skillMapping: { [key: string]: string } = {
        'Prana Pulse': 'breathwork_habit',
        'Elixir Lab': 'nutrition_habit',
        'Inner Voyage': 'meditation_habit',
        'Spark Rituals': 'awareness_habit'
      };

      const skillName = skillMapping[toolboxTitle];
      if (skillName) {
        await SkillsServiceSimple.awardActivityXP(
          currentUserId,
          'toolbox_item',
          skillName
        );
        
        toast({
          title: 'Skill Points Awarded! 🎯',
          description: `You earned skill points for completing ${toolboxTitle}!`,
        });
      } else {
        console.log('No skill mapping found for:', toolboxTitle);
      }
    } catch (error) {
      console.error('Error awarding skill points:', error);
      toast({
        title: 'Error',
        description: 'Failed to award skill points. Please try again.',
        variant: 'destructive',
      });
    }
  };

  // Filter toolboxSections by selected subjects
  const filteredSections = selectedSubjects.length === 0
    ? toolboxSections
    : toolboxSections.filter(section =>
        section.skillEmphasis.some((skill: string) => selectedSubjects.includes(skill))
      );

  const toggleSubject = (subject: string) => {
    setSelectedSubjects(prev =>
      prev.includes(subject)
        ? prev.filter(s => s !== subject)
        : [...prev, subject]
    );
  };

  // Add toolbox item as habit
  const addToHabits = async (section: typeof toolboxSections[0]) => {
    const habit = await dbCreateHabit({
      name: section.title,
      description: section.description,
      icon: '🛠️',
      color: 'bg-blue-500',
      frequency: 'daily',
      customDays: [],
      target_count: 1,
    })
    
    if (habit) {
      // Record creation event
      await recordHabitEvent(habit.id, 'created', new Date().toISOString().slice(0, 10))
      toast({ title: 'Added to Habits!', description: `${section.title} is now in your Habit Tracker.` })
    } else {
      toast({ title: 'Failed to add', description: 'Could not add to habits.', variant: 'destructive' })
    }
  };

  const handleAddToHabits = (section: typeof toolboxSections[0]) => {
    setFrequencyModal({ open: true, section });
    setSelectedFrequency('daily');
    setCustomDays([]);
  };

  const confirmAddHabit = async () => {
    const section = frequencyModal.section;
    const habit = await dbCreateHabit({
      name: section.title,
      description: section.description,
      icon: '🛠️',
      color: 'bg-blue-500',
      frequency: selectedFrequency,
      customDays: selectedFrequency === 'custom_days' ? customDays : [],
      target_count: 1,
    })
    
    if (habit) {
      // Record creation event
      await recordHabitEvent(habit.id, 'created', new Date().toISOString().slice(0, 10))
      toast({ title: 'Added to Habits!', description: `${section.title} is now in your Habit Tracker.` })
      setFrequencyModal({ open: false, section: null });
    } else {
      toast({ title: 'Failed to add', description: 'Could not add to habits.', variant: 'destructive' })
    }
  };

  const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const toggleCustomDay = (day: number) => {
    setCustomDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  return (
    <div className="p-4 space-y-6">
      <h2 className="text-2xl font-bold mb-4 text-primary">Toolbox</h2>
      {/* Subject Filter */}
      <div className="flex flex-wrap gap-2 mb-4">
        {radarSubjects.map(subject => (
          <button
            key={subject}
            className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors duration-150 ${
              selectedSubjects.includes(subject)
                ? 'bg-primary text-white border-primary'
                : 'bg-white/80 text-gray-800 border-gray-300 hover:bg-primary/10'
            }`}
            onClick={() => toggleSubject(subject)}
            type="button"
          >
            {subject}
          </button>
        ))}
        {selectedSubjects.length > 0 && (
          <button
            className="ml-2 px-3 py-1 rounded-full border text-xs font-medium bg-gray-200 text-gray-700 border-gray-300 hover:bg-gray-300"
            onClick={() => setSelectedSubjects([])}
            type="button"
          >
            Clear
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSections.map((section, idx) => (
          <Dialog key={section.title} open={openIndex === idx} onOpenChange={open => setOpenIndex(open ? idx : null)}>
            <DialogTrigger asChild>
              <div
                className="cursor-pointer rounded-2xl bg-white/90 shadow-md border border-gray-200 p-5 flex flex-col gap-3 transition-transform hover:-translate-y-1 hover:shadow-lg relative min-h-[220px]"
                onClick={() => setOpenIndex(idx)}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{section.title}</h3>
                  <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600 font-medium">
                    {section.recommendedFrequency.replace('-', ' ')}
                  </span>
                </div>
                <p className="text-sm text-gray-700 mb-1 line-clamp-2">{section.description}</p>
                <div className="flex flex-wrap gap-2 mt-auto">
                  {section.skillEmphasis.map((skill, i) => (
                    <span
                      key={skill}
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${badgeColors[i % badgeColors.length]}`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="flex justify-between items-end mt-4 gap-2">
                  <span className="text-xs text-gray-500">{section.duration}</span>
                  <button
                    className="px-3 py-1 rounded bg-primary text-white text-xs font-semibold shadow hover:bg-primary/90 transition-colors"
                    type="button"
                  >
                    More Info
                  </button>
                  <button
                    className="px-3 py-1 rounded bg-green-500 text-white text-xs font-semibold shadow hover:bg-green-600 transition-colors"
                    type="button"
                    onClick={e => { e.stopPropagation(); handleAddToHabits(section); }}
                  >
                    Add to Habits
                  </button>

                </div>
              </div>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>{section.title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <span className="block font-semibold mb-1">Description:</span>
                  <div className="text-gray-700">{section.description}</div>
                </div>
                <div>
                  <span className="block font-semibold mb-1">Explanation:</span>
                  <div className="text-gray-700 italic">No explanation provided.</div>
                </div>
                <div><span className="font-semibold">Objective:</span> {section.objective}</div>
                <div><span className="font-semibold">Duration:</span> {section.duration}</div>
                <div><span className="font-semibold">Recommended Frequency:</span> {section.recommendedFrequency}</div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {section.skillEmphasis.map((skill, i) => (
                    <span
                      key={skill}
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${badgeColors[i % badgeColors.length]}`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ))}
        {filteredSections.length === 0 && (
          <div className="text-center text-gray-500 py-8 col-span-full">No tools match the selected subject(s).</div>
        )}
      </div>
      <FrequencyDialog open={frequencyModal.open} onOpenChange={open => setFrequencyModal({ open, section: open ? frequencyModal.section : null })}>
        <FrequencyDialogContent className="max-w-md">
          <FrequencyDialogHeader>
            <FrequencyDialogTitle>Choose Frequency</FrequencyDialogTitle>
          </FrequencyDialogHeader>
          <div className="flex flex-wrap gap-2 mb-2">
            <button type="button" className={`px-3 py-1 rounded-full border text-xs font-medium ${selectedFrequency === 'daily' ? 'bg-primary text-white border-primary' : ''}`} onClick={() => setSelectedFrequency('daily')}>Daily</button>
            <button type="button" className={`px-3 py-1 rounded-full border text-xs font-medium ${selectedFrequency === 'twice_a_day' ? 'bg-primary text-white border-primary' : ''}`} onClick={() => setSelectedFrequency('twice_a_day')}>2x a Day</button>
            <button type="button" className={`px-3 py-1 rounded-full border text-xs font-medium ${selectedFrequency === 'twice_a_week' ? 'bg-primary text-white border-primary' : ''}`} onClick={() => setSelectedFrequency('twice_a_week')}>2x a Week</button>
            <button type="button" className={`px-3 py-1 rounded-full border text-xs font-medium ${selectedFrequency === 'thrice_a_week' ? 'bg-primary text-white border-primary' : ''}`} onClick={() => setSelectedFrequency('thrice_a_week')}>3x a Week</button>
            <button type="button" className={`px-3 py-1 rounded-full border text-xs font-medium ${selectedFrequency === 'on_demand' ? 'bg-primary text-white border-primary' : ''}`} onClick={() => setSelectedFrequency('on_demand')}>On Demand</button>
            <button type="button" className={`px-3 py-1 rounded-full border text-xs font-medium ${selectedFrequency === 'custom_days' ? 'bg-primary text-white border-primary' : ''}`} onClick={() => setSelectedFrequency('custom_days')}>Custom Days</button>
          </div>
          {selectedFrequency === 'custom_days' && (
            <div className="flex gap-2 mb-2">
              {daysOfWeek.map((d, i) => (
                <button
                  key={i}
                  type="button"
                  className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold ${customDays.includes(i) ? 'bg-primary text-white border-primary' : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-primary/10'}`}
                  onClick={() => toggleCustomDay(i)}
                >
                  {d}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2 mt-4">
            <button className="flex-1 px-3 py-2 rounded bg-gray-200 text-gray-700" onClick={() => setFrequencyModal({ open: false, section: null })}>Cancel</button>
            <button className="flex-1 px-3 py-2 rounded bg-primary text-white" onClick={confirmAddHabit}>Add Habit</button>
          </div>
        </FrequencyDialogContent>
      </FrequencyDialog>
    </div>
  );
} 