// Error Handling Service
// This service handles missing tables and other database errors gracefully

import { supabase } from '@/integrations/supabase/client';

export interface DatabaseError {
  code: string;
  message: string;
  details?: string;
  hint?: string;
}

export class DatabaseErrorHandler {
  static isTableNotFound(error: any): boolean {
    return error?.code === '42P01' || // relation does not exist
           error?.message?.includes('relation') && error?.message?.includes('does not exist') ||
           error?.message?.includes('No table found');
  }

  static isCorsError(error: any): boolean {
    return error?.message?.includes('CORS') || 
           error?.message?.includes('Cross-Origin') ||
           error?.message?.includes('Access-Control-Allow-Origin');
  }

  static isAuthError(error: any): boolean {
    return error?.code === 'PGRST301' || // JWT expired
           error?.message?.includes('JWT') ||
           error?.message?.includes('authentication');
  }

  static getErrorMessage(error: any): string {
    if (this.isTableNotFound(error)) {
      return 'Table not found. Please run the database setup script.';
    }
    
    if (this.isCorsError(error)) {
      return 'CORS error. Please check your Supabase CORS configuration.';
    }
    
    if (this.isAuthError(error)) {
      return 'Authentication error. Please sign in again.';
    }
    
    return error?.message || 'Unknown database error';
  }

  static async handleError(error: any, context: string = 'Database operation'): Promise<void> {
    console.error(`${context} failed:`, error);
    
    if (this.isTableNotFound(error)) {
      console.warn('Missing table detected. Please run create_missing_tables.sql');
    }
    
    if (this.isCorsError(error)) {
      console.warn('CORS error detected. Please check Supabase dashboard settings.');
    }
  }
}

// Safe query wrapper that handles missing tables
export const safeQuery = async <T>(
  queryFn: () => Promise<{ data: T | null; error: any }>,
  fallbackData: T | null = null,
  context: string = 'Query'
): Promise<{ data: T | null; error: any }> => {
  try {
    const result = await queryFn();
    
    if (result.error) {
      await DatabaseErrorHandler.handleError(result.error, context);
      
      // Return fallback data for missing tables
      if (DatabaseErrorHandler.isTableNotFound(result.error)) {
        console.warn(`Table not found, returning fallback data for ${context}`);
        return { data: fallbackData, error: null };
      }
      
      return result;
    }
    
    return result;
  } catch (err) {
    await DatabaseErrorHandler.handleError(err, context);
    return { data: fallbackData, error: err };
  }
};

// Specific service for user_post_views
export const userPostViewsService = {
  async getUserPostViews(userId: string, fromDate?: string) {
    return safeQuery(
      () => supabase
        .from('user_post_views')
        .select('*')
        .eq('user_id', userId)
        .gte('viewed_at', fromDate || '2025-01-01'),
      [], // fallback to empty array
      'Get user post views'
    );
  },

  async createPostView(userId: string, postId: string, viewDuration: number = 0) {
    return safeQuery(
      () => supabase
        .from('user_post_views')
        .insert({
          user_id: userId,
          post_id: postId,
          view_duration: viewDuration,
          viewed_at: new Date().toISOString()
        })
        .select(),
      null,
      'Create post view'
    );
  },

  async updatePostView(id: string, viewDuration: number) {
    return safeQuery(
      () => supabase
        .from('user_post_views')
        .update({ 
          view_duration: viewDuration,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select(),
      null,
      'Update post view'
    );
  }
};

// Service for posts
export const postsService = {
  async getPosts(limit: number = 10) {
    return safeQuery(
      () => supabase
        .from('posts')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false })
        .limit(limit),
      [], // fallback to empty array
      'Get posts'
    );
  },

  async getPost(postId: string) {
    return safeQuery(
      () => supabase
        .from('posts')
        .select('*')
        .eq('id', postId)
        .single(),
      null,
      'Get post'
    );
  }
};

// Service for profiles
export const profilesService = {
  async getProfile(userId: string) {
    return safeQuery(
      () => supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single(),
      null,
      'Get profile'
    );
  },

  async updateProfile(userId: string, updates: {
    display_name?: string;
    first_name?: string;
    last_name?: string;
    bio?: string;
    avatar_url?: string;
    location?: string;
    website?: string;
    preferences?: any;
  }) {
    return safeQuery(
      () => supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select(),
      null,
      'Update profile'
    );
  }
};

// Service for course progress
export const courseProgressService = {
  async getUserProgress(userId: string, lessonId?: string) {
    let query = supabase
      .from('user_course_progress')
      .select('*')
      .eq('user_id', userId);
    
    if (lessonId) {
      query = query.eq('lesson_id', lessonId);
    }
    
    return safeQuery(
      () => query,
      [], // fallback to empty array
      'Get user progress'
    );
  },

  async updateProgress(userId: string, lessonId: string, completed: boolean, progressPercentage: number = 0) {
    return safeQuery(
      () => supabase
        .from('user_course_progress')
        .upsert({
          user_id: userId,
          lesson_id: lessonId,
          completed,
          progress_percentage: progressPercentage,
          completed_at: completed ? new Date().toISOString() : null,
          updated_at: new Date().toISOString()
        })
        .select(),
      null,
      'Update progress'
    );
  }
};
