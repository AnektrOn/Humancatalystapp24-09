import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Download,
  X,
  Plus,
  Trash2
} from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { getXPReward, getDifficultyName } from '@/utils/xpSystem';

interface CSVPost {
  title: string;
  content: string;
  excerpt: string;
  video_url: string;
  youtube_id: string;
  difficulty: number;
  constellation_family: string;
  constellation: string;
  level: 'Ignition' | 'Insight' | 'Transformation';
  xp_reward: number;
  tags: string[];
}

interface BulkPostUploaderProps {
  onUploadComplete?: () => void;
}

const BulkPostUploader: React.FC<BulkPostUploaderProps> = ({ onUploadComplete }) => {
  const [csvData, setCsvData] = useState<string>('');
  const [parsedPosts, setParsedPosts] = useState<CSVPost[]>([]);
  const [uploading, setUploading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const { toast } = useToast();

  // CSV Template
  const csvTemplate = `title,content,excerpt,video_url,youtube_id,difficulty,constellation_family,constellation,level,xp_reward,tags
"Sample Post Title","This is the main content of the post","Short excerpt for preview","https://www.youtube.com/watch?v=EXAMPLE","EXAMPLE",5,"Mind Hackers","Feed Puppets","Ignition",100,"Ignition,Mind Hackers,Feed Puppets"`;

  const downloadTemplate = () => {
    // Download the actual template file from public folder
    const a = document.createElement('a');
    a.href = '/posts_template.csv';
    a.download = 'posts_template.csv';
    a.click();
  };

  const parseCSV = (csvText: string): CSVPost[] => {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
    
    const posts: CSVPost[] = [];
    const newErrors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;

      try {
        // Simple CSV parsing (handles quoted fields)
        const values: string[] = [];
        let current = '';
        let inQuotes = false;
        
        for (let j = 0; j < line.length; j++) {
          const char = line[j];
          if (char === '"') {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            values.push(current.trim());
            current = '';
          } else {
            current += char;
          }
        }
        values.push(current.trim());

        if (values.length !== headers.length) {
          newErrors.push(`Line ${i + 1}: Incorrect number of columns`);
          continue;
        }

        const post: any = {};
        headers.forEach((header, index) => {
          post[header] = values[index].replace(/"/g, '');
        });

        // Validate required fields
        if (!post.title) newErrors.push(`Line ${i + 1}: Title is required`);
        if (!post.content) newErrors.push(`Line ${i + 1}: Content is required`);
        if (!post.youtube_id) newErrors.push(`Line ${i + 1}: YouTube ID is required`);
        if (!post.level || !['Ignition', 'Insight', 'Transformation'].includes(post.level)) {
          newErrors.push(`Line ${i + 1}: Level must be Ignition, Insight, or Transformation`);
        }
        if (post.difficulty && (isNaN(post.difficulty) || post.difficulty < 0 || post.difficulty > 10)) {
          newErrors.push(`Line ${i + 1}: Difficulty must be between 0 and 10`);
        }

        // Parse tags
        if (post.tags) {
          post.tags = post.tags.split(',').map((tag: string) => tag.trim()).filter(Boolean);
        } else {
          post.tags = [];
        }

        // Set defaults
        post.difficulty = parseInt(post.difficulty) || 0;
        post.xp_reward = getXPReward(post.difficulty); // Use new XP system
        post.excerpt = post.excerpt || post.content.substring(0, 150) + '...';
        post.video_url = post.video_url || `https://www.youtube.com/watch?v=${post.youtube_id}`;

        posts.push(post as CSVPost);
      } catch (error) {
        newErrors.push(`Line ${i + 1}: Invalid CSV format`);
      }
    }

    setErrors(newErrors);
    return posts;
  };

  const handleCSVInput = (value: string) => {
    setCsvData(value);
    if (value.trim()) {
      const posts = parseCSV(value);
      setParsedPosts(posts);
    } else {
      setParsedPosts([]);
      setErrors([]);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setCsvData(content);
      handleCSVInput(content);
    };
    reader.readAsText(file);
  };

  const uploadPosts = async () => {
    if (errors.length > 0) {
      toast({
        title: "Validation Errors",
        description: "Please fix the errors before uploading",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    let successCount = 0;
    let errorCount = 0;

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Disable RLS temporarily for admin insertion
      await supabase.rpc('disable_rls_for_posts');

      for (const post of parsedPosts) {
        try {
          const { error } = await supabase
            .from('posts')
            .insert({
              title: post.title,
              content: post.content,
              excerpt: post.excerpt,
              post_type: 'video',
              video_url: post.video_url,
              image_url: `https://img.youtube.com/vi/${post.youtube_id}/maxresdefault.jpg`,
              tags: post.tags,
              is_published: true,
              featured: false,
              user_id: user.id,
              is_public: true,
              difficulty: post.difficulty,
              constellation_family: post.constellation_family,
              constellation: post.constellation,
              level: post.level,
              xp_reward: post.xp_reward,
              youtube_id: post.youtube_id
            });

          if (error) {
            console.error('Error inserting post:', error);
            errorCount++;
          } else {
            successCount++;
          }
        } catch (error) {
          console.error('Error inserting post:', error);
          errorCount++;
        }
      }

      // Re-enable RLS
      await supabase.rpc('enable_rls_for_posts');

      toast({
        title: "Upload Complete",
        description: `Successfully uploaded ${successCount} posts${errorCount > 0 ? `, ${errorCount} failed` : ''}`,
        variant: successCount > 0 ? "default" : "destructive"
      });

      if (successCount > 0) {
        setCsvData('');
        setParsedPosts([]);
        setErrors([]);
        onUploadComplete?.();
      }

    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload Failed",
        description: "An error occurred during upload",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const removePost = (index: number) => {
    const newPosts = parsedPosts.filter((_, i) => i !== index);
    setParsedPosts(newPosts);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Bulk Post Upload
        </CardTitle>
        <CardDescription>
          Upload multiple posts at once using CSV format. Only admins can access this feature.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Template Download */}
        <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
          <div className="flex-1">
            <h4 className="font-medium mb-1">CSV Template</h4>
            <p className="text-sm text-muted-foreground">
              Download the template to see the required format
            </p>
          </div>
          <Button onClick={downloadTemplate} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Download Template
          </Button>
        </div>

        {/* File Upload */}
        <div className="space-y-2">
          <Label htmlFor="csv-file">Upload CSV File</Label>
          <Input
            id="csv-file"
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            className="cursor-pointer"
          />
        </div>

        {/* CSV Input */}
        <div className="space-y-2">
          <Label htmlFor="csv-data">Or Paste CSV Data</Label>
          <Textarea
            id="csv-data"
            value={csvData}
            onChange={(e) => handleCSVInput(e.target.value)}
            placeholder="Paste your CSV data here..."
            rows={10}
            className="font-mono text-sm"
          />
        </div>

        {/* Validation Errors */}
        {errors.length > 0 && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                <strong>Validation Errors:</strong>
                {errors.map((error, index) => (
                  <div key={index} className="text-sm">{error}</div>
                ))}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Preview Toggle */}
        {parsedPosts.length > 0 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {parsedPosts.length} posts ready to upload
              </Badge>
              {errors.length === 0 && (
                <Badge variant="default" className="bg-green-500">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Valid
                </Badge>
              )}
            </div>
            <Button
              variant="outline"
              onClick={() => setPreviewMode(!previewMode)}
            >
              {previewMode ? 'Hide Preview' : 'Show Preview'}
            </Button>
          </div>
        )}

        {/* Posts Preview */}
        {previewMode && parsedPosts.length > 0 && (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            <h4 className="font-medium">Posts Preview</h4>
            {parsedPosts.map((post, index) => (
              <div key={index} className="p-4 border rounded-lg relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 h-6 w-6 p-0"
                  onClick={() => removePost(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
                <div className="space-y-2">
                  <h5 className="font-medium">{post.title}</h5>
                  <p className="text-sm text-muted-foreground">{post.excerpt}</p>
                                     <div className="flex flex-wrap gap-1">
                     <Badge variant="outline">{post.level}</Badge>
                     <Badge variant="outline">{post.constellation_family}</Badge>
                     <Badge variant="outline">{post.constellation}</Badge>
                     <Badge variant="outline">Difficulty: {post.difficulty} ({getDifficultyName(post.difficulty)})</Badge>
                     <Badge variant="outline">XP: {post.xp_reward}</Badge>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload Button */}
        {parsedPosts.length > 0 && errors.length === 0 && (
          <Button
            onClick={uploadPosts}
            disabled={uploading}
            className="w-full"
            size="lg"
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Uploading...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Upload {parsedPosts.length} Posts
              </>
            )}
          </Button>
        )}

        {/* Instructions */}
        <Alert>
          <FileText className="h-4 w-4" />
          <AlertDescription>
            <strong>CSV Format:</strong> title, content, excerpt, video_url, youtube_id, difficulty, constellation_family, constellation, level, xp_reward, tags
            <br />
            <strong>Level values:</strong> Ignition, Insight, Transformation
            <br />
                         <strong>Difficulty:</strong> 0-10 (0=Blind, 1=Blurred, 2=Fuzzy, 3=Glimpses, 4=Focused, 5=Clear, 6=Zoomed-in, 7=3D, 8=Eagle-eyed, 9=Multi-layered, 10=X-Ray-Clarity)
            <br />
            <strong>Tags:</strong> Comma-separated values
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
};

export default BulkPostUploader; 