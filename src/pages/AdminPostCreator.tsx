import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Play, 
  Save, 
  Eye, 
  Upload,
  Link,
  Tag,
  Calendar,
  Clock,
  Star,
  Zap,
  Globe,
  Settings,
  Plus,
  Trash2
} from 'lucide-react';
import { XP_REWARDS } from '@/config/xpSystem';
import { supabase } from '@/integrations/supabase/client';

// Stellar Nexus constellation data structure
interface ConstellationFamily {
  id: string;
  name: string;
  level: 'ignition' | 'insight' | 'transformation' | 'godmode';
  color: string;
  constellations: Constellation[];
}

interface Constellation {
  id: string;
  name: string;
  description: string;
  color: string;
}

// Move these to the top of the file
const FAMILIES = [
  { familyAlias: "Veil Piercers", level: "Ignition", constellations: ["Puppet Masters", "Smoke & Mirrors", "Golden Shackles", "Panopticon", "Lesson Leashes"] },
  { familyAlias: "Mind Hackers", level: "Ignition", constellations: ["Hidden Commands", "Feed Puppets", "Mind Traps", "Voice of Deception"] },
  { familyAlias: "Persona Shifters", level: "Ignition", constellations: ["Mask Breakers", "Avatar Illusions", "I-Dissolvers"] },
  { familyAlias: "Reality Shatters", level: "Ignition", constellations: ["Numbers Don’t Lie", "Whistleblowers", "Double-Speak"] },
  { familyAlias: "Thought Catchers", level: "Insight", constellations: ["Pause Buttons", "Mirror Moments", "Grounding Gems"] },
  { familyAlias: "Heart Whisperers", level: "Insight", constellations: ["Feeling Detectors", "Calm Cradles", "Mood Markers"] },
  { familyAlias: "Routine Architects", level: "Insight", constellations: ["Tiny Dawns", "Signal Guards", "Reset Pulses"] },
  { familyAlias: "Safe Havens", level: "Insight", constellations: ["Mind Sanctum", "Breath Portals", "Rhythm Reset"] },
  { familyAlias: "Path Makers", level: "Transformation", constellations: ["Thought Sculptors", "Mind Cartographers", "Body-Bridge"] },
  { familyAlias: "Reality Tuners", level: "Transformation", constellations: ["Witness Protocols", "Chance Benders", "Aura Sync"] },
  { familyAlias: "Energy Architects", level: "Transformation", constellations: ["Wheel Harmonizers", "Energy Highways", "Prana Weaver"] },
  { familyAlias: "Inner Illuminators", level: "Transformation", constellations: ["Core Miners", "Voice Bridgers", "Shadow Ledger"] },
  { familyAlias: "Ritual Grid", level: "Transformation", constellations: ["Dawn Circuit", "Unity Pulse", "Meta Map"] },
];

const DIFFICULTY_MAP = [
  "Blind", "Blurred", "Fuzzy", "Glimpses", "Focused", "Clear", "Zoomed In", "3D", "Eagle-Eyed", "Multi-Layered", "X-Ray Clarity"
];

