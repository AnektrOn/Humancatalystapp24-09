import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Post } from '@/types/elearning';
import VideoPlayer from '@/components/VideoPlayer';
import { 
  ArrowLeft, 
  Youtube, 
  Shield, 
  Clock,
  Tag,
  Star,
  Play
} from 'lucide-react';

const PostSingle = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (postId) {
      loadPost();
    }
  }, [postId]);

  const loadPost = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('id', postId)
        .eq('post_type', 'video')
        .eq('is_published', true)
        .single();

      if (error) throw error;
      setPost(data);
    } catch (error) {
      console.error('Error loading post:', error);
      toast({
        title: "Error loading post",
        description: "The post could not be found or is not published.",
        variant: "destructive"
      });
      navigate('/posts');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyLabel = (difficulty: number) => {
    const labels = [
      'Blind', 'Blurred', 'Fuzzy', 'Glimpses', 'Focused',
      'Clear', 'Zoomed In', '3D', 'Eagle-Eyed', 'Multi-Layered', 'X-Ray Clarity'
    ];
    return labels[difficulty] || 'Unknown';
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Ignition': return 'text-red-600';
      case 'Insight': return 'text-blue-600';
      case 'Transformation': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading video...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container mx-auto px-4 py-6">
        <Card className="glass-card">
          <CardContent className="text-center py-12">
            <Youtube className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Video not found</h3>
            <p className="text-muted-foreground mb-4">
              The video you're looking for doesn't exist or is not published.
            </p>
            {/*<Button onClick={() => navigate('/posts')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Posts
            </Button>*/}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      {/* Header */}
      <div className="mb-6">
        {/*<Button 
          variant="ghost" 
          onClick={() => navigate('/posts')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Posts
        </Button>*/}
        
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">{post.title}</h1>
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="outline" className="text-green-600">
                <Play className="h-3 w-3 mr-1" />
                {post.xp_reward} XP Reward
              </Badge>
              {post.featured && (
                <Badge variant="default">
                  <Star className="h-3 w-3 mr-1" />
                  Featured
                </Badge>
              )}
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                {new Date(post.created_at).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <VideoPlayer 
            post={post} 
            onComplete={() => {
              // Refresh the page or update completion status
              loadPost();
            }}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stellar Nexus Info */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Stellar Nexus
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Level</p>
                  <Badge variant="outline" className={getLevelColor(post.level)}>
                    {post.level}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Difficulty</p>
                  <Badge variant="outline" className="text-orange-600">
                    {getDifficultyLabel(post.difficulty)}
                  </Badge>
                </div>
              </div>
              
              {post.constellation_family && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Family</p>
                  <Badge variant="outline" className="text-purple-600">
                    {post.constellation_family}
                  </Badge>
                </div>
              )}
              
              {post.constellation && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Constellation</p>
                  <Badge variant="outline" className="text-green-600">
                    {post.constellation}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Description */}
          {post.excerpt && (
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{post.excerpt}</p>
              </CardContent>
            </Card>
          )}

          {/* Content */}
          {post.content && (
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  {post.content.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-2">{paragraph}</p>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Tags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 flex-wrap">
                  {post.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Related Posts (placeholder) */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Related Videos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">
                More videos from the {post.constellation_family} family coming soon...
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PostSingle; 