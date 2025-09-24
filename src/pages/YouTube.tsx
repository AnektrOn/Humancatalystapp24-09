import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Play, 
  Clock, 
  Users, 
  ThumbsUp, 
  Eye,
  Search,
  Filter,
  Bookmark,
  Share2,
  MoreVertical,
  PlayCircle,
  Pause,
  SkipForward,
  Volume2,
  Maximize,
  Settings,
  Heart,
  MessageSquare,
  Download,
  ExternalLink,
  TrendingUp,
  Star,
  Award,
  Target,
  Zap,
  Calendar,
  BookOpen,
  Lightbulb,
  Mic,
  Video,
  FileText,
  Globe,
  Clock3,
  CheckCircle,
  Circle
} from 'lucide-react';
import { YouTubeContent, YouTubePlaylist } from '@/types/elearning';

const mockVideos: YouTubeContent[] = [
  {
    id: '1',
    title: 'React Fundamentals: Components and Props',
    description: 'Learn the basics of React components and how to pass data between them using props.',
    youtubeId: 'dQw4w9WgXcQ',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    duration: 1245, // 20:45
    category: 'education',
    tags: ['react', 'javascript', 'frontend', 'components'],
    difficulty: 'beginner',
    xpReward: 50,
    watched: false,
    watchProgress: 0,
    rating: 4.8,
    views: 15420,
    likes: 892,
    instructor: 'Sarah Johnson',
    playlist: 'React Fundamentals',
    relatedContent: ['2', '3', '4'],
    createdAt: new Date('2024-01-10'),
  },
  {
    id: '2',
    title: 'Advanced JavaScript: Closures and Scope',
    description: 'Deep dive into JavaScript closures, lexical scope, and how they work in practice.',
    youtubeId: 'dQw4w9WgXcQ',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    duration: 1845, // 30:45
    category: 'tutorial',
    tags: ['javascript', 'closures', 'scope', 'advanced'],
    difficulty: 'advanced',
    xpReward: 75,
    watched: true,
    watchProgress: 100,
    rating: 4.9,
    views: 8920,
    likes: 567,
    instructor: 'Mike Chen',
    playlist: 'JavaScript Mastery',
    relatedContent: ['1', '5', '6'],
    createdAt: new Date('2024-01-08'),
  },
  {
    id: '3',
    title: 'Mindfulness Meditation for Beginners',
    description: 'A gentle introduction to mindfulness meditation practices for daily stress relief.',
    youtubeId: 'dQw4w9WgXcQ',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    duration: 900, // 15:00
    category: 'motivation',
    tags: ['meditation', 'mindfulness', 'wellness', 'stress-relief'],
    difficulty: 'beginner',
    xpReward: 25,
    watched: false,
    watchProgress: 0,
    rating: 4.7,
    views: 23450,
    likes: 1234,
    instructor: 'Emma Wilson',
    playlist: 'Wellness & Mindfulness',
    relatedContent: ['7', '8', '9'],
    createdAt: new Date('2024-01-12'),
  },
  {
    id: '4',
    title: 'Productivity Hacks: Time Management Techniques',
    description: 'Learn proven time management techniques to boost your productivity and achieve more.',
    youtubeId: 'dQw4w9WgXcQ',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    duration: 1620, // 27:00
    category: 'education',
    tags: ['productivity', 'time-management', 'efficiency', 'work'],
    difficulty: 'intermediate',
    xpReward: 60,
    watched: false,
    watchProgress: 45,
    rating: 4.6,
    views: 18760,
    likes: 945,
    instructor: 'David Rodriguez',
    playlist: 'Productivity Mastery',
    relatedContent: ['10', '11', '12'],
    createdAt: new Date('2024-01-05'),
  },
  {
    id: '5',
    title: 'Machine Learning Basics: Neural Networks',
    description: 'Introduction to neural networks and their applications in machine learning.',
    youtubeId: 'dQw4w9WgXcQ',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    duration: 2100, // 35:00
    category: 'lecture',
    tags: ['machine-learning', 'neural-networks', 'ai', 'python'],
    difficulty: 'advanced',
    xpReward: 100,
    watched: false,
    watchProgress: 0,
    rating: 4.9,
    views: 5670,
    likes: 423,
    instructor: 'Dr. Alex Thompson',
    playlist: 'Machine Learning Fundamentals',
    relatedContent: ['13', '14', '15'],
    createdAt: new Date('2024-01-15'),
  },
];

const mockPlaylists: YouTubePlaylist[] = [
  {
    id: '1',
    title: 'React Fundamentals',
    description: 'Complete guide to React basics, components, state, and props.',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    videoCount: 12,
    totalDuration: 14400, // 4 hours
    category: 'Frontend Development',
    xpReward: 500,
    completed: false,
    videos: mockVideos.filter(v => v.playlist === 'React Fundamentals'),
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    title: 'JavaScript Mastery',
    description: 'Advanced JavaScript concepts and best practices for professional development.',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    videoCount: 8,
    totalDuration: 10800, // 3 hours
    category: 'Programming',
    xpReward: 400,
    completed: false,
    videos: mockVideos.filter(v => v.playlist === 'JavaScript Mastery'),
    createdAt: new Date('2024-01-02'),
  },
  {
    id: '3',
    title: 'Wellness & Mindfulness',
    description: 'Meditation, stress relief, and mental wellness practices.',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    videoCount: 6,
    totalDuration: 5400, // 1.5 hours
    category: 'Wellness',
    xpReward: 200,
    completed: false,
    videos: mockVideos.filter(v => v.playlist === 'Wellness & Mindfulness'),
    createdAt: new Date('2024-01-03'),
  },
];

const categories = [
  { value: 'all', label: 'All Categories' },
  { value: 'education', label: 'Education' },
  { value: 'motivation', label: 'Motivation' },
  { value: 'tutorial', label: 'Tutorial' },
  { value: 'lecture', label: 'Lecture' },
  { value: 'interview', label: 'Interview' },
  { value: 'documentary', label: 'Documentary' },
];

const difficulties = [
  { value: 'all', label: 'All Levels' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export default function YouTube() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('videos');

  const filteredVideos = mockVideos.filter(video => {
    const matchesCategory = selectedCategory === 'all' || video.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || video.difficulty === selectedDifficulty;
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         video.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         video.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesCategory && matchesDifficulty && matchesSearch;
  });

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatViews = (views: number) => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M`;
    }
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views.toString();
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'education': return <BookOpen className="h-4 w-4" />;
      case 'motivation': return <Lightbulb className="h-4 w-4" />;
      case 'tutorial': return <Video className="h-4 w-4" />;
      case 'lecture': return <Mic className="h-4 w-4" />;
      case 'interview': return <MessageSquare className="h-4 w-4" />;
      case 'documentary': return <Globe className="h-4 w-4" />;
      default: return <Play className="h-4 w-4" />;
    }
  };

  const getTotalWatchTime = () => {
    return mockVideos
      .filter(video => video.watched)
      .reduce((sum, video) => sum + video.duration, 0);
  };

  const getTotalXPEarned = () => {
    return mockVideos
      .filter(video => video.watched)
      .reduce((sum, video) => sum + video.xpReward, 0);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-red-500/10 rounded-lg">
            <Play className="h-6 w-6 text-red-500" />
          </div>
          <h1 className="text-3xl font-bold">YouTube Learning Hub</h1>
        </div>
        <p className="text-muted-foreground">
          Discover curated educational content, tutorials, and motivational videos to enhance your learning journey.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-500/10 rounded-lg">
                <Play className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Videos</p>
                <p className="text-2xl font-bold">{mockVideos.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Watched</p>
                <p className="text-2xl font-bold">{mockVideos.filter(v => v.watched).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Clock className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Watch Time</p>
                <p className="text-2xl font-bold">{formatDuration(getTotalWatchTime())}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <Zap className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">XP Earned</p>
                <p className="text-2xl font-bold">{getTotalXPEarned()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="videos" className="flex items-center gap-2">
            <Play className="h-4 w-4" />
            Videos
          </TabsTrigger>
          <TabsTrigger value="playlists" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Playlists
          </TabsTrigger>
          <TabsTrigger value="recommended" className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            Recommended
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search videos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              {difficulties.map((difficulty) => (
                <SelectItem key={difficulty.value} value={difficulty.value}>
                  {difficulty.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Content */}
      <TabsContent value="videos" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((video) => (
            <Card key={video.id} className="hover:shadow-lg transition-shadow">
              <div className="relative">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
                <div className="absolute top-2 right-2">
                  <Badge className="bg-black/70 text-white">
                    {formatDuration(video.duration)}
                  </Badge>
                </div>
                {video.watched && (
                  <div className="absolute top-2 left-2">
                    <CheckCircle className="h-6 w-6 text-green-500 bg-white rounded-full" />
                  </div>
                )}

              </div>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <Badge className={getDifficultyColor(video.difficulty)}>
                    {video.difficulty}
                  </Badge>
                  <Badge variant="secondary">
                    {getCategoryIcon(video.category)}
                    <span className="ml-1">{video.category}</span>
                  </Badge>
                </div>
                <CardTitle className="text-lg line-clamp-2">{video.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {video.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Video Stats */}
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      <span>{formatViews(video.views)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ThumbsUp className="h-4 w-4" />
                      <span>{formatViews(video.likes)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4" />
                      <span>{video.rating}</span>
                    </div>
                  </div>
                </div>

                {/* Instructor and XP */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{video.instructor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-bold text-primary">{video.xpReward} XP</span>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1">
                  {video.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {video.tags.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{video.tags.length - 3}
                    </Badge>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button className="flex-1" size="sm">
                    <Play className="h-4 w-4 mr-2" />
                    {video.watched ? 'Rewatch' : 'Watch'}
                  </Button>
                  <Button variant="outline" size="sm">
                    <Bookmark className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="playlists" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockPlaylists.map((playlist) => (
            <Card key={playlist.id} className="hover:shadow-lg transition-shadow">
              <div className="relative">
                <img
                  src={playlist.thumbnail}
                  alt={playlist.title}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
                <div className="absolute top-2 right-2">
                  <Badge className="bg-black/70 text-white">
                    {playlist.videoCount} videos
                  </Badge>
                </div>
              </div>
              <CardHeader>
                <CardTitle className="text-lg">{playlist.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {playlist.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-medium">{formatDuration(playlist.totalDuration)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="font-bold text-primary">{playlist.xpReward} XP</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="secondary">
                    {playlist.category}
                  </Badge>
                </div>

                <Button className="w-full" size="lg">
                  <Play className="h-4 w-4 mr-2" />
                  Start Playlist
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="recommended" className="space-y-6">
        <div className="text-center py-12">
          <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Personalized Recommendations</h3>
          <p className="text-muted-foreground">
            Based on your learning history and preferences, we'll recommend videos that match your interests.
          </p>
        </div>
      </TabsContent>

      {/* Empty State */}
      {activeTab === 'videos' && filteredVideos.length === 0 && (
        <div className="text-center py-12">
          <Play className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No videos found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filters to find videos that match your interests.
          </p>
        </div>
      )}
    </div>
  );
} 