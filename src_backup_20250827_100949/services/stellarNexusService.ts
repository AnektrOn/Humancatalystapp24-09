import { supabase } from '@/integrations/supabase/client';

export interface StellarSubnode {
  id: string;
  title: string;
  difficulty: number;
  constellationAlias: string;
  familyAlias: string;
  xpReward: number;
  postId?: string;
  youtubeId?: string;
}

export interface StellarCore {
  [key: string]: StellarSubnode[];
}

export const stellarNexusService = {
  /**
   * Fetch all posts and organize them by level (core) for Stellar Nexus
   */
  async getStellarCores(): Promise<StellarCore> {
    try {
      const { data: posts, error } = await supabase
        .from('posts')
        .select(`
          id,
          title,
          difficulty,
          constellation_family,
          constellation,
          xp_reward,
          youtube_id,
          level
        `)
        .eq('is_published', true)
        .order('difficulty', { ascending: true });

      if (error) {
        console.error('Error fetching posts for Stellar Nexus:', error);
        throw error;
      }

      // Organize posts by level (core)
      const cores: StellarCore = {
        Ignition: [],
        Insight: [],
        Transformation: []
      };

      posts?.forEach((post) => {
        const subnode: StellarSubnode = {
          id: post.id,
          title: post.title,
          difficulty: post.difficulty || 0,
          constellationAlias: post.constellation || 'Unknown',
          familyAlias: post.constellation_family || 'Unknown',
          xpReward: post.xp_reward || 50,
          postId: post.id,
          youtubeId: post.youtube_id
        };

        // Map level to core
        const level = post.level?.toLowerCase();
        if (level === 'ignition') {
          cores.Ignition.push(subnode);
        } else if (level === 'insight') {
          cores.Insight.push(subnode);
        } else if (level === 'transformation') {
          cores.Transformation.push(subnode);
        }
      });

      return cores;
    } catch (error) {
      console.error('Error in getStellarCores:', error);
      throw error;
    }
  },

  /**
   * Fetch posts for a specific core (level)
   */
  async getPostsForCore(core: string): Promise<StellarSubnode[]> {
    try {
      const { data: posts, error } = await supabase
        .from('posts')
        .select(`
          id,
          title,
          difficulty,
          constellation_family,
          constellation,
          xp_reward,
          youtube_id,
          level
        `)
        .eq('is_published', true)
        .eq('level', core)
        .order('difficulty', { ascending: true });

      if (error) {
        console.error(`Error fetching posts for core ${core}:`, error);
        throw error;
      }

      return posts?.map((post) => ({
        id: post.id,
        title: post.title,
        difficulty: post.difficulty || 0,
        constellationAlias: post.constellation || 'Unknown',
        familyAlias: post.constellation_family || 'Unknown',
        xpReward: post.xp_reward || 50,
        postId: post.id,
        youtubeId: post.youtube_id
      })) || [];
    } catch (error) {
      console.error(`Error in getPostsForCore for ${core}:`, error);
      throw error;
    }
  },

  /**
   * Get post by ID for modal display
   */
  async getPostById(postId: string) {
    try {
      console.log("🔍 getPostById called with ID:", postId);
      const { data: post, error } = await supabase
        .from('posts')
        .select('*')
        .eq('id', postId)
        .single();

      if (error) {
        console.error('Error fetching post by ID:', error);
        throw error;
      }

      console.log("🔍 getPostById result:", post);
      return post;
    } catch (error) {
      console.error('Error in getPostById:', error);
      throw error;
    }
  }
}; 