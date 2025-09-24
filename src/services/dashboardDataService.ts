import { supabase } from '@/integrations/supabase/client';

// Types for dashboard data
export interface DashboardUser {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface DashboardPost {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  user: {
    full_name: string;
    avatar_url?: string;
  };
}

export interface DashboardFriend {
  id: string;
  user_id: string;
  friend_id: string;
  status: 'pending' | 'accepted';
  created_at: string;
  friend: {
    id: string;
    full_name: string;
    avatar_url?: string;
    online_status?: boolean;
  };
}

export interface DashboardGroup {
  id: string;
  name: string;
  description?: string;
  member_count: number;
  created_at: string;
}

export interface DashboardCourse {
  id: string;
  title: string;
  description?: string;
  progress: number;
  total_lessons: number;
  completed_lessons: number;
  created_at: string;
}

export interface DashboardQuiz {
  id: string;
  title: string;
  questions_count: number;
  time_limit: number;
  difficulty: 'easy' | 'medium' | 'hard';
  xp_reward: number;
  created_at: string;
}

export interface DashboardAchievement {
  id: string;
  title: string;
  description: string;
  icon?: string;
  xp_reward: number;
  unlocked_at?: string;
  created_at: string;
}

export interface DashboardAnnouncement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success';
  created_at: string;
}

export interface DashboardVideo {
  id: string;
  title: string;
  description?: string;
  thumbnail_url: string;
  video_url: string;
  duration: number;
  views: number;
  created_at: string;
}

// Dashboard Data Service
export class DashboardDataService {
  // Get user profile data
  static async getUserProfile(userId: string): Promise<DashboardUser | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching user profile:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getUserProfile:', error);
      return null;
    }
  }

  // Get user's posts
  static async getUserPosts(userId: string, limit: number = 10): Promise<DashboardPost[]> {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          id,
          user_id,
          content,
          created_at,
          profiles!posts_user_id_fkey (
            full_name,
            avatar_url
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching user posts:', error);
        return [];
      }

      return data.map(post => ({
        ...post,
        user: post.profiles
      }));
    } catch (error) {
      console.error('Error in getUserPosts:', error);
      return [];
    }
  }

  // Get user's friends
  static async getUserFriends(userId: string): Promise<DashboardFriend[]> {
    try {
      const { data, error } = await supabase
        .from('friendships')
        .select(`
          id,
          user_id,
          friend_id,
          status,
          created_at,
          profiles!friendships_friend_id_fkey (
            id,
            full_name,
            avatar_url
          )
        `)
        .eq('user_id', userId)
        .eq('status', 'accepted');

      if (error) {
        console.error('Error fetching user friends:', error);
        return [];
      }

      return data.map(friendship => ({
        ...friendship,
        friend: friendship.profiles
      }));
    } catch (error) {
      console.error('Error in getUserFriends:', error);
      return [];
    }
  }

  // Get user's groups
  static async getUserGroups(userId: string): Promise<DashboardGroup[]> {
    try {
      const { data, error } = await supabase
        .from('group_members')
        .select(`
          group_id,
          groups (
            id,
            name,
            description,
            created_at
          )
        `)
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching user groups:', error);
        return [];
      }

      // Get member count for each group
      const groupsWithCounts = await Promise.all(
        data.map(async (member) => {
          const { count } = await supabase
            .from('group_members')
            .select('*', { count: 'exact', head: true })
            .eq('group_id', member.group_id);

          return {
            ...member.groups,
            member_count: count || 0
          };
        })
      );

      return groupsWithCounts;
    } catch (error) {
      console.error('Error in getUserGroups:', error);
      return [];
    }
  }

  // Get user's enrolled courses
  static async getUserCourses(userId: string): Promise<DashboardCourse[]> {
    try {
      const { data, error } = await supabase
        .from('course_enrollments')
        .select(`
          course_id,
          progress,
          created_at,
          courses (
            id,
            title,
            description,
            created_at
          )
        `)
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching user courses:', error);
        return [];
      }

      return data.map(enrollment => ({
        ...enrollment.courses,
        progress: enrollment.progress || 0,
        total_lessons: 10, // This should come from the course data
        completed_lessons: Math.floor((enrollment.progress || 0) * 10 / 100)
      }));
    } catch (error) {
      console.error('Error in getUserCourses:', error);
      return [];
    }
  }

  // Get available quizzes
  static async getAvailableQuizzes(limit: number = 5): Promise<DashboardQuiz[]> {
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching quizzes:', error);
        return [];
      }

      return data;
    } catch (error) {
      console.error('Error in getAvailableQuizzes:', error);
      return [];
    }
  }

  // Get user's achievements
  static async getUserAchievements(userId: string): Promise<DashboardAchievement[]> {
    try {
      const { data, error } = await supabase
        .from('user_achievements')
        .select(`
          achievement_id,
          unlocked_at,
          achievements (
            id,
            title,
            description,
            icon,
            xp_reward,
            created_at
          )
        `)
        .eq('user_id', userId)
        .order('unlocked_at', { ascending: false });

      if (error) {
        console.error('Error fetching user achievements:', error);
        return [];
      }

      return data.map(userAchievement => ({
        ...userAchievement.achievements,
        unlocked_at: userAchievement.unlocked_at
      }));
    } catch (error) {
      console.error('Error in getUserAchievements:', error);
      return [];
    }
  }

  // Get system announcements
  static async getAnnouncements(limit: number = 5): Promise<DashboardAnnouncement[]> {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching announcements:', error);
        return [];
      }

      return data;
    } catch (error) {
      console.error('Error in getAnnouncements:', error);
      return [];
    }
  }

  // Get featured videos
  static async getFeaturedVideos(limit: number = 3): Promise<DashboardVideo[]> {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .order('views', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching featured videos:', error);
        return [];
      }

      return data;
    } catch (error) {
      console.error('Error in getFeaturedVideos:', error);
      return [];
    }
  }

  // Get user's XP and level data
  static async getUserProgress(userId: string) {
    try {
      const { data, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching user progress:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error in getUserProgress:', error);
      return null;
    }
  }

  // Get user's daily streak
  static async getUserStreak(userId: string) {
    try {
      const { data, error } = await supabase
        .from('user_activity')
        .select('*')
        .eq('user_id', userId)
        .gte('activity_date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
        .order('activity_date', { ascending: false });

      if (error) {
        console.error('Error fetching user streak:', error);
        return 0;
      }

      // Calculate streak
      let streak = 0;
      const today = new Date().toDateString();
      
      for (const activity of data) {
        const activityDate = new Date(activity.activity_date).toDateString();
        if (activityDate === today || 
            activityDate === new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString()) {
          streak++;
        } else {
          break;
        }
      }

      return streak;
    } catch (error) {
      console.error('Error in getUserStreak:', error);
      return 0;
    }
  }

  // Get real-time data with subscriptions
  static subscribeToUserPosts(userId: string, callback: (posts: DashboardPost[]) => void) {
    return supabase
      .channel('user_posts')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'posts',
          filter: `user_id=eq.${userId}`
        },
        () => {
          // Refetch posts when there's a change
          this.getUserPosts(userId).then(callback);
        }
      )
      .subscribe();
  }

  static subscribeToUserProgress(userId: string, callback: (progress: any) => void) {
    return supabase
      .channel('user_progress')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_progress',
          filter: `user_id=eq.${userId}`
        },
        () => {
          // Refetch progress when there's a change
          this.getUserProgress(userId).then(callback);
        }
      )
      .subscribe();
  }
} 