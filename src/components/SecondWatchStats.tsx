import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { videoStatsService } from '@/services/videoStatsService';
import { 
  Play, 
  Clock, 
  Repeat, 
  Calendar,
  TrendingUp,
  Eye,
  Target
} from 'lucide-react';

interface VideoStats {
  postId: string;
  videoTitle: string;
  youtubeId: string;
  totalSessions: number;
  totalMinutes: number;
  averageCompletion: number;
  firstWatch: string | null;
  secondWatch: string | null;
  lastWatch: string | null;
}

const SecondWatchStats = () => {
  const [videos, setVideos] = useState<VideoStats[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const loadVideoStats = async () => {
    try {
      setLoading(true);
      const stats = await videoStatsService.getAllVideosWithStats();
      setVideos(stats);
      console.log('Video stats loaded:', stats);
    } catch (error) {
      console.error('Error loading video stats:', error);
      toast({
        title: "Error",
        description: "Failed to load video statistics",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideoStats();
  }, []);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString() + ' ' + new Date(dateString).toLocaleTimeString();
  };

  const getWatchStatus = (video: VideoStats) => {
    if (video.totalSessions === 0) return { status: 'Never Watched', color: 'bg-gray-100 text-gray-600' };
    if (video.totalSessions === 1) return { status: 'Watched Once', color: 'bg-blue-100 text-blue-600' };
    if (video.totalSessions === 2) return { status: 'Watched Twice', color: 'bg-green-100 text-green-600' };
    return { status: `Watched ${video.totalSessions} Times`, color: 'bg-purple-100 text-purple-600' };
  };

  const videosWithSecondWatch = videos.filter(v => v.totalSessions >= 2);
  const videosWatchedOnce = videos.filter(v => v.totalSessions === 1);
  const videosNeverWatched = videos.filter(v => v.totalSessions === 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Repeat className="h-5 w-5 text-blue-600" />
            Second Watch Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <Button onClick={loadVideoStats} disabled={loading}>
              {loading ? 'Loading...' : 'Refresh Stats'}
            </Button>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total Videos</p>
                    <p className="text-2xl font-bold">{videos.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Repeat className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Watched Twice+</p>
                    <p className="text-2xl font-bold">{videosWithSecondWatch.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-yellow-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Play className="h-5 w-5 text-yellow-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Watched Once</p>
                    <p className="text-2xl font-bold">{videosWatchedOnce.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-gray-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Never Watched</p>
                    <p className="text-2xl font-bold">{videosNeverWatched.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Videos with Second Watch */}
          {videosWithSecondWatch.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Repeat className="h-4 w-4 text-green-600" />
                Videos Watched Multiple Times
              </h3>
              {videosWithSecondWatch.map((video) => {
                const watchStatus = getWatchStatus(video);
                return (
                  <Card key={video.postId} className="border-green-200">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">{video.videoTitle}</h4>
                            <Badge className={watchStatus.color}>
                              {watchStatus.status}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">First Watch</p>
                              <p className="font-medium">{formatDate(video.firstWatch)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Second Watch</p>
                              <p className="font-medium">{formatDate(video.secondWatch)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Total Time</p>
                              <p className="font-medium">{video.totalMinutes.toFixed(1)} min</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Avg Completion</p>
                              <p className="font-medium">{video.averageCompletion.toFixed(1)}%</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Videos Watched Once */}
          {videosWatchedOnce.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Play className="h-4 w-4 text-yellow-600" />
                Videos Watched Once
              </h3>
              {videosWatchedOnce.map((video) => (
                <Card key={video.postId} className="border-yellow-200">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold">{video.videoTitle}</h4>
                          <Badge className="bg-yellow-100 text-yellow-600">
                            Watched Once
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">First Watch</p>
                            <p className="font-medium">{formatDate(video.firstWatch)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Total Time</p>
                            <p className="font-medium">{video.totalMinutes.toFixed(1)} min</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Completion</p>
                            <p className="font-medium">{video.averageCompletion.toFixed(1)}%</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Never Watched Videos */}
          {videosNeverWatched.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Target className="h-4 w-4 text-gray-600" />
                Videos Never Watched
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {videosNeverWatched.map((video) => (
                  <Card key={video.postId} className="border-gray-200">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{video.videoTitle}</h4>
                        <Badge className="bg-gray-100 text-gray-600">
                          Never Watched
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SecondWatchStats; 