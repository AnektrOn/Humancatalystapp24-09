import { supabase } from '@/integrations/supabase/client';

export interface UserFragment {
  fragment_type: string;
  quantity: number;
  last_earned: string;
  display_name: string;
  description: string;
  icon: string;
}

export interface FragmentReward {
  type: string;
  quantity: number;
}

export interface LessonCompletionResult {
  xp_awarded: number;
  fragments_awarded: FragmentReward[];
}

/**
 * Service for managing data fragments in the application
 */
export class FragmentService {
  /**
   * Get all fragments collected by the current user
   */
  static async getUserFragments(): Promise<UserFragment[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase.rpc('get_user_fragments', {
      user_uuid: user.id
    });

    if (error) {
      console.error('Error fetching user fragments:', error);
      throw error;
    }

    return data || [];
  }

  /**
   * Award fragments for completing an activity
   */
  static async awardFragments(
    activityType: 'lesson' | 'quiz' | 'video_post',
    schoolLevel: 'ignition' | 'insight' | 'transformation' | 'godhood'
  ): Promise<FragmentReward[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase.rpc('award_data_fragments', {
      user_uuid: user.id,
      activity_type: activityType,
      activity_school: schoolLevel
    });

    if (error) {
      console.error('Error awarding fragments:', error);
      throw error;
    }

    return (data || []).map((fragment: any) => ({
      type: fragment.fragment_type,
      quantity: fragment.quantity
    }));
  }

  /**
   * Complete a lesson with both XP and fragment rewards
   */
  static async completeLessonWithFragments(
    lessonId: string,
    schoolLevel: 'ignition' | 'insight' | 'transformation' | 'godhood'
  ): Promise<LessonCompletionResult> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase.rpc('complete_lesson_with_fragments', {
      user_uuid: user.id,
      lesson_uuid: lessonId,
      school_level: schoolLevel
    });

    if (error) {
      console.error('Error completing lesson with fragments:', error);
      throw error;
    }

    if (!data || data.length === 0) {
      return { xp_awarded: 0, fragments_awarded: [] };
    }

    const result = data[0];
    const fragmentsData = result.fragments_awarded || [];
    
    return {
      xp_awarded: result.xp_awarded || 0,
      fragments_awarded: Array.isArray(fragmentsData) ? fragmentsData : []
    };
  }

  /**
   * Get fragment statistics for a user
   */
  static async getFragmentStats(): Promise<{
    totalFragments: number;
    uniqueTypes: number;
    mostRecentType: string | null;
    fragmentsByType: Record<string, number>;
  }> {
    const fragments = await this.getUserFragments();
    
    const fragmentsByType = fragments.reduce((acc, fragment) => {
      acc[fragment.fragment_type] = fragment.quantity;
      return acc;
    }, {} as Record<string, number>);

    const totalFragments = fragments.reduce((sum, fragment) => sum + fragment.quantity, 0);
    
    const mostRecent = fragments.length > 0 
      ? fragments.sort((a, b) => new Date(b.last_earned).getTime() - new Date(a.last_earned).getTime())[0]
      : null;

    return {
      totalFragments,
      uniqueTypes: fragments.length,
      mostRecentType: mostRecent?.fragment_type || null,
      fragmentsByType
    };
  }

  /**
   * Check if user has specific fragment types and quantities
   */
  static async hasFragments(requirements: Record<string, number>): Promise<boolean> {
    const fragments = await this.getUserFragments();
    const fragmentMap = fragments.reduce((acc, fragment) => {
      acc[fragment.fragment_type] = fragment.quantity;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(requirements).every(([type, requiredQuantity]) => {
      return (fragmentMap[type] || 0) >= requiredQuantity;
    });
  }

  /**
   * Consume fragments (for crafting or upgrades)
   */
  static async consumeFragments(consumption: Record<string, number>): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Check if user has enough fragments
    const hasEnough = await this.hasFragments(consumption);
    if (!hasEnough) {
      throw new Error('Insufficient fragments');
    }

    // Consume each fragment type
    for (const [fragmentType, quantity] of Object.entries(consumption)) {
      const { error } = await supabase
        .from('user_fragments')
        .update({
          quantity: supabase.sql`quantity - ${quantity}`,
          last_earned: new Date().toISOString()
        })
        .eq('user_id', user.id)
        .eq('fragment_type', fragmentType);

      if (error) {
        console.error(`Error consuming ${fragmentType}:`, error);
        throw error;
      }
    }

    return true;
  }

  /**
   * Get display information for a fragment type
   */
  static getFragmentDisplayInfo(fragmentType: string) {
    const fragmentInfo: Record<string, {
      displayName: string;
      icon: string;
      description: string;
      rarity: 'common' | 'uncommon' | 'rare' | 'epic';
      color: string;
    }> = {
      'SPARK_FRAGMENT': {
        displayName: 'Spark Fragment',
        icon: '⚡',
        description: 'Raw energy from the Ignition realm, crackling with potential',
        rarity: 'common',
        color: 'orange'
      },
      'INSIGHT_FRAGMENT': {
        displayName: 'Insight Fragment',
        icon: '🔮',
        description: 'Crystallized wisdom from the Insight dimension',
        rarity: 'uncommon',
        color: 'blue'
      },
      'TRANSFORMATION_FRAGMENT': {
        displayName: 'Transformation Fragment',
        icon: '💎',
        description: 'Metamorphic essence from the Transformation sphere',
        rarity: 'rare',
        color: 'purple'
      },
      'TRANSCENDENCE_SHARD': {
        displayName: 'Transcendence Shard',
        icon: '💠',
        description: 'Divine fragments from the highest realms of existence',
        rarity: 'epic',
        color: 'yellow'
      },
      'KNOWLEDGE_CRYSTAL': {
        displayName: 'Knowledge Crystal',
        icon: '🔹',
        description: 'Pure crystallized knowledge from across all realms',
        rarity: 'rare',
        color: 'cyan'
      },
      'WISDOM_ORB': {
        displayName: 'Wisdom Orb',
        icon: '🌟',
        description: 'Concentrated wisdom orbs containing universal truths',
        rarity: 'epic',
        color: 'indigo'
      }
    };

    return fragmentInfo[fragmentType] || {
      displayName: 'Unknown Fragment',
      icon: '✨',
      description: 'A mysterious fragment of cosmic energy',
      rarity: 'common' as const,
      color: 'gray'
    };
  }

  /**
   * Subscribe to fragment changes for real-time updates
   */
  static subscribeToFragmentChanges(
    userId: string,
    callback: (fragments: UserFragment[]) => void
  ) {
    const channel = supabase
      .channel('fragment-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_fragments',
          filter: `user_id=eq.${userId}`
        },
        async () => {
          // Refetch fragments when changes occur
          try {
            const fragments = await this.getUserFragments();
            callback(fragments);
          } catch (error) {
            console.error('Error fetching fragments after change:', error);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }
}
