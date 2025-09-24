import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle, AlertCircle, BookOpen, Users, Clock, Trophy } from 'lucide-react';
import { importAllContent, getContentSummary, loadAllSchoolContent } from '@/utils/contentLoader';

export const ContentImporter: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [contentSummary, setContentSummary] = useState<any[]>([]);
  const [importResults, setImportResults] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const handlePreviewContent = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const allSchools = await loadAllSchoolContent();
      const summaries = allSchools.map(getContentSummary);
      setContentSummary(summaries);
      setImportStatus('idle');
    } catch (err) {
      setError('Failed to load content preview. Please check if the JSON files are accessible.');
      setImportStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportContent = async () => {
    setIsLoading(true);
    setError('');
    setImportStatus('loading');
    
    try {
      const results = await importAllContent();
      setImportResults(results);
      setImportStatus('success');
      
      // Also update the preview
      const allSchools = await loadAllSchoolContent();
      const summaries = allSchools.map(getContentSummary);
      setContentSummary(summaries);
    } catch (err) {
      setError('Failed to import content. Please try again.');
      setImportStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const getSchoolColor = (school: string) => {
    const colors = {
      ignition: 'bg-red-100 text-red-800',
      insight: 'bg-blue-100 text-blue-800',
      transformation: 'bg-green-100 text-green-800',
      godhood: 'bg-purple-100 text-purple-800'
    };
    return colors[school.toLowerCase() as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getSchoolIcon = (school: string) => {
    const icons = {
      ignition: '🔥',
      insight: '🧠',
      transformation: '🦋',
      godhood: '✨'
    };
    return icons[school.toLowerCase() as keyof typeof icons] || '📚';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Content Population System
          </CardTitle>
          <CardDescription>
            Import comprehensive educational content for all four schools. This will populate the system with lessons, quizzes, and courses.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button 
              onClick={handlePreviewContent} 
              disabled={isLoading}
              variant="outline"
            >
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Preview Content
            </Button>
            
            <Button 
              onClick={handleImportContent} 
              disabled={isLoading}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            >
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Import All Content
            </Button>
          </div>

          {importStatus === 'loading' && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                Importing content...
              </div>
              <Progress value={50} className="w-full" />
            </div>
          )}

          {importStatus === 'success' && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Content imported successfully! The system now contains comprehensive educational material for all schools.
              </AlertDescription>
            </Alert>
          )}

          {importStatus === 'error' && (
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {error}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {contentSummary.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {contentSummary.map((summary) => (
            <Card key={summary.school} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getSchoolIcon(summary.school)}</span>
                    <CardTitle className="text-lg">{summary.school}</CardTitle>
                  </div>
                  <Badge className={getSchoolColor(summary.school)}>
                    {summary.totalCourses} Course{summary.totalCourses !== 1 ? 's' : ''}
                  </Badge>
                </div>
                <CardDescription className="text-sm">
                  {summary.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-blue-500" />
                    <span>{summary.totalChapters} Chapters</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-green-500" />
                    <span>{summary.totalLessons} Lessons</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-orange-500" />
                    <span>{summary.totalQuizzes} Quizzes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    <span>Ready</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {importResults && (
        <Card>
          <CardHeader>
            <CardTitle>Import Results</CardTitle>
            <CardDescription>
              Summary of imported content
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{importResults.courses.length}</div>
                <div className="text-sm text-blue-800">Courses</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{importResults.chapters.length}</div>
                <div className="text-sm text-green-800">Chapters</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{importResults.lessons.length}</div>
                <div className="text-sm text-orange-800">Lessons</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{importResults.quizzes.length}</div>
                <div className="text-sm text-purple-800">Quizzes</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}; 