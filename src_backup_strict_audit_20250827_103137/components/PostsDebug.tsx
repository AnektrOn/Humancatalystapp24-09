import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Post } from '@/types/elearning';

const PostsDebug = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const loadAllPosts = async () => {
    try {
      setLoading(true);
      
      // Get all posts (not just video posts)
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setPosts(data || []);
      console.log('All posts in database:', data);
      
      toast({
        title: "Posts Loaded",
        description: `Found ${data?.length || 0} total posts`,
      });
      
    } catch (error) {
      console.error('Error loading posts:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createSampleVideoPost = async () => {
    try {
      setLoading(true);
      
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        throw new Error('User not authenticated');
      }
      
      // Create a sample video post
      const { data: post, error: postError } = await supabase
        .from('posts')
        .insert({
          title: 'Introduction to Mindfulness',
          content: 'Learn the basics of mindfulness meditation in this comprehensive video guide.',
          excerpt: 'A beginner-friendly introduction to mindfulness practices',
          post_type: 'video',
          video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          youtube_id: 'dQw4w9WgXcQ',
          tags: ['mindfulness', 'meditation', 'beginner'],
          is_published: true,
          featured: false,
          user_id: user.id,
          is_public: true,
          difficulty: 2,
          constellation_family: 'Mindfulness',
          constellation: 'Awareness',
          level: 'Ignition',
          xp_reward: 75
        })
        .select('*')
        .single();
      
      if (postError) {
        throw new Error(`Post creation error: ${postError.message}`);
      }
      
      console.log('Sample video post created:', post);
      
      toast({
        title: "Sample Post Created",
        description: "Created a sample video post for testing",
      });
      
      // Reload posts
      await loadAllPosts();
      
    } catch (error) {
      console.error('Create sample post failed:', error);
      toast({
        title: "Create Post Failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteAllPosts = async () => {
    try {
      setLoading(true);
      
      const { error } = await supabase
        .from('posts')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all posts
      
      if (error) throw error;
      
      toast({
        title: "Posts Deleted",
        description: "All posts have been deleted",
      });
      
      setPosts([]);
      
    } catch (error) {
      console.error('Delete posts failed:', error);
      toast({
        title: "Delete Failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllPosts();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Posts Database Debug</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={loadAllPosts} disabled={loading}>
            {loading ? 'Loading...' : 'Reload Posts'}
          </Button>
          <Button onClick={createSampleVideoPost} disabled={loading} variant="outline">
            Create Sample Video Post
          </Button>
          <Button onClick={deleteAllPosts} disabled={loading} variant="destructive">
            Delete All Posts
          </Button>
        </div>

        <div className="text-sm text-muted-foreground">
          <p>Total posts: {posts.length}</p>
          <p>Video posts: {posts.filter(p => p.post_type === 'video').length}</p>
          <p>Published posts: {posts.filter(p => p.is_published).length}</p>
        </div>

        {posts.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold">Posts in Database:</h3>
            {posts.map((post, index) => (
              <div key={post.id} className="p-3 border rounded-lg text-sm">
                <div className="font-medium">{post.title}</div>
                <div className="text-muted-foreground">
                  ID: {post.id} | Type: {post.post_type} | Published: {post.is_published ? 'Yes' : 'No'}
                </div>
                {post.post_type === 'video' && (
                  <div className="text-blue-600">
                    YouTube ID: {post.youtube_id} | XP: {post.xp_reward}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PostsDebug; 