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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Plus, Save, X, Loader2 } from 'lucide-react';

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

// Database-driven toolbox interface
interface ToolboxItem {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  content: string | null;
  video_url: string | null;
  download_url: string | null;
  author: string | null;
  tags: string[] | null;
  is_premium: boolean | null;
  rating: number | null;
  downloads: number | null;
  created_at: string | null;
  updated_at: string | null;
}

export default function Toolbox() {
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [frequencyModal, setFrequencyModal] = useState<{ open: boolean, section: any | null }>({ open: false, section: null });
  const [selectedFrequency, setSelectedFrequency] = useState<HabitFrequency>('daily');
  const [customDays, setCustomDays] = useState<number[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  
  // Database-driven state
  const [toolboxItems, setToolboxItems] = useState<ToolboxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Admin/Teacher toolbox creation state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newToolboxItem, setNewToolboxItem] = useState({
    title: '',
    description: '',
    objective: '',
    duration: '',
    recommendedFrequency: 'daily',
    skillEmphasis: [] as string[],
    category: '',
    content: '',
    videoUrl: '',
    downloadUrl: '',
    tags: [] as string[]
  });
  const [currentUserRole, setCurrentUserRole] = useState<string>('free_user');
  const [currentUserName, setCurrentUserName] = useState<string>('');
  const [isUserAdmin, setIsUserAdmin] = useState(false);
  const [isUserTeacher, setIsUserTeacher] = useState(false);

  // Load toolbox items from database
  const loadToolboxItems = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('toolbox_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading toolbox items:', error);
        setError('Failed to load toolbox items');
        return;
      }

      setToolboxItems(data || []);
    } catch (err) {
      console.error('Error loading toolbox items:', err);
      setError('Failed to load toolbox items');
    } finally {
      setLoading(false);
    }
  };

  // Get current user ID and role
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        console.log('🔍 Current user:', user);
        
        if (user) {
          setCurrentUserId(user.id);
          
          // Get user role from user_roles table
          const { data: roleData, error: roleError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', user.id)
            .single();
          
          console.log('🔍 Role data:', roleData, 'Error:', roleError);
          
          const role = roleData?.role || 'free_user';
          setCurrentUserRole(role);
          setIsUserAdmin(role === 'admin');
          setIsUserTeacher(role === 'teacher');
          
          console.log('🔍 User role set:', { role, isAdmin: role === 'admin', isTeacher: role === 'teacher' });
          
          // Get user name from profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', user.id)
            .single();
          
          setCurrentUserName(profile?.full_name || user.email || 'Unknown User');
        } else {
          console.log('🔍 No user found');
        }
      } catch (err) {
        console.error('Error getting current user:', err);
        setCurrentUserRole('free_user');
        setIsUserAdmin(false);
        setIsUserTeacher(false);
      }
    };
    
    getCurrentUser();
    loadToolboxItems();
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

  // Filter toolbox items based on selected subjects
  const filteredToolboxItems = selectedSubjects.length === 0
    ? toolboxItems
    : toolboxItems.filter(item =>
        item.tags && item.tags.some((tag: string) => selectedSubjects.includes(tag))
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

  const handleAddToHabits = (item: ToolboxItem) => {
    setFrequencyModal({ open: true, section: item });
    setSelectedFrequency('daily');
    setCustomDays([]);
  };

  const confirmAddHabit = async () => {
    const item = frequencyModal.section;
    const habit = await dbCreateHabit({
      name: item.title,
      description: item.description || '',
      icon: '🛠️',
      color: 'bg-blue-500',
      frequency: selectedFrequency,
      customDays: selectedFrequency === 'custom_days' ? customDays : [],
      target_count: 1,
    })
    
    if (habit) {
      // Record creation event
      await recordHabitEvent(habit.id, 'created', new Date().toISOString().slice(0, 10))
      toast({ title: 'Added to Habits!', description: `${item.title} is now in your Habit Tracker.` })
      setFrequencyModal({ open: false, section: null });
    } else {
      toast({ title: 'Failed to add', description: 'Could not add to habits.', variant: 'destructive' })
    }
  };

  const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const toggleCustomDay = (day: number) => {
    setCustomDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  // Create new toolbox item (Admin/Teacher only)
  const createToolboxItem = async () => {
    if (!currentUserId) {
      toast({ title: 'Error', description: 'User not authenticated', variant: 'destructive' });
      return;
    }

    if (!newToolboxItem.title.trim()) {
      toast({ title: 'Error', description: 'Title is required', variant: 'destructive' });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('toolbox_items')
        .insert([{
          title: newToolboxItem.title,
          description: newToolboxItem.description,
          category: newToolboxItem.category,
          content: newToolboxItem.content,
          video_url: newToolboxItem.videoUrl,
          download_url: newToolboxItem.downloadUrl,
          author: currentUserName,
          tags: newToolboxItem.tags,
          is_premium: false,
          rating: 0,
          downloads: 0
        }])
        .select()
        .single();

      if (error) {
        console.error('Error creating toolbox item:', error);
        toast({ title: 'Error', description: 'Failed to create toolbox item', variant: 'destructive' });
        return;
      }

      toast({ 
        title: 'Success!', 
        description: `Toolbox item "${newToolboxItem.title}" created successfully` 
      });

      // Reset form
      setNewToolboxItem({
        title: '',
        description: '',
        objective: '',
        duration: '',
        recommendedFrequency: 'daily',
        skillEmphasis: [],
        category: '',
        content: '',
        videoUrl: '',
        downloadUrl: '',
        tags: []
      });
      setShowCreateModal(false);
      
      // Reload toolbox items
      await loadToolboxItems();

    } catch (error) {
      console.error('Error creating toolbox item:', error);
      toast({ title: 'Error', description: 'Failed to create toolbox item', variant: 'destructive' });
    }
  };

  // Add skill emphasis tag
  const addSkillEmphasis = (skill: string) => {
    if (!newToolboxItem.skillEmphasis.includes(skill)) {
      setNewToolboxItem(prev => ({
        ...prev,
        skillEmphasis: [...prev.skillEmphasis, skill]
      }));
    }
  };

  // Remove skill emphasis tag
  const removeSkillEmphasis = (skill: string) => {
    setNewToolboxItem(prev => ({
      ...prev,
      skillEmphasis: prev.skillEmphasis.filter(s => s !== skill)
    }));
  };

  // Add tag
  const addTag = (tag: string) => {
    if (tag.trim() && !newToolboxItem.tags.includes(tag.trim())) {
      setNewToolboxItem(prev => ({
        ...prev,
        tags: [...prev.tags, tag.trim()]
      }));
    }
  };

  // Remove tag
  const removeTag = (tag: string) => {
    setNewToolboxItem(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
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
      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-gray-600">Loading toolbox items...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-8 text-red-500">
          <p>{error}</p>
          <Button 
            onClick={loadToolboxItems} 
            variant="outline" 
            className="mt-2"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Toolbox Items Grid */}
      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredToolboxItems.map((item, idx) => (
            <Dialog key={item.id} open={openIndex === idx} onOpenChange={open => setOpenIndex(open ? idx : null)}>
              <DialogTrigger asChild>
                <div
                  className="cursor-pointer rounded-2xl bg-white/90 shadow-md border border-gray-200 p-5 flex flex-col gap-3 transition-transform hover:-translate-y-1 hover:shadow-lg relative min-h-[220px]"
                  onClick={() => setOpenIndex(idx)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{item.title}</h3>
                    <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600 font-medium">
                      {item.category || 'General'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-1 line-clamp-2">
                    {item.description || 'No description available'}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {item.tags && item.tags.slice(0, 3).map((tag, i) => (
                      <span
                        key={tag}
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${badgeColors[i % badgeColors.length]}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex justify-between items-end mt-4 gap-2">
                    <span className="text-xs text-gray-500">
                      {item.author || 'Unknown Author'}
                    </span>
                    <button
                      className="px-3 py-1 rounded bg-primary text-white text-xs font-semibold shadow hover:bg-primary/90 transition-colors"
                      type="button"
                    >
                      More Info
                    </button>
                    <button
                      className="px-3 py-1 rounded bg-green-500 text-white text-xs font-semibold shadow hover:bg-green-600 transition-colors"
                      type="button"
                      onClick={e => { e.stopPropagation(); handleAddToHabits(item); }}
                    >
                      Add to Habits
                    </button>
                  </div>
                </div>
              </DialogTrigger>
              <DialogContent className="max-w-3xl">
                <DialogHeader>
                  <DialogTitle>{item.title}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  <div>
                    <span className="block font-semibold mb-1">Description:</span>
                    <div className="text-gray-700">{item.description || 'No description available'}</div>
                  </div>
                  <div>
                    <span className="block font-semibold mb-1">Content:</span>
                    <div className="text-gray-700">{item.content || 'No content available'}</div>
                  </div>
                  <div><span className="font-semibold">Category:</span> {item.category || 'General'}</div>
                  <div><span className="font-semibold">Author:</span> {item.author || 'Unknown'}</div>
                  {item.video_url && (
                    <div><span className="font-semibold">Video:</span> <a href={item.video_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Watch Video</a></div>
                  )}
                  {item.download_url && (
                    <div><span className="font-semibold">Download:</span> <a href={item.download_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Download</a></div>
                  )}
                  <div className="flex flex-wrap gap-2 mt-2">
                    {item.tags && item.tags.map((tag, i) => (
                      <span
                        key={tag}
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${badgeColors[i % badgeColors.length]}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          ))}
          {filteredToolboxItems.length === 0 && !loading && (
            <div className="text-center text-gray-500 py-8 col-span-full">
              {toolboxItems.length === 0 ? 'No toolbox items available.' : 'No tools match the selected subject(s).'}
            </div>
          )}
        </div>
      )}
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

      {/* Admin/Teacher Create Toolbox Item Button */}
      {/* Temporarily show for all users for testing */}
      {currentUserId && (
        <div className="fixed bottom-6 right-6 z-50">
          <Button
            onClick={() => {
              console.log('🔍 + Button clicked!');
              console.log('🔍 Current state:', { 
                currentUserId, 
                isUserAdmin, 
                isUserTeacher, 
                currentUserRole,
                showCreateModal 
              });
              setShowCreateModal(true);
            }}
            className="w-14 h-14 rounded-full bg-primary hover:bg-primary/90 shadow-lg"
            size="icon"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>
      )}
      
      {/* Debug info */}
      <div className="fixed top-4 right-4 z-50 bg-black text-white p-2 text-xs rounded">
        <div>User: {currentUserId ? 'Yes' : 'No'}</div>
        <div>Admin: {isUserAdmin ? 'Yes' : 'No'}</div>
        <div>Teacher: {isUserTeacher ? 'Yes' : 'No'}</div>
        <div>Role: {currentUserRole}</div>
        <div>Modal: {showCreateModal ? 'Open' : 'Closed'}</div>
        <button 
          onClick={async () => {
            if (currentUserId) {
              try {
                const { error } = await supabase
                  .from('user_roles')
                  .upsert([{ user_id: currentUserId, role: 'admin' }]);
                
                if (error) {
                  console.error('Error setting admin role:', error);
                } else {
                  console.log('✅ Admin role set successfully');
                  setIsUserAdmin(true);
                  setCurrentUserRole('admin');
                }
              } catch (err) {
                console.error('Error:', err);
              }
            }
          }}
          className="mt-2 px-2 py-1 bg-green-600 text-white rounded text-xs"
        >
          Make Admin
        </button>
      </div>

      {/* Create Toolbox Item Modal */}
      <Dialog open={showCreateModal} onOpenChange={(open) => {
        console.log('🔍 Modal state changing:', open);
        setShowCreateModal(open);
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Toolbox Item</DialogTitle>
            <DialogDescription>
              Create a new toolbox item for the community. This will be visible to all users.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Title */}
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={newToolboxItem.title}
                onChange={(e) => setNewToolboxItem(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter toolbox item title"
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={newToolboxItem.description}
                onChange={(e) => setNewToolboxItem(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe what this toolbox item does"
                rows={3}
              />
            </div>

            {/* Objective */}
            <div>
              <Label htmlFor="objective">Objective</Label>
              <Textarea
                id="objective"
                value={newToolboxItem.objective}
                onChange={(e) => setNewToolboxItem(prev => ({ ...prev, objective: e.target.value }))}
                placeholder="What is the goal of this toolbox item?"
                rows={2}
              />
            </div>

            {/* Duration */}
            <div>
              <Label htmlFor="duration">Duration</Label>
              <Input
                id="duration"
                value={newToolboxItem.duration}
                onChange={(e) => setNewToolboxItem(prev => ({ ...prev, duration: e.target.value }))}
                placeholder="e.g., 5-10 min, 30 min, 1 hour"
              />
            </div>

            {/* Category */}
            <div>
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                value={newToolboxItem.category}
                onChange={(e) => setNewToolboxItem(prev => ({ ...prev, category: e.target.value }))}
                placeholder="e.g., Meditation, Exercise, Learning"
              />
            </div>

            {/* Content */}
            <div>
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={newToolboxItem.content}
                onChange={(e) => setNewToolboxItem(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Detailed content or instructions"
                rows={4}
              />
            </div>

            {/* Video URL */}
            <div>
              <Label htmlFor="videoUrl">Video URL</Label>
              <Input
                id="videoUrl"
                value={newToolboxItem.videoUrl}
                onChange={(e) => setNewToolboxItem(prev => ({ ...prev, videoUrl: e.target.value }))}
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>

            {/* Download URL */}
            <div>
              <Label htmlFor="downloadUrl">Download URL</Label>
              <Input
                id="downloadUrl"
                value={newToolboxItem.downloadUrl}
                onChange={(e) => setNewToolboxItem(prev => ({ ...prev, downloadUrl: e.target.value }))}
                placeholder="https://example.com/download"
              />
            </div>

            {/* Skill Emphasis */}
            <div>
              <Label>Skill Emphasis</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {newToolboxItem.skillEmphasis.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {skill}
                    <button
                      onClick={() => removeSkillEmphasis(skill)}
                      className="hover:bg-blue-200 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {radarSubjects.slice(0, 10).map((skill) => (
                  <button
                    key={skill}
                    onClick={() => addSkillEmphasis(skill)}
                    className="px-2 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100"
                    disabled={newToolboxItem.skillEmphasis.includes(skill)}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {newToolboxItem.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                  >
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      className="hover:bg-green-200 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <Input
                placeholder="Add tags (press Enter to add)"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    addTag(e.currentTarget.value);
                    e.currentTarget.value = '';
                  }
                }}
              />
            </div>

            {/* Author Info */}
            <div className="text-sm text-gray-600">
              <p><strong>Author:</strong> {currentUserName}</p>
              <p><strong>Role:</strong> {currentUserRole}</p>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button
              variant="outline"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={createToolboxItem}
              disabled={!newToolboxItem.title.trim()}
            >
              <Save className="h-4 w-4 mr-2" />
              Create Toolbox Item
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
} 