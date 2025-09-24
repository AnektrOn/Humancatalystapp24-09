import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Plus, X, Save, Loader2 } from 'lucide-react';
import { Course, Lesson, Quiz, QuizQuestion } from '@/types/elearning';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'course' | 'lesson' | 'quiz';
  item?: Course | Lesson | Quiz;
  onSave: (data: any) => Promise<void>;
}

const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose, type, item, onSave }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  useEffect(() => {
    if (item) {
      setFormData(item);
      if (type === 'quiz' && (item as Quiz).questions) {
        setQuizQuestions((item as Quiz).questions);
      }
    } else {
      // Reset form for new item
      setFormData(getDefaultFormData());
      setQuizQuestions([]);
    }
  }, [item, type]);

  const getDefaultFormData = () => {
    switch (type) {
      case 'course':
        return {
          title: '',
          description: '',
          instructor: '',
          thumbnail: '',
          totalLessons: 0,
          totalDuration: 0,
          xpReward: 500,
          popularity: 4.5,
          youtubeUrl: ''
        };
      case 'lesson':
        return {
          title: '',
          content: '',
          estimatedTime: 15,
          xpReward: 50,
          order: 1,
          youtubeUrl: ''
        };
      case 'quiz':
        return {
          title: '',
          xpReward: 100,
          questions: []
        };
      default:
        return {};
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addQuizQuestion = () => {
    const newQuestion: QuizQuestion = {
      id: Date.now().toString(),
      question: '',
      options: ['', '', '', ''],
      correct_answer: 0,
      explanation: ''
    };
    setQuizQuestions(prev => [...prev, newQuestion]);
  };

  const updateQuizQuestion = (index: number, field: string, value: any) => {
    const updatedQuestions = [...quizQuestions];
    if (field === 'options') {
      updatedQuestions[index].options = value;
    } else {
      (updatedQuestions[index] as any)[field] = value;
    }
    setQuizQuestions(updatedQuestions);
  };

  const removeQuizQuestion = (index: number) => {
    setQuizQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const dataToSave = type === 'quiz' 
        ? { ...formData, questions: quizQuestions }
        : formData;
      
      await onSave(dataToSave);
      onClose();
    } catch (error) {
      console.error('Error saving:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderCourseForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="title">Course Title</Label>
          <Input
            id="title"
            value={formData.title || ''}
            onChange={(e) => handleInputChange('title', e.target.value)}
            placeholder="Enter course title"
          />
        </div>
        <div>
          <Label htmlFor="instructor">Instructor</Label>
          <Input
            id="instructor"
            value={formData.instructor || ''}
            onChange={(e) => handleInputChange('instructor', e.target.value)}
            placeholder="Enter instructor name"
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description || ''}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Enter course description"
          rows={3}
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="thumbnail">Thumbnail URL</Label>
          <Input
            id="thumbnail"
            value={formData.thumbnail || ''}
            onChange={(e) => handleInputChange('thumbnail', e.target.value)}
            placeholder="Enter thumbnail URL"
          />
        </div>
        <div>
          <Label htmlFor="youtubeUrl">YouTube URL</Label>
          <Input
            id="youtubeUrl"
            value={formData.youtubeUrl || ''}
            onChange={(e) => handleInputChange('youtubeUrl', e.target.value)}
            placeholder="Enter YouTube URL"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="totalLessons">Total Lessons</Label>
          <Input
            id="totalLessons"
            type="number"
            value={formData.totalLessons || 0}
            onChange={(e) => handleInputChange('totalLessons', parseInt(e.target.value))}
          />
        </div>
        <div>
          <Label htmlFor="totalDuration">Duration (minutes)</Label>
          <Input
            id="totalDuration"
            type="number"
            value={formData.totalDuration || 0}
            onChange={(e) => handleInputChange('totalDuration', parseInt(e.target.value))}
          />
        </div>
        <div>
          <Label htmlFor="xpReward">XP Reward</Label>
          <Input
            id="xpReward"
            type="number"
            value={formData.xpReward || 500}
            onChange={(e) => handleInputChange('xpReward', parseInt(e.target.value))}
          />
        </div>
      </div>
    </div>
  );

  const renderLessonForm = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="title">Lesson Title</Label>
        <Input
          id="title"
          value={formData.title || ''}
          onChange={(e) => handleInputChange('title', e.target.value)}
          placeholder="Enter lesson title"
        />
      </div>
      
      <div>
        <Label htmlFor="content">Content</Label>
        <Textarea
          id="content"
          value={formData.content || ''}
          onChange={(e) => handleInputChange('content', e.target.value)}
          placeholder="Enter lesson content"
          rows={6}
        />
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="estimatedTime">Duration (minutes)</Label>
          <Input
            id="estimatedTime"
            type="number"
            value={formData.estimatedTime || 15}
            onChange={(e) => handleInputChange('estimatedTime', parseInt(e.target.value))}
          />
        </div>
        <div>
          <Label htmlFor="xpReward">XP Reward</Label>
          <Input
            id="xpReward"
            type="number"
            value={formData.xpReward || 50}
            onChange={(e) => handleInputChange('xpReward', parseInt(e.target.value))}
          />
        </div>
        <div>
          <Label htmlFor="order">Order</Label>
          <Input
            id="order"
            type="number"
            value={formData.order || 1}
            onChange={(e) => handleInputChange('order', parseInt(e.target.value))}
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="youtubeUrl">YouTube URL</Label>
        <Input
          id="youtubeUrl"
          value={formData.youtubeUrl || ''}
          onChange={(e) => handleInputChange('youtubeUrl', e.target.value)}
          placeholder="Enter YouTube URL"
        />
      </div>
    </div>
  );

  const renderQuizForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="title">Quiz Title</Label>
          <Input
            id="title"
            value={formData.title || ''}
            onChange={(e) => handleInputChange('title', e.target.value)}
            placeholder="Enter quiz title"
          />
        </div>
        <div>
          <Label htmlFor="xpReward">XP Reward</Label>
          <Input
            id="xpReward"
            type="number"
            value={formData.xpReward || 100}
            onChange={(e) => handleInputChange('xpReward', parseInt(e.target.value))}
          />
        </div>
      </div>
      
      <div>
        <div className="flex items-center justify-between mb-4">
          <Label>Questions</Label>
          <Button type="button" onClick={addQuizQuestion} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Question
          </Button>
        </div>
        
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {quizQuestions.map((question, index) => (
            <div key={question.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <Badge variant="outline">Question {index + 1}</Badge>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeQuizQuestion(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="space-y-3">
                <div>
                  <Label>Question</Label>
                  <Input
                    value={question.question}
                    onChange={(e) => updateQuizQuestion(index, 'question', e.target.value)}
                    placeholder="Enter question"
                  />
                </div>
                
                <div>
                  <Label>Options</Label>
                  {question.options.map((option, optionIndex) => (
                    <div key={optionIndex} className="flex items-center gap-2 mt-2">
                      <input
                        type="radio"
                        name={`correct-${index}`}
                        checked={question.correct_answer === optionIndex}
                        onChange={() => updateQuizQuestion(index, 'correct_answer', optionIndex)}
                      />
                      <Input
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...question.options];
                          newOptions[optionIndex] = e.target.value;
                          updateQuizQuestion(index, 'options', newOptions);
                        }}
                        placeholder={`Option ${optionIndex + 1}`}
                      />
                    </div>
                  ))}
                </div>
                
                <div>
                  <Label>Explanation (optional)</Label>
                  <Input
                    value={question.explanation || ''}
                    onChange={(e) => updateQuizQuestion(index, 'explanation', e.target.value)}
                    placeholder="Enter explanation for correct answer"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const getTitle = () => {
    const action = item ? 'Edit' : 'Add';
    const typeName = type.charAt(0).toUpperCase() + type.slice(1);
    return `${action} ${typeName}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getTitle()}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {type === 'course' && renderCourseForm()}
          {type === 'lesson' && renderLessonForm()}
          {type === 'quiz' && renderQuizForm()}
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {item ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AdminModal; 