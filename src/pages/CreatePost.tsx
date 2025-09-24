import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useUserProgress } from '@/hooks/useUserProgress';
import { useUserRoles } from '@/hooks/useUserRoles';
import { supabase } from '@/integrations/supabase/client';
import { 
  PenTool, 
  Upload, 
  Save, 
  Eye, 
  Video,
  FileText,
  Share,
  Clock,
  Tag,
  Users,
  Shield,
  AlertCircle,
  Youtube,
  Play
} from 'lucide-react';

const CreatePost = () => {
  const { currentUser } = useUserRoles();
  const [postData, setPostData] = useState({
    title: '',
    content: '',
    excerpt: '',
    post_type: 'video', // Fixed to video only
    video_url: '',
    image_url: '',
    tags: '',
    is_published: false,
    featured: false,
    // Stellar Nexus hierarchy fields
    difficulty: 0,
    constellation_family: '',
    constellation: '',
    level: 'Ignition',
    // Video-specific fields
    xp_reward: 50, // Default XP reward for video completion
    youtube_id: '' // Extracted YouTube ID
  });

  const [loading, setLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  
  const { toast } = useToast();
  const { addXP } = useUserProgress();

  // Check if user can create posts
  const canCreatePosts = currentUser?.roles.some(role => 
    ['admin', 'teacher', 'ambassador'].includes(role)
  );

  // Extract YouTube ID from URL
  const extractYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  // Update YouTube ID when video URL changes
  useEffect(() => {
    if (postData.video_url) {
      const youtubeId = extractYouTubeId(postData.video_url);
      setPostData(prev => ({
        ...prev,
        youtube_id: youtubeId || ''
      }));
    }
  }, [postData.video_url]);

  // Stellar Nexus hierarchy data
  const difficultyLevels = [
    { value: 0, label: 'Blind' },
    { value: 1, label: 'Blurred' },
    { value: 2, label: 'Fuzzy' },
    { value: 3, label: 'Glimpses' },
    { value: 4, label: 'Focused' },
    { value: 5, label: 'Clear' },
    { value: 6, label: 'Zoomed In' },
    { value: 7, label: '3D' },
    { value: 8, label: 'Eagle-Eyed' },
    { value: 9, label: 'Multi-Layered' },
    { value: 10, label: 'X-Ray Clarity' }
  ];

  const levels = ['Ignition', 'Insight', 'Transformation'];

  const constellationData = [
    // Ignition
    {
      family: "Veil Piercers",
      level: "Ignition",
      constellations: ["Puppet Masters", "Smoke & Mirrors", "Golden Shackles", "Panopticon", "Lesson Leashes"]
    },
    {
      family: "Mind Hackers",
      level: "Ignition",
      constellations: ["Hidden Commands", "Feed Puppets", "Mind Traps", "Voice of Deception"]
    },
    {
      family: "Persona Shifters",
      level: "Ignition",
      constellations: ["Mask Breakers", "Avatar Illusions", "I-Dissolvers"]
    },
    {
      family: "Reality Shatters",
      level: "Ignition",
      constellations: ["Numbers Don't Lie", "Whistleblowers", "Double-Speak"]
    },
    // Insight
    {
      family: "Thought Catchers",
      level: "Insight",
      constellations: ["Pause Buttons", "Mirror Moments", "Grounding Gems"]
    },
    {
      family: "Heart Whisperers",
      level: "Insight",
      constellations: ["Feeling Detectors", "Calm Cradles", "Mood Markers"]
    },
    {
      family: "Routine Architects",
      level: "Insight",
      constellations: ["Tiny Dawns", "Signal Guards", "Reset Pulses"]
    },
    {
      family: "Safe Havens",
      level: "Insight",
      constellations: ["Mind Sanctum", "Breath Portals", "Rhythm Reset"]
    },
    // Transformation
    {
      family: "Path Makers",
      level: "Transformation",
      constellations: ["Thought Sculptors", "Mind Cartographers", "Body-Bridge"]
    },
    {
      family: "Reality Tuners",
      level: "Transformation",
      constellations: ["Witness Protocols", "Chance Benders", "Aura Sync"]
    },
    {
      family: "Energy Architects",
      level: "Transformation",
      constellations: ["Wheel Harmonizers", "Energy Highways", "Prana Weaver"]
    },
    {
      family: "Inner Illuminators",
      level: "Transformation",
      constellations: ["Core Miners", "Voice Bridgers", "Shadow Ledger"]
    },
    {
      family: "Ritual Grid",
      level: "Transformation",
      constellations: ["Dawn Circuit", "Unity Pulse", "Meta Map"]
    }
  ];

  // Get available families for selected level
  const getFamiliesForLevel = (level: string) => {
    return constellationData
      .filter(item => item.level === level)
      .map(item => item.family);
  };

  // Get available constellations for selected family
  const getConstellationsForFamily = (family: string) => {
    const familyData = constellationData.find(item => item.family === family);
    return familyData ? familyData.constellations : [];
  };

  const handleInputChange = (field: string, value: any) => {
    setPostData(prev => ({
      ...prev,
      [field]: value
    }));

    // Reset dependent fields when level or family changes
    if (field === 'level') {
      setPostData(prev => ({
        ...prev,
        level: value,
        constellation_family: '',
        constellation: ''
      }));
    } else if (field === 'constellation_family') {
      setPostData(prev => ({
        ...prev,
        constellation_family: value,
        constellation: ''
      }));
    }
  };

  const savePost = async () => {
    if (!canCreatePosts) {
      toast({
        title: "Access Denied",
        description: "Only ambassadors, teachers, and admins can create posts",
        variant: "destructive"
      });
      return;
    }

    if (!postData.title.trim() || !postData.content.trim()) {
      toast({
        title: "Missing required fields",
        description: "Please fill in the post title and content",
        variant: "destructive"
      });
      return;
    }

    // Validate YouTube URL
    if (!postData.video_url.trim()) {
      toast({
        title: "Missing YouTube URL",
        description: "Please provide a valid YouTube video URL",
        variant: "destructive"
      });
      return;
    }

    if (!postData.youtube_id) {
      toast({
        title: "Invalid YouTube URL",
        description: "Please provide a valid YouTube video URL",
        variant: "destructive"
      });
      return;
    }

    // Validate Stellar Nexus fields
    if (!postData.constellation_family || !postData.constellation) {
      toast({
        title: "Missing Stellar Nexus fields",
        description: "Please select constellation family and constellation",
        variant: "destructive"
      });
      return;
    }

    // Validate XP reward
    if (postData.xp_reward < 1 || postData.xp_reward > 1000) {
      toast({
        title: "Invalid XP Reward",
        description: "XP reward must be between 1 and 1000",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const tagsArray = postData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      const { data, error } = await supabase
        .from('posts')
        .insert([{
          title: postData.title,
          content: postData.content,
          excerpt: postData.excerpt || postData.content.substring(0, 150) + '...',
          post_type: postData.post_type,
          video_url: postData.video_url,
          image_url: postData.image_url || null,
          tags: tagsArray,
          is_published: postData.is_published,
          featured: postData.featured,
          user_id: user.id,
          is_public: true,
          // Stellar Nexus fields
          difficulty: postData.difficulty,
          constellation_family: postData.constellation_family,
          constellation: postData.constellation,
          level: postData.level,
          xp_reward: postData.xp_reward,
          youtube_id: postData.youtube_id
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "🎉 Video Post created successfully!",
        description: `"${postData.title}" has been created. Users will earn ${postData.xp_reward} XP when they complete the video!`,
      });

      // Reset form
      setPostData({
        title: '',
        content: '',
        excerpt: '',
        post_type: 'video',
        video_url: '',
        image_url: '',
        tags: '',
        is_published: false,
        featured: false,
        difficulty: 0,
        constellation_family: '',
        constellation: '',
        level: 'Ignition',
        xp_reward: 50,
        youtube_id: ''
      });

    } catch (error) {
      console.error('Error creating post:', error);
      toast({
        title: "Error creating post",
        description: "Please try again later",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getPostTypeIcon = (type: string) => {
    const postType = type === 'video' ? Video : FileText;
    return postType;
  };

  const readingTime = Math.ceil(postData.content.split(' ').length / 200); // Average reading speed

  // Access control check
  if (!canCreatePosts) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Access Denied
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Only ambassadors, teachers, and admins can create posts. 
              Your current roles: {currentUser?.roles.join(', ') || 'None'}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (previewMode) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Post Preview</h1>
          <Button onClick={() => setPreviewMode(false)} variant="outline">
            <Eye className="h-4 w-4 mr-2" />
            Exit Preview
          </Button>
        </div>

        <Card className="glass-card">
          {postData.youtube_id && (
            <div className="relative bg-gradient-to-r from-primary/20 to-primary/10 rounded-t-lg overflow-hidden">
              <div className="aspect-video w-full">
                <iframe
                  src={`https://www.youtube.com/embed/${postData.youtube_id}`}
                  title={postData.title}
                  className="w-full h-full"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}
          
          <CardContent className="p-8">
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="secondary" className="flex items-center gap-1">
                <Youtube className="h-3 w-3" />
                Video Post
              </Badge>
              {postData.featured && (
                <Badge variant="default">Featured</Badge>
              )}
              <Badge variant="outline" className="text-green-600">
                <Play className="h-3 w-3 mr-1" />
                {postData.xp_reward} XP Reward
              </Badge>
              <div className="flex items-center gap-1 text-sm text-muted-foreground ml-auto">
                <Clock className="h-3 w-3" />
                {readingTime} min read
              </div>
            </div>

            <h1 className="text-3xl font-bold mb-4">{postData.title || 'Video Post Title'}</h1>
            
            {postData.excerpt && (
              <p className="text-lg text-muted-foreground mb-6">{postData.excerpt}</p>
            )}

            <div className="prose prose-lg max-w-none">
              {postData.content.split('\n').map((paragraph, index) => (
                <p key={index} className="mb-4">{paragraph}</p>
              ))}
            </div>

            {/* Stellar Nexus Info */}
            {(postData.constellation_family || postData.constellation || postData.level) && (
              <div className="mt-8 pt-6 border-t">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Stellar Nexus Location
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  {postData.level && (
                    <Badge variant="outline" className="text-blue-600">
                      {postData.level}
                    </Badge>
                  )}
                  {postData.constellation_family && (
                    <Badge variant="outline" className="text-purple-600">
                      {postData.constellation_family}
                    </Badge>
                  )}
                  {postData.constellation && (
                    <Badge variant="outline" className="text-green-600">
                      {postData.constellation}
                    </Badge>
                  )}
                  <Badge variant="outline" className="text-orange-600">
                    Difficulty: {difficultyLevels.find(d => d.value === postData.difficulty)?.label}
                  </Badge>
                </div>
              </div>
            )}

            {postData.tags && (
              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center gap-2 flex-wrap">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  {postData.tags.split(',').map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag.trim()}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent mb-2">
          Create New Post
        </h1>
        <p className="text-muted-foreground text-lg">
          Share your knowledge and insights with the community
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PenTool className="h-5 w-5" />
                Post Content
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Post Title *</Label>
                <Input
                  id="title"
                  value={postData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Enter an engaging title for your post"
                  className="text-lg"
                />
              </div>

              <div>
                <Label htmlFor="excerpt">Excerpt</Label>
                <Textarea
                  id="excerpt"
                  value={postData.excerpt}
                  onChange={(e) => handleInputChange('excerpt', e.target.value)}
                  placeholder="Brief summary of your post (optional - will auto-generate if empty)"
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="content">Content *</Label>
                <Textarea
                  id="content"
                  value={postData.content}
                  onChange={(e) => handleInputChange('content', e.target.value)}
                  placeholder="Write your post content here..."
                  rows={12}
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {postData.content.split(' ').length} words • ~{readingTime} min read
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Youtube className="h-5 w-5" />
                YouTube Video
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="video-url">YouTube Video URL *</Label>
                <Input
                  id="video-url"
                  value={postData.video_url}
                  onChange={(e) => handleInputChange('video_url', e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="font-mono"
                />
                {postData.youtube_id && (
                  <p className="text-xs text-green-600 mt-1">
                    ✅ Valid YouTube ID: {postData.youtube_id}
                  </p>
                )}
                {postData.video_url && !postData.youtube_id && (
                  <p className="text-xs text-red-600 mt-1">
                    ❌ Invalid YouTube URL format
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="xp-reward">XP Reward for Completion *</Label>
                <Input
                  id="xp-reward"
                  type="number"
                  min="1"
                  max="1000"
                  value={postData.xp_reward}
                  onChange={(e) => handleInputChange('xp_reward', parseInt(e.target.value) || 0)}
                  placeholder="50"
                  className="w-32"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  XP users will earn when they complete watching the video
                </p>
              </div>

              <div>
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  value={postData.tags}
                  onChange={(e) => handleInputChange('tags', e.target.value)}
                  placeholder="productivity, mindfulness, health (comma-separated)"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Post Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="post-type">Post Type</Label>
                <Select value={postData.post_type} onValueChange={(value) => handleInputChange('post_type', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video Post</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="published">Publish immediately</Label>
                  <Switch
                    id="published"
                    checked={postData.is_published}
                    onCheckedChange={(checked) => handleInputChange('is_published', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="featured">Feature this post</Label>
                  <Switch
                    id="featured"
                    checked={postData.featured}
                    onCheckedChange={(checked) => handleInputChange('featured', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stellar Nexus Integration */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Stellar Nexus Integration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="level">Level/School *</Label>
                <Select value={postData.level} onValueChange={(value) => handleInputChange('level', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {levels.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="constellation-family">Constellation Family *</Label>
                <Select 
                  value={postData.constellation_family} 
                  onValueChange={(value) => handleInputChange('constellation_family', value)}
                  disabled={!postData.level}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select level first" />
                  </SelectTrigger>
                  <SelectContent>
                    {getFamiliesForLevel(postData.level).map((family) => (
                      <SelectItem key={family} value={family}>
                        {family}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="constellation">Constellation *</Label>
                <Select 
                  value={postData.constellation} 
                  onValueChange={(value) => handleInputChange('constellation', value)}
                  disabled={!postData.constellation_family}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select family first" />
                  </SelectTrigger>
                  <SelectContent>
                    {getConstellationsForFamily(postData.constellation_family).map((constellation) => (
                      <SelectItem key={constellation} value={constellation}>
                        {constellation}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="difficulty">Difficulty Level</Label>
                <Select value={postData.difficulty.toString()} onValueChange={(value) => handleInputChange('difficulty', parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {difficultyLevels.map((level) => (
                      <SelectItem key={level.value} value={level.value.toString()}>
                        <div className="flex items-center justify-between w-full">
                          <span>{level.label}</span>
                          <Badge variant="outline" className="ml-2">
                            {level.value}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  This post will appear as a subnode in the Stellar Nexus constellation system
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Post Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Word Count:</span>
                <span className="font-medium">{postData.content.split(' ').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Reading Time:</span>
                <span className="font-medium">{readingTime} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Type:</span>
                <Badge variant="outline">
                  {postData.post_type === 'video' ? 'Video Post' : 'Article'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <Badge variant={postData.is_published ? "default" : "secondary"}>
                  {postData.is_published ? "Published" : "Draft"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <Button 
              onClick={() => setPreviewMode(true)} 
              variant="outline" 
              className="w-full"
              disabled={!postData.title}
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview Post
            </Button>
            
            <Button 
              onClick={savePost} 
              className="w-full"
              disabled={loading || !postData.title || !postData.content}
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? "Creating..." : "Create Post"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePost;