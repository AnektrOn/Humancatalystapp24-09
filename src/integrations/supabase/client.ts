// Fixed Supabase client configuration to handle CORS issues
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Get environment variables with proper error handling
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate environment variables
if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  const missingVars = [];
  if (!SUPABASE_URL) missingVars.push('VITE_SUPABASE_URL');
  if (!SUPABASE_PUBLISHABLE_KEY) missingVars.push('VITE_SUPABASE_ANON_KEY');
  
  throw new Error(
    `Missing required environment variables: ${missingVars.join(', ')}\n\n` +
    'Please create a .env file in your project root with:\n' +
    'VITE_SUPABASE_URL=your_supabase_url\n' +
    'VITE_SUPABASE_ANON_KEY=your_supabase_anon_key\n\n' +
    'Get these values from: https://supabase.com/dashboard -> Your Project -> Settings -> API'
  );
}

// Create Supabase client with proper CORS configuration
export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  global: {
    headers: {
      'apikey': SUPABASE_PUBLISHABLE_KEY,
    },
  },
  db: {
    schema: 'public',
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Test connection function
export const testSupabaseConnection = async () => {
  try {
    console.log('Testing Supabase connection...');
    console.log('Using URL:', SUPABASE_URL);
    console.log('Using API Key (first 20 chars):', SUPABASE_PUBLISHABLE_KEY?.substring(0, 20) + '...');
    
    // Test basic connection
    const { data, error } = await supabase
      .from('courses_metadata')
      .select('course_id, course_title')
      .limit(1);
    
    if (error) {
      console.error('Supabase connection error:', error);
      
      // Provide specific guidance for common errors
      if (error.message?.includes('Invalid API key')) {
        return { 
          success: false, 
          error: 'Invalid API key. Please check your VITE_SUPABASE_ANON_KEY in your .env file and ensure it matches your Supabase project settings.' 
        };
      }
      
      return { success: false, error: error.message };
    }
    
    console.log('Supabase connection successful:', data);
    return { success: true, data };
  } catch (err) {
    console.error('Supabase connection failed:', err);
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
};

// Safe query wrapper to handle CORS errors
export const safeSupabaseQuery = async <T>(
  queryFn: () => Promise<{ data: T | null; error: any }>
) => {
  try {
    const result = await queryFn();
    
    if (result.error) {
      console.error('Supabase query error:', result.error);
      
      // Handle specific CORS errors
      if (result.error.message?.includes('CORS') || result.error.message?.includes('Cross-Origin')) {
        throw new Error('CORS Error: Please check your Supabase project settings and ensure your domain is allowed in the CORS configuration.');
      }
      
      throw new Error(result.error.message);
    }
    
    return result;
  } catch (err) {
    console.error('Query failed:', err);
    throw err;
  }
};