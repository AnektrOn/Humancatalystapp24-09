import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Plus, X, Save, Loader2 } from 'lucide-react';

interface Skill {
  id: string;
  name: string;
  display_name: string;
  master_stat_id: string;
}

interface MasterStat {
  id: string;
  name: string;
  display_name: string;
}

interface ToolboxItem {
  id: string;
  title: string;
  description: string;
  objective: string;
  duration: string;
  recommended_frequency: string;
  created_at: string;
}

interface SkillReward {
  skill_id: string;
  skill_name: string;
  skill_points: number;
}

export const AdminToolboxCreator: React.FC = () => {
  const [toolboxItems, setToolboxItems] = useState<ToolboxItem[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [masterStats, setMasterStats] = useState<MasterStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    objective: '',
    duration: '',
    recommended_frequency: 'daily'
  });

  const [selectedSkills, setSelectedSkills] = useState<SkillReward[]>([]);
  const [newSkill, setNewSkill] = useState({
    skill_id: '',
    skill_points: 1
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load existing toolbox items
      const { data: toolboxData, error: toolboxError } = await supabase
        .from('toolbox_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (toolboxError) throw toolboxError;
      setToolboxItems(toolboxData || []);

      // Load skills
      const { data: skillsData, error: skillsError } = await supabase
        .from('skills')
        .select('*, master_stat:master_stats(*)')
        .order('display_name');

      if (skillsError) throw skillsError;
      setSkills(skillsData || []);

      // Load master stats
      const { data: masterStatsData, error: masterStatsError } = await supabase
        .from('master_stats')
        .select('*')
        .order('display_name');

      if (masterStatsError) throw masterStatsError;
      setMasterStats(masterStatsData || []);

    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const addSkillToSelection = () => {
    if (!newSkill.skill_id || newSkill.skill_points <= 0) {
      toast({
        title: "Error",
        description: "Please select a skill and enter valid skill points",
        variant: "destructive"
      });
      return;
    }

    const skill = skills.find(s => s.id === newSkill.skill_id);
    if (!skill) return;

    const isAlreadySelected = selectedSkills.some(s => s.skill_id === newSkill.skill_id);
    if (isAlreadySelected) {
      toast({
        title: "Error",
        description: "This skill is already selected",
        variant: "destructive"
      });
      return;
    }

    setSelectedSkills([...selectedSkills, {
      skill_id: newSkill.skill_id,
      skill_name: skill.display_name,
      skill_points: newSkill.skill_points
    }]);

    setNewSkill({ skill_id: '', skill_points: 1 });
  };

  const removeSkillFromSelection = (skillId: string) => {
    setSelectedSkills(selectedSkills.filter(s => s.skill_id !== skillId));
  };

  const createToolboxItem = async () => {
    if (!formData.title || !formData.description || selectedSkills.length === 0) {
      toast({
        title: "Error",
        description: "Please fill in all required fields and select at least one skill",
        variant: "destructive"
      });
      return;
    }

    try {
      setSaving(true);

      // Create toolbox item
      const { data: toolboxItem, error: toolboxError } = await supabase
        .from('toolbox_items')
        .insert([{
          title: formData.title,
          description: formData.description,
          objective: formData.objective,
          duration: formData.duration,
          recommended_frequency: formData.recommended_frequency
        }])
        .select()
        .single();

      if (toolboxError) throw toolboxError;

      // Create skill rewards
      const skillRewards = selectedSkills.map(skill => ({
        activity_type: 'toolbox_item',
        activity_id: toolboxItem.id,
        skill_id: skill.skill_id,
        xp_reward: skill.skill_points * 1.5, // XP is 1.5x skill points
        skill_value_increase: skill.skill_points
      }));

      const { error: rewardsError } = await supabase
        .from('skill_rewards')
        .insert(skillRewards);

      if (rewardsError) throw rewardsError;

      // Also create habit_pattern rewards (for when added as habits)
      const habitPatternRewards = selectedSkills.map(skill => ({
        activity_type: 'habit_pattern',
        activity_id: formData.title.toLowerCase().replace(/\s+/g, '_'),
        skill_id: skill.skill_id,
        xp_reward: skill.skill_points * 1.5,
        skill_value_increase: skill.skill_points
      }));

      const { error: habitRewardsError } = await supabase
        .from('skill_rewards')
        .insert(habitPatternRewards);

      if (habitRewardsError) throw habitRewardsError;

      toast({
        title: "Success",
        description: "Toolbox item created successfully",
      });

      // Reset form
      setFormData({
        title: '',
        description: '',
        objective: '',
        duration: '',
        recommended_frequency: 'daily'
      });
      setSelectedSkills([]);

      // Reload data
      loadData();

    } catch (error) {
      console.error('Error creating toolbox item:', error);
      toast({
        title: "Error",
        description: "Failed to create toolbox item",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const deleteToolboxItem = async (itemId: string) => {
    if (!confirm('Are you sure you want to delete this toolbox item? This will also remove all associated skill rewards.')) {
      return;
    }

    try {
      // Delete skill rewards first
      const { error: rewardsError } = await supabase
        .from('skill_rewards')
        .delete()
        .eq('activity_id', itemId);

      if (rewardsError) throw rewardsError;

      // Delete toolbox item
      const { error: itemError } = await supabase
        .from('toolbox_items')
        .delete()
        .eq('id', itemId);

      if (itemError) throw itemError;

      toast({
        title: "Success",
        description: "Toolbox item deleted successfully",
      });

      loadData();

    } catch (error) {
      console.error('Error deleting toolbox item:', error);
      toast({
        title: "Error",
        description: "Failed to delete toolbox item",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Create Toolbox Items</h2>
        <Badge variant="secondary">{toolboxItems.length} items</Badge>
      </div>

      {/* Create New Toolbox Item */}
      <Card>
        <CardHeader>
          <CardTitle>Create New Toolbox Item</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Prana Pulse"
              />
            </div>
            <div>
              <Label htmlFor="duration">Duration</Label>
              <Input
                id="duration"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                placeholder="e.g., 5-15 min"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe what this toolbox item does..."
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="objective">Objective</Label>
            <Textarea
              id="objective"
              value={formData.objective}
              onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
              placeholder="What is the goal of this activity?"
              rows={2}
            />
          </div>

          <div>
            <Label htmlFor="frequency">Recommended Frequency</Label>
            <Select
              value={formData.recommended_frequency}
              onValueChange={(value) => setFormData({ ...formData, recommended_frequency: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="bi-weekly">Bi-weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="on-demand">On-demand</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Skill Selection */}
          <div className="space-y-4">
            <Label>Skills & Points *</Label>
            
            {/* Add Skill */}
            <div className="flex gap-2">
              <Select
                value={newSkill.skill_id}
                onValueChange={(value) => setNewSkill({ ...newSkill, skill_id: value })}
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select a skill" />
                </SelectTrigger>
                <SelectContent>
                  {skills.map((skill) => (
                    <SelectItem key={skill.id} value={skill.id}>
                      {skill.display_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="number"
                min="1"
                max="100"
                value={newSkill.skill_points}
                onChange={(e) => setNewSkill({ ...newSkill, skill_points: parseInt(e.target.value) || 1 })}
                className="w-24"
                placeholder="Points"
              />
              <Button onClick={addSkillToSelection} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* Selected Skills */}
            {selectedSkills.length > 0 && (
              <div className="space-y-2">
                <Label>Selected Skills:</Label>
                <div className="flex flex-wrap gap-2">
                  {selectedSkills.map((skill) => (
                    <Badge key={skill.skill_id} variant="secondary" className="flex items-center gap-1">
                      {skill.skill_name} (+{skill.skill_points})
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSkillFromSelection(skill.skill_id)}
                        className="h-4 w-4 p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Button 
            onClick={createToolboxItem} 
            disabled={saving || !formData.title || !formData.description || selectedSkills.length === 0}
            className="w-full"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Create Toolbox Item
          </Button>
        </CardContent>
      </Card>

      {/* Existing Toolbox Items */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Toolbox Items</CardTitle>
        </CardHeader>
        <CardContent>
          {toolboxItems.length === 0 ? (
            <Alert>
              <AlertDescription>No toolbox items created yet.</AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-4">
              {toolboxItems.map((item) => (
                <div key={item.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                      {item.objective && (
                        <p className="text-sm text-gray-500 mt-1">Objective: {item.objective}</p>
                      )}
                      <div className="flex gap-4 mt-2 text-sm text-gray-500">
                        <span>Duration: {item.duration}</span>
                        <span>Frequency: {item.recommended_frequency}</span>
                      </div>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteToolboxItem(item.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}; 