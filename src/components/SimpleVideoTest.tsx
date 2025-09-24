import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const SimpleVideoTest = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const testDatabaseConnection = async () => {
    try {
      setLoading(true);
      
      // Test 1: Check if we can connect to Supabase
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError) {
        throw new Error(`Auth error: ${authError.message}`);
      }
      
      if (!user) {
        throw new Error('No user logged in');
      }
      
      console.log('User authenticated:', user.id);
      
      // Test 2: Check if table exists
      const { data: tableData, error: tableError } = await supabase
        .from('video_watching_sessions')
        .select('id')
        .limit(1);
      
      if (tableError) {
        throw new Error(`Table error: ${tableError.message}`);
      }
      
      console.log('Table accessible, current records:', tableData?.length || 0);
      
      // Test 3: Get a real post_id from the posts table
      const { data: posts, error: postsError } = await supabase
        .from('posts')
        .select('id')
        .eq('post_type', 'video')
        .limit(1);
      
      if (postsError) {
        throw new Error(`Posts query error: ${postsError.message}`);
      }
      
      if (!posts || posts.length === 0) {
        throw new Error('No video posts found in database. Please create a video post first.');
      }
      
      const realPostId = posts[0].id;
      console.log('Using real post_id:', realPostId);
      
      // Test 4: Try to insert a test record with real post_id
      const { data: insertData, error: insertError } = await supabase
        .from('video_watching_sessions')
        .insert({
          user_id: user.id,
          post_id: realPostId, // Use real post_id
          youtube_id: 'test-video-123',
          video_title: 'Test Video',
          duration_minutes: 1.5,
          completion_percentage: 75,
          is_completed: false,
          xp_earned: 50
        })
        .select('id')
        .single();
      
      if (insertError) {
        throw new Error(`Insert error: ${insertError.message}`);
      }
      
      console.log('Test record inserted:', insertData.id);
      
      // Test 5: Try to read the record back
      const { data: readData, error: readError } = await supabase
        .from('video_watching_sessions')
        .select('*')
        .eq('id', insertData.id)
        .single();
      
      if (readError) {
        throw new Error(`Read error: ${readError.message}`);
      }
      
      console.log('Test record read back:', readData);
      
      // Test 6: Clean up - delete the test record
      const { error: deleteError } = await supabase
        .from('video_watching_sessions')
        .delete()
        .eq('id', insertData.id);
      
      if (deleteError) {
        console.warn('Could not delete test record:', deleteError.message);
      } else {
        console.log('Test record deleted successfully');
      }
      
      toast({
        title: "Database Test Success",
        description: "All database operations working correctly!",
      });
      
    } catch (error) {
      console.error('Database test failed:', error);
      toast({
        title: "Database Test Failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const checkUserAuth = async () => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error) {
        throw error;
      }
      
      if (!user) {
        toast({
          title: "No User",
          description: "You are not logged in",
          variant: "destructive"
        });
        return;
      }
      
      toast({
        title: "User Authenticated",
        description: `Logged in as: ${user.email || user.id}`,
      });
      
      console.log('Current user:', user);
      
    } catch (error) {
      console.error('Auth check failed:', error);
      toast({
        title: "Auth Error",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive"
      });
    }
  };

  const checkPosts = async () => {
    try {
      const { data: posts, error } = await supabase
        .from('posts')
        .select('id, title, youtube_id, post_type')
        .eq('post_type', 'video')
        .limit(5);
      
      if (error) {
        throw error;
      }
      
      console.log('Available video posts:', posts);
      
      if (posts && posts.length > 0) {
        toast({
          title: "Posts Found",
          description: `Found ${posts.length} video posts in database`,
        });
      } else {
        toast({
          title: "No Posts",
          description: "No video posts found in database",
          variant: "destructive"
        });
      }
      
    } catch (error) {
      console.error('Posts check failed:', error);
      toast({
        title: "Posts Error",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive"
      });
    }
  };

  const createTestPost = async () => {
    try {
      setLoading(true);
      
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        throw new Error('User not authenticated');
      }
      
      // Create a test video post
      const { data: post, error: postError } = await supabase
        .from('posts')
        .insert({
          title: 'Test Video Post',
          content: 'This is a test video post for tracking',
          excerpt: 'Test video for analytics',
          post_type: 'video',
          video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          youtube_id: 'dQw4w9WgXcQ',
          tags: ['test', 'video'],
          is_published: true,
          featured: false,
          user_id: user.id,
          is_public: true,
          difficulty: 1,
          constellation_family: 'Test Family',
          constellation: 'Test Constellation',
          level: 'Ignition',
          xp_reward: 50
        })
        .select('id, title')
        .single();
      
      if (postError) {
        throw new Error(`Post creation error: ${postError.message}`);
      }
      
      console.log('Test post created:', post);
      
      toast({
        title: "Test Post Created",
        description: `Created test video post: ${post.title}`,
      });
      
    } catch (error) {
      console.error('Create test post failed:', error);
      toast({
        title: "Create Post Failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Simple Video Database Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={checkUserAuth} disabled={loading}>
            Check Auth
          </Button>
          <Button onClick={checkPosts} disabled={loading}>
            Check Posts
          </Button>
          <Button onClick={createTestPost} disabled={loading}>
            Create Test Post
          </Button>
          <Button onClick={testDatabaseConnection} disabled={loading}>
            {loading ? 'Testing...' : 'Test Database'}
          </Button>
        </div>
        
        <div className="text-sm text-muted-foreground">
          <p>This will test:</p>
          <ul className="list-disc list-inside ml-4">
            <li>User authentication</li>
            <li>Database table access</li>
            <li>Insert/Read/Delete operations</li>
            <li>Row Level Security policies</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default SimpleVideoTest; 