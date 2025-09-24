import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

import { VideoPost } from '@/types/elearning';
import { videoPostService } from '@/services/videoPostService';
import { useToast } from '@/hooks/use-toast';
import { 
  Clock, 
  Star, 
  Tag, 
  ArrowLeft, 
  CheckCircle, 
  Zap,
  ExternalLink,
  Eye,
  Calendar,
  User
} from 'lucide-react';

const VideoPostSingle: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [post, setPost] = useState<VideoPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVideoCompleted, setIsVideoCompleted] = useState(false);

  useEffect(() => {
    const loadPost = async () => {
      if (!postId) {
        toast({
          title: "Error",
          description: "No post ID provided",
          variant: "destructive"
        });
        navigate('/stellar-nexus');
        return;
      }

      try {
        setIsLoading(true);
        const fetchedPost = await videoPostService.getPostById(postId);
        
        if (!fetchedPost) {
          toast({
            title: "Post Not Found",
            description: "The requested video post could not be found",
            variant: "destructive"
          });
          navigate('/stellar-nexus');
          return;
        }

        setPost(fetchedPost);
        
        // Check if user has already completed this video
        const completed = await videoPostService.isVideoCompletedByUser(postId, 'current-user-id');
        setIsVideoCompleted(completed);
        
      } catch (error) {
        console.error('Error loading post:', error);
        toast({
          title: "Error",
          description: "Failed to load the video post",
          variant: "destructive"
        });
        navigate('/stellar-nexus');
      } finally {
        setIsLoading(false);
      }
    };

    loadPost();
  }, [postId, navigate, toast]);

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-400 mx-auto"></div>
          <p className="mt-4 text-white">Loading video post...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Post Not Found</h1>
          <Button onClick={() => navigate('/stellar-nexus')}>
            Return to Stellar Nexus
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="container mx-auto px-4 py-6">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/stellar-nexus')}
          className="text-white hover:text-purple-300 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Stellar Nexus
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Video Player */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-0">
                <div className="relative aspect-video bg-black rounded-t-lg">
                  <iframe
                    src={`https://www.youtube.com/embed/${post.youtubeId}?autoplay=0&rel=0`}
                    title={post.title}
                    className="w-full h-full rounded-t-lg"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                
                {/* Video Completion Status */}
                <div className="p-4">
                  {isVideoCompleted && (
                    <div className="p-3 bg-green-600/20 border border-green-600/30 rounded-lg">
                      <div className="flex items-center text-green-400">
                        <CheckCircle className="w-5 h-5 mr-2" />
                        <span className="font-medium">Video Completed!</span>
                      </div>
                      <p className="text-sm text-green-300 mt-1">
                        You earned {post.xpReward} XP for this video
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Post Details */}
            <Card className="mt-6 bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-2xl">{post.title}</CardTitle>
                <div className="flex items-center gap-4 text-slate-300 text-sm">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {formatDuration(post.duration)}
                  </div>
                  <div className="flex items-center">
                    <Zap className="w-4 h-4 mr-1" />
                    {post.xpReward} XP
                  </div>
                  <div className="flex items-center">
                    <Eye className="w-4 h-4 mr-1" />
                    {post.completedBy?.length || 0} completed
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <p className="text-slate-300 leading-relaxed mb-6">
                  {post.description}
                </p>
                
                <Separator className="my-6 bg-slate-600" />
                
                {/* Tags */}
                <div className="mb-6">
                  <h3 className="text-white font-medium mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="bg-purple-600/20 text-purple-300">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                {/* Constellation Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-700/50 rounded-lg">
                    <h4 className="text-white font-medium mb-2">Constellation</h4>
                    <p className="text-slate-300">{post.constellation}</p>
                  </div>
                  <div className="p-4 bg-slate-700/50 rounded-lg">
                    <h4 className="text-white font-medium mb-2">Family</h4>
                    <p className="text-slate-300">{post.familyAlias}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Difficulty & Stats */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-lg">Video Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Difficulty:</span>
                  <Badge variant="outline" className="border-purple-500 text-purple-300">
                    {post.difficulty}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">XP Reward:</span>
                  <span className="text-yellow-400 font-medium">{post.xpReward} XP</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Language:</span>
                  <span className="text-slate-300 uppercase">{post.language}</span>
                </div>
              </CardContent>
            </Card>

            {/* Related Posts */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-lg">Related Videos</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-400 text-sm">
                  More videos from the {post.familyAlias} family coming soon...
                </p>
              </CardContent>
            </Card>

            {/* Completion Status */}
            {isVideoCompleted && (
              <Card className="bg-green-600/20 border-green-600/30">
                <CardContent className="p-4">
                  <div className="flex items-center text-green-400">
                    <CheckCircle className="w-6 h-6 mr-2" />
                    <span className="font-medium">Completed</span>
                  </div>
                  <p className="text-sm text-green-300 mt-1">
                    You've successfully completed this video and earned {post.xpReward} XP!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPostSingle; 