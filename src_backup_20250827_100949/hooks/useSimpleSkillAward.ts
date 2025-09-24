import { useCallback } from 'react';
import { SkillsServiceRebuilt } from '@/services/skillsServiceRebuilt';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const useSimpleSkillAward = () => {
  const { toast } = useToast();

  const awardSkillsForActivity = useCallback(async (
    activityName: string,
    activityType: 'habit_pattern' | 'toolbox_item' = 'habit_pattern'
  ): Promise<boolean> => {
    try {
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('❌ No authenticated user found');
        return false;
      }

      console.log('🎯 AWARDING SKILLS:', {
        activityName,
        activityType,
        userId: user.id,
        timestamp: new Date().toISOString()
      });

      // Map activity names to database patterns
      let activityId = activityName.toLowerCase();
      
      // Specific mappings for known activities
      const activityMappings: Record<string, string> = {
        // Habits
        'morning meditation': 'prana_pulse',
        '10 minute meditation': 'prana_pulse', 
        '10 minute...': 'prana_pulse',
        'inner voyage': 'inner_voyage',
        'inner voy...': 'inner_voyage',
        'prana pulse': 'prana_pulse',
        'prana pul...': 'prana_pulse',
        'elixir lab': 'elixir_lab',
        'movement practice': 'movement',
        'breathwork': 'breathwork',
        'ritual practice': 'spark_rituals',
        'spark ritual': 'spark_rituals',
        'spark rit...': 'spark_rituals',
        'spark rituals': 'spark_rituals',
        'drink water': 'nutrition',
        'drink 8 glasses of water': 'nutrition',
        'drink 8 g...': 'nutrition',
        'journaling': 'journaling',
        'gratitude practice': 'gratitude',
        'reading': 'reading',
        'exercise': 'exercise',
        'sleep routine': 'sleep',
        
        // Toolbox items (if needed)
        'mindful breathing': 'mindful_breathing',
        'body scan': 'body_scan',
        'loving kindness': 'loving_kindness',
        'visualization': 'visualization'
      };

      console.log('🔍 ORIGINAL ACTIVITY:', activityName, '→ LOWERCASE:', activityId);
      
      // Check for exact match first
      if (activityMappings[activityId]) {
        console.log('✅ EXACT MATCH FOUND:', activityId, '→', activityMappings[activityId]);
        activityId = activityMappings[activityId];
      } else {
        console.log('🔍 NO EXACT MATCH, TRYING PATTERN MATCHING...');
        // Fall back to pattern matching
        if (activityId.includes('inner voyage')) {
          activityId = 'inner_voyage';
        } else if (activityId.includes('meditation')) {
          activityId = 'prana_pulse';
        } else if (activityId.includes('prana') || activityId.includes('breath')) {
          activityId = 'prana_pulse';
        } else if (activityId.includes('elixir') || activityId.includes('lab')) {
          activityId = 'elixir_lab';
        } else if (activityId.includes('movement') || activityId.includes('exercise')) {
          activityId = 'movement';
        } else if (activityId.includes('water') || activityId.includes('drink')) {
          // Map to prana_pulse since no nutrition rewards exist in database
          activityId = 'prana_pulse';
        } else if (activityId.includes('spark') || activityId.includes('ritual')) {
          activityId = 'spark_rituals';
        } else if (activityId.includes('journal')) {
          activityId = 'journaling';
        } else if (activityId.includes('gratitude')) {
          activityId = 'gratitude';
        } else {
          // Default to prana_pulse for unmapped activities
          activityId = 'prana_pulse';
        }
      }

      console.log('🔄 MAPPED ACTIVITY:', {
        original: activityName,
        mapped: activityId,
        type: activityType,
        userId: user.id
      });

      console.log('🎯 CALLING SKILLS SERVICE with:', {
        userId: user.id,
        activityType,
        activityId
      });

      // Award XP using the rebuilt service
      const success = await SkillsServiceRebuilt.awardActivityXP(
        user.id,
        activityType,
        activityId
      );

      console.log('🎯 SKILLS SERVICE RESULT:', success);

      if (success) {
        console.log('✅ SKILLS AWARDED SUCCESSFULLY');
        toast({
          title: "Skills Updated! 🎉",
          description: `Completed "${activityName}" - check your profile to see your progress!`,
          duration: 3000,
        });
        return true;
      } else {
        console.log('❌ FAILED TO AWARD SKILLS');
        return false;
      }

    } catch (error) {
      console.error('💥 ERROR AWARDING SKILLS:', error);
      toast({
        title: "Error",
        description: "Failed to update skill progress",
        variant: "destructive",
      });
      return false;
    }
  }, [toast]);

  return { awardSkillsForActivity };
};