const AdminPostCreator = () => {
  const [post, setPost] = useState({
    title: '',
    description: '',
    youtubeUrl: '',
    youtubeId: '',
    thumbnail: '',
    duration: 0,
    selectedFamily: '', // will be familyAlias
    selectedConstellation: '',
    tags: [''],
    xpReward: XP_REWARDS.videoNode,
    difficulty: DIFFICULTY_MAP[0],
    language: 'en',
    isPublished: false,
    scheduledDate: '',
    notes: ''
  });

  const [previewMode, setPreviewMode] = useState(false);
  const [isValidUrl, setIsValidUrl] = useState(false);

  // Extract YouTube ID from URL
  const extractYouTubeId = (url: string): string => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : '';
  };

  // Handle YouTube URL input
  const handleYouTubeUrlChange = (url: string) => {
    setPost(prev => ({ ...prev, youtubeUrl: url }));
    const videoId = extractYouTubeId(url);
    if (videoId) {
      setPost(prev => ({ 
        ...prev, 
        youtubeId: videoId,
        thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
      }));
      setIsValidUrl(true);
    } else {
      setIsValidUrl(false);
    }
  };

  // Get available constellations based on selected family
  const getAvailableConstellations = () => {
    const fam = FAMILIES.find(f => f.familyAlias === post.selectedFamily);
    return fam ? fam.constellations : [];
  };

  // Add tag
  const addTag = () => {
    setPost(prev => ({ ...prev, tags: [...prev.tags, ''] }));
  };

  // Remove tag
  const removeTag = (index: number) => {
    setPost(prev => ({ ...prev, tags: prev.tags.filter((_, i) => i !== index) }));
  };

  // Update tag
  const updateTag = (index: number, value: string) => {
    const newTags = [...post.tags];
    newTags[index] = value;
    setPost(prev => ({ ...prev, tags: newTags }));
  };

  // Save post
  const savePost = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Please log in to save posts');
        return;
      }

      const postData = {
        title: post.title,
        description: post.description,
        youtube_url: post.youtubeUrl,
        youtube_id: post.youtubeId,
        thumbnail_url: post.thumbnail,
        duration: post.duration,
        family_alias: post.selectedFamily,
        constellation_alias: post.selectedConstellation,
        tags: post.tags.filter(tag => tag.trim()),
        xp_reward: post.xpReward,
        difficulty: post.difficulty,
        language: post.language,
        is_published: post.isPublished,
        scheduled_date: post.scheduledDate ? new Date(post.scheduledDate).toISOString() : null,
        notes: post.notes,
        created_by: user.id
      };

      const { error } = await supabase
        .from('video_posts')
        .insert([postData]);

      if (error) throw error;

      alert('Post saved successfully!');
      // Reset form
      setPost({
        title: '',
        description: '',
        youtubeUrl: '',
        youtubeId: '',
        thumbnail: '',
        duration: 0,
        selectedFamily: '',
        selectedConstellation: '',
        tags: [''],
        xpReward: XP_REWARDS.videoNode,
        difficulty: DIFFICULTY_MAP[0],
        language: 'en',
        isPublished: false,
        scheduledDate: '',
        notes: ''
      });
    } catch (error) {
      console.error('Error saving post:', error);
      alert('Failed to save post. Please try again.');
    }
  };

  // Publish post
  const publishPost = async () => {
    const updatedPost = { ...post, isPublished: true };
    setPost(updatedPost);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Please log in to publish posts');
        return;
      }

      const postData = {
        title: updatedPost.title,
        description: updatedPost.description,
        youtube_url: updatedPost.youtubeUrl,
        youtube_id: updatedPost.youtubeId,
        thumbnail_url: updatedPost.thumbnail,
        duration: updatedPost.duration,
        family_alias: updatedPost.selectedFamily,
        constellation_alias: updatedPost.selectedConstellation,
        tags: updatedPost.tags.filter(tag => tag.trim()),
        xp_reward: updatedPost.xpReward,
        difficulty: updatedPost.difficulty,
        language: updatedPost.language,
        is_published: true,
        scheduled_date: updatedPost.scheduledDate ? new Date(updatedPost.scheduledDate).toISOString() : null,
        notes: updatedPost.notes,
        created_by: user.id
      };

      const { error } = await supabase
        .from('video_posts')
        .insert([postData]);

      if (error) throw error;

      alert('Post published successfully!');
      // Reset form
      setPost({
        title: '',
        description: '',
        youtubeUrl: '',
        youtubeId: '',
        thumbnail: '',
        duration: 0,
        selectedFamily: '',
        selectedConstellation: '',
        tags: [''],
        xpReward: XP_REWARDS.videoNode,
        difficulty: DIFFICULTY_MAP[0],
        language: 'en',
        isPublished: false,
        scheduledDate: '',
        notes: ''
      });
    } catch (error) {
      console.error('Error publishing post:', error);
      alert('Failed to publish post. Please try again.');
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
            Create Video Post
          </h1>
          <p className="text-muted-foreground">Create and manage YouTube video posts for Stellar Nexus</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setPreviewMode(!previewMode)}
            className="gap-2"
          >
            <Eye className="h-4 w-4" />
            {previewMode ? 'Edit Mode' : 'Preview'}
          </Button>
          <Button onClick={savePost} className="gap-2">
            <Save className="h-4 w-4" />
            Save Draft
          </Button>
          <Button onClick={publishPost} variant="default" className="gap-2">
            <Upload className="h-4 w-4" />
            Publish
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Post Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Post Info */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Play className="h-5 w-5" />
                Video Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Post Title *</Label>
                <Input
                  id="title"
                  value={post.title}
                  onChange={(e) => setPost(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter post title"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={post.description}
                  onChange={(e) => setPost(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter post description"
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="youtubeUrl">YouTube URL *</Label>
                <div className="flex gap-2">
                  <Input
                    id="youtubeUrl"
                    value={post.youtubeUrl}
                    onChange={(e) => handleYouTubeUrlChange(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="flex-1"
                  />
                  <Button variant="outline" size="sm" className="gap-2">
                    <Link className="h-4 w-4" />
                    Extract
                  </Button>
                </div>
                {post.youtubeUrl && !isValidUrl && (
                  <p className="text-sm text-red-500">Please enter a valid YouTube URL</p>
                )}
                {isValidUrl && (
                  <p className="text-sm text-green-500">✓ Valid YouTube URL detected</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="xpReward">XP Reward</Label>
                  <Input
                    id="xpReward"
                    type="number"
                    value={post.xpReward}
                    onChange={(e) => setPost(prev => ({ ...prev, xpReward: parseInt(e.target.value) }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Difficulty</Label>
                  <Select value={post.difficulty} onValueChange={(value) => setPost(prev => ({ ...prev, difficulty: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DIFFICULTY_MAP.map((diff) => (
                        <SelectItem key={diff} value={diff}>{diff}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Language</Label>
                  <Select value={post.language} onValueChange={(value) => setPost(prev => ({ ...prev, language: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="pt">Português</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Category Selection */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5" />
                Category Selection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Family *</Label>
                <Select value={post.selectedFamily} onValueChange={(value) => {
                  setPost(prev => ({
                    ...prev,
                    selectedFamily: value,
                    selectedConstellation: ''
                  }));
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a family" />
                  </SelectTrigger>
                  <SelectContent>
                    {['Ignition', 'Insight', 'Transformation'].map(level => (
                      <React.Fragment key={level}>
                        <div className="px-2 py-1 text-xs text-muted-foreground font-semibold uppercase">{level}</div>
                        {FAMILIES.filter(f => f.level === level).map(fam => (
                          <SelectItem key={fam.familyAlias} value={fam.familyAlias}>{fam.familyAlias}</SelectItem>
                        ))}
                      </React.Fragment>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {post.selectedFamily && (
                <div className="space-y-2">
                  <Label>Constellation *</Label>
                  <Select value={post.selectedConstellation} onValueChange={(value) => setPost(prev => ({ ...prev, selectedConstellation: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a constellation" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableConstellations().map((constellation) => (
                        <SelectItem key={constellation} value={constellation}>{constellation}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Tags</Label>
                {post.tags.map((tag, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={tag}
                      onChange={(e) => updateTag(index, e.target.value)}
                      placeholder="Enter tag"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeTag(index)}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={addTag} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Tag
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Additional Settings */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Additional Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="scheduledDate">Schedule Date (Optional)</Label>
                <Input
                  id="scheduledDate"
                  type="datetime-local"
                  value={post.scheduledDate}
                  onChange={(e) => setPost(prev => ({ ...prev, scheduledDate: e.target.value }))}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">Admin Notes</Label>
                <Textarea
                  id="notes"
                  value={post.notes}
                  onChange={(e) => setPost(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Internal notes for admin reference"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview Panel */}
        <div className="space-y-6">
          {/* Video Preview */}
          {isValidUrl && post.youtubeId && (
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Video Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-video rounded-lg overflow-hidden">
                  <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${post.youtubeId}`}
                    title={post.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                {post.thumbnail && (
                  <img
                    src={post.thumbnail}
                    alt="Video thumbnail"
                    className="w-full h-32 object-cover rounded mt-2"
                  />
                )}
              </CardContent>
            </Card>
          )}

          {/* Post Stats */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Post Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Video Duration</span>
                <span className="font-medium">{post.duration || 0} min</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">XP Reward</span>
                <span className="font-medium text-primary">{post.xpReward} XP</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Difficulty</span>
                <Badge variant="outline" className="capitalize">{post.difficulty}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Language</span>
                <Badge variant="outline" className="uppercase">{post.language}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tags</span>
                <span className="font-medium">{post.tags.filter(t => t.trim()).length}</span>
              </div>
            </CardContent>
          </Card>

          {/* Category Info */}
          {post.selectedFamily && post.selectedConstellation && (
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Category Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(() => {
                  const fam = FAMILIES.find(f => f.familyAlias === post.selectedFamily);
                  const constellation = fam?.constellations.find(c => c === post.selectedConstellation);
                  return (
                    <>
                      <div>
                        <span className="text-sm text-muted-foreground">Family:</span>
                        <div className="flex items-center gap-2 mt-1">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: '#f97316' }} // Default color for Ignition
                          />
                          <span className="font-medium">{fam?.familyAlias}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Constellation:</span>
                        <div className="flex items-center gap-2 mt-1">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: '#3b82f6' }} // Default color for Insight
                          />
                          <span className="font-medium">{constellation}</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">Description not available in this structure.</p>
                    </>
                  );
                })()}
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Upload className="h-4 w-4" />
                Import from YouTube
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <Eye className="h-4 w-4" />
                Preview Post
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <Globe className="h-4 w-4" />
                View All Posts
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminPostCreator; 