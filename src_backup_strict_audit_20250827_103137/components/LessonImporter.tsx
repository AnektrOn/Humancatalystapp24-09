import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Download,
  Copy,
  Trash2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { 
  importLessonFromJSON, 
  validateLessonJSON, 
  exampleLessonJSON,
  LessonImportData 
} from '@/utils/lessonImporter';

interface LessonImporterProps {
  onImport: (lessonData: LessonImportData) => void;
  courseId: string;
  chapterId: string;
  orderIndex: number;
}

const LessonImporter: React.FC<LessonImporterProps> = ({ 
  onImport, 
  courseId, 
  chapterId, 
  orderIndex 
}) => {
  const [jsonInput, setJsonInput] = useState('');
  const [parsedData, setParsedData] = useState<LessonImportData | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isValid, setIsValid] = useState(false);
  const { toast } = useToast();

  const handleJsonInput = (value: string) => {
    setJsonInput(value);
    
    try {
      const parsed = JSON.parse(value);
      const validation = validateLessonJSON(parsed);
      
      setValidationErrors(validation.errors);
      setIsValid(validation.valid);
      
      if (validation.valid) {
        setParsedData(parsed);
      } else {
        setParsedData(null);
      }
    } catch (error) {
      setValidationErrors(['Invalid JSON format']);
      setIsValid(false);
      setParsedData(null);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setJsonInput(content);
      handleJsonInput(content);
    };
    reader.readAsText(file);
  };

  const loadExample = () => {
    const example = JSON.stringify(exampleLessonJSON, null, 2);
    setJsonInput(example);
    handleJsonInput(example);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(jsonInput);
    toast({
      title: "Copied to clipboard",
      description: "JSON content has been copied to your clipboard.",
    });
  };

  const clearInput = () => {
    setJsonInput('');
    setParsedData(null);
    setValidationErrors([]);
    setIsValid(false);
  };

  const handleImport = () => {
    if (!parsedData || !isValid) return;

    try {
      onImport(parsedData);
      toast({
        title: "Lesson imported successfully!",
        description: "The lesson has been imported and is ready to use.",
      });
      clearInput();
    } catch (error) {
      toast({
        title: "Import failed",
        description: "There was an error importing the lesson. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Import Lesson from JSON
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="file-upload">Upload JSON File</Label>
              <Input
                id="file-upload"
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Actions</Label>
              <div className="flex gap-2 mt-1">
                <Button variant="outline" size="sm" onClick={loadExample}>
                  <FileText className="w-4 h-4 mr-1" />
                  Load Example
                </Button>
                <Button variant="outline" size="sm" onClick={copyToClipboard} disabled={!jsonInput}>
                  <Copy className="w-4 h-4 mr-1" />
                  Copy
                </Button>
                <Button variant="outline" size="sm" onClick={clearInput} disabled={!jsonInput}>
                  <Trash2 className="w-4 h-4 mr-1" />
                  Clear
                </Button>
              </div>
            </div>
            <div>
              <Label>Import Info</Label>
              <div className="text-sm text-muted-foreground mt-1 space-y-1">
                <div>Course ID: <Badge variant="outline">{courseId}</Badge></div>
                <div>Chapter ID: <Badge variant="outline">{chapterId}</Badge></div>
                <div>Order: <Badge variant="outline">{orderIndex}</Badge></div>
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="json-input">JSON Content</Label>
            <Textarea
              id="json-input"
              value={jsonInput}
              onChange={(e) => handleJsonInput(e.target.value)}
              placeholder="Paste your lesson JSON here or upload a file..."
              className="mt-1 font-mono text-sm"
              rows={15}
            />
          </div>

          {validationErrors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="font-medium mb-2">Validation Errors:</div>
                <ul className="list-disc list-inside space-y-1">
                  {validationErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {isValid && parsedData && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="font-medium mb-2">Lesson Preview:</div>
                <div className="space-y-2 text-sm">
                  <div><strong>Title:</strong> {parsedData.title}</div>
                  <div><strong>Overview:</strong> {parsedData.overview.substring(0, 100)}...</div>
                  <div><strong>Difficulty:</strong> <Badge variant="outline">{parsedData.difficulty_level}</Badge></div>
                  <div><strong>Duration:</strong> {parsedData.duration_minutes} minutes</div>
                  <div><strong>XP Reward:</strong> {parsedData.xp_reward} XP</div>
                  <div><strong>Learning Objectives:</strong> {parsedData.learning_objectives.length} objectives</div>
                  <div><strong>Sections:</strong> {parsedData.sections.length} sections</div>
                  <div><strong>Key Takeaways:</strong> {parsedData.key_takeaways.length} takeaways</div>
                  {parsedData.prerequisites && parsedData.prerequisites.length > 0 && (
                    <div><strong>Prerequisites:</strong> {parsedData.prerequisites.length} items</div>
                  )}
                  {parsedData.quiz && (
                    <div><strong>Quiz:</strong> {parsedData.quiz.questions.length} questions</div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end">
            <Button 
              onClick={handleImport} 
              disabled={!isValid || !parsedData}
              className="min-w-[120px]"
            >
              <Upload className="w-4 h-4 mr-2" />
              Import Lesson
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            JSON Format Reference
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Required Fields:</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li><code>title</code> - Lesson title (string)</li>
                <li><code>overview</code> - Lesson overview/description (string)</li>
                <li><code>learning_objectives</code> - Array of learning objectives with category</li>
                <li><code>sections</code> - Array of lesson sections with content and subsections</li>
                <li><code>key_takeaways</code> - Array of key takeaways with importance</li>
                <li><code>duration_minutes</code> - Estimated reading time (number)</li>
                <li><code>xp_reward</code> - XP points for completion (number)</li>
                <li><code>difficulty_level</code> - beginner, intermediate, or advanced</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Optional Fields:</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li><code>prerequisites</code> - Array of prerequisite knowledge</li>
                <li><code>quiz</code> - Quiz object with categorized questions</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-2">Learning Objective Categories:</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li><code>knowledge</code> - Understanding concepts and facts</li>
                <li><code>analysis</code> - Breaking down complex information</li>
                <li><code>application</code> - Using knowledge in practical situations</li>
                <li><code>evaluation</code> - Making judgments and assessments</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-2">Content Structure:</h4>
              <p className="text-sm text-muted-foreground">
                Lessons are organized into sections with optional subsections. Each section can include examples and detailed explanations. The system automatically converts this structured content into well-formatted markdown.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LessonImporter; 