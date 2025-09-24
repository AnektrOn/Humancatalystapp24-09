import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  Clock,
  Zap,
  CheckCircle,
  BookOpen,
  Trophy,
  Star,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Eye,
  Bookmark,
  Share2,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RotateCcw,
  Lightbulb,
  Target,
  Award
} from 'lucide-react';
import { Lesson, Quiz, QuizQuestion } from '@/types/elearning';
import { useUserProgress } from '@/hooks/useUserProgress';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const LessonSingle = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();
  const contentRef = useRef<HTMLDivElement>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState<'content' | 'quiz' | 'complete'>('content');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [readingProgress, setReadingProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);

  const { progress, addXP } = useUserProgress();
  const { toast } = useToast();

  // Mock data for demonstration
  const mockLesson: Lesson = {
    id: lessonId || 'l-1',
    title: 'What is Psychological Manipulation?',
    content: `
# What is Psychological Manipulation?

Psychological manipulation is a form of social influence that aims to change the perception or behavior of others through underhanded, deceptive, or even abusive tactics.

## Key Characteristics

1. **Covert Nature**: Manipulation often operates under the radar, making it difficult to detect
2. **Emotional Targeting**: Manipulators target emotions rather than logic
3. **Power Imbalance**: Creates or exploits power differentials
4. **Hidden Agenda**: The manipulator's true intentions are concealed

## Common Manipulation Tactics

### Gaslighting
Making someone question their own reality, memory, or sanity through persistent denial, misdirection, contradiction, and lying.

### Love Bombing
Overwhelming someone with affection, attention, and gifts to gain control and create dependency.

### Silent Treatment
Withholding communication as a form of punishment or control.

### Guilt Tripping
Making someone feel guilty to manipulate their behavior or decisions.

## Why Understanding Manipulation Matters

Recognizing manipulation is crucial for:
- Protecting your mental health
- Maintaining healthy relationships
- Making informed decisions
- Building genuine connections

## Next Steps

In the following lessons, we'll explore specific manipulation techniques and learn how to defend against them.
    `,
    chapter_id: 'ch-1',
    course_id: 'ign-1',
    order_index: 1,
    xp_reward: 50,
    completed: false,
    duration_minutes: 15,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const mockQuiz: Quiz = {
    id: 'quiz-1',
    title: 'Understanding Psychological Manipulation',
    description: 'Test your knowledge of psychological manipulation concepts',
    lesson_id: lessonId || 'l-1',
    questions: [
      {
        id: 'q1',
        question: 'What is the primary characteristic of psychological manipulation?',
        options: [
          'It is always obvious and direct',
          'It operates covertly and is difficult to detect',
          'It only affects weak people',
          'It is always harmful'
        ],
        correct_answer: 1,
        explanation: 'Psychological manipulation is characterized by its covert nature, making it difficult to detect.'
      },
      {
        id: 'q2',
        question: 'Which of the following is NOT a common manipulation tactic?',
        options: [
          'Gaslighting',
          'Love bombing',
          'Open communication',
          'Silent treatment'
        ],
        correct_answer: 2,
        explanation: 'Open communication is the opposite of manipulation. Manipulation tactics are typically covert and deceptive.'
      },
      {
        id: 'q3',
        question: 'What is the purpose of understanding manipulation?',
        options: [
          'To become a better manipulator',
          'To protect your mental health and make informed decisions',
          'To avoid all social interactions',
          'To control others'
        ],
        correct_answer: 1,
        explanation: 'Understanding manipulation helps protect your mental health and enables you to make informed decisions in relationships.'
      }
    ],
    passing_score: 70,
    xp_reward: 25,
    time_limit_minutes: 10,
    completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const mockLessons: Lesson[] = [
    mockLesson,
    { ...mockLesson, id: 'l-2', title: 'Recognizing Manipulation Patterns', order_index: 2 },
    { ...mockLesson, id: 'l-3', title: 'Defense Strategies', order_index: 3 },
  ];

  // Track reading progress
  useEffect(() => {
    const handleScroll = () => {
      if (contentRef.current) {
        const element = contentRef.current;
        const scrollTop = element.scrollTop;
        const scrollHeight = element.scrollHeight - element.clientHeight;
        const progress = (scrollTop / scrollHeight) * 100;
        setReadingProgress(Math.min(progress, 100));
      }
    };

    const contentElement = contentRef.current;
    if (contentElement) {
      contentElement.addEventListener('scroll', handleScroll);
      return () => contentElement.removeEventListener('scroll', handleScroll);
    }
  }, [currentStep]);

  useEffect(() => {
    const fetchLessonData = async () => {
      setLoading(true);
      try {
        // Fetch lesson data from Supabase
        const { data: lessonData, error: lessonError } = await supabase
          .from('lessons')
          .select('*')
          .eq('id', lessonId)
          .single();

        if (lessonError) {
          console.error('Error fetching lesson:', lessonError);
          setLesson(mockLesson);
        } else {
          setLesson(lessonData);
        }

        // Fetch quiz data
        const { data: quizData, error: quizError } = await supabase
          .from('quizzes')
          .select('*, quiz_questions(*)')
          .eq('lesson_id', lessonId)
          .single();

        if (quizError) {
          console.error('Error fetching quiz:', quizError);
          setQuiz(mockQuiz);
        } else {
          setQuiz(quizData);
        }

        // Fetch all lessons for this course to enable navigation
        const { data: lessonsData, error: lessonsError } = await supabase
          .from('lessons')
          .select('*')
          .eq('course_id', lessonData?.course_id || mockLesson.course_id)
          .order('order_index');

        if (lessonsError) {
          console.error('Error fetching lessons:', lessonsError);
          setLessons(mockLessons);
        } else {
          setLessons(lessonsData || mockLessons);
        }

      } catch (error) {
        console.error('Error fetching lesson data:', error);
        setLesson(mockLesson);
        setQuiz(mockQuiz);
        setLessons(mockLessons);
      } finally {
        setLoading(false);
      }
    };

    if (lessonId) {
      fetchLessonData();
    }
  }, [lessonId]);

  const handleQuizAnswer = (questionId: string, answerIndex: number) => {
    setQuizAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }));
  };

  const handleQuizSubmit = async () => {
    if (!quiz) return;

    const totalQuestions = quiz.questions.length;
    const correctAnswers = quiz.questions.filter(question => 
      quizAnswers[question.id] === question.correct_answer
    ).length;
    
    const score = (correctAnswers / totalQuestions) * 100;
    setQuizScore(score);
    setQuizSubmitted(true);

    // Check if quiz is passed
    if (score >= quiz.passing_score) {
      try {
        // Mark lesson as completed
        await completeLesson();
        toast({
          title: "🎉 Lesson Completed!",
          description: `You earned ${lesson?.xp_reward} XP!`,
        });
        setCurrentStep('complete');
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to complete lesson. Please try again.",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Quiz Failed",
        description: `You need ${quiz.passing_score}% to pass. Try again!`,
        variant: "destructive",
      });
    }
  };

  const completeLesson = async () => {
    if (!lesson) return;

    try {
      // Add XP
      addXP(lesson.xp_reward, 'lesson-completion');
      
      // Mark lesson as completed in database
      const { error } = await supabase
        .from('lessons')
        .update({ completed: true })
        .eq('id', lesson.id);

      if (error) {
        console.error('Error completing lesson:', error);
      }
    } catch (error) {
      console.error('Error completing lesson:', error);
    }
  };

  const renderContent = () => {
    if (!lesson) return null;

    // Parse markdown-like content into sections
    const sections = lesson.content.split('\n\n').filter(section => section.trim());

    return (
      <div className="space-y-8">
        {sections.map((section, index) => {
          const isHeading = section.startsWith('#');
          const isSubHeading = section.startsWith('##');
          
          return (
            <div 
              key={index}
              className={`transition-all duration-300 ${
                currentSection === index ? 'ring-2 ring-primary/20 rounded-lg p-4' : ''
              }`}
            >
              {isHeading ? (
                <h1 className="text-3xl font-bold text-primary mb-4">{section.replace('#', '').trim()}</h1>
              ) : isSubHeading ? (
                <h2 className="text-2xl font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  {section.replace('##', '').trim()}
                </h2>
              ) : section.startsWith('###') ? (
                <h3 className="text-xl font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-yellow-500" />
                  {section.replace('###', '').trim()}
                </h3>
              ) : section.startsWith('-') ? (
                <ul className="space-y-2 ml-4">
                  {section.split('\n').map((item, itemIndex) => (
                    <li key={itemIndex} className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                      <span>{item.replace('-', '').trim()}</span>
                    </li>
                  ))}
                </ul>
              ) : section.startsWith('1.') ? (
                <ol className="space-y-2 ml-4">
                  {section.split('\n').map((item, itemIndex) => (
                    <li key={itemIndex} className="flex items-start gap-2">
                      <span className="font-medium text-primary">{itemIndex + 1}.</span>
                      <span>{item.replace(/^\d+\./, '').trim()}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-gray-700 leading-relaxed">{section}</p>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderQuiz = () => {
    if (!quiz) return null;

    return (
      <div className="space-y-8">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <Target className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold">{quiz.title}</h2>
          <p className="text-muted-foreground max-w-md mx-auto">{quiz.description}</p>
        </div>

        <div className="space-y-6">
          {quiz.questions.map((question, index) => (
            <Card key={question.id} className="border-2 hover:border-primary/20 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-medium text-primary">{index + 1}</span>
                  </div>
                  <h3 className="text-lg font-medium leading-relaxed">
                    {question.question}
                  </h3>
                </div>
                
                <div className="space-y-3 ml-11">
                  {question.options.map((option, optionIndex) => (
                    <label
                      key={optionIndex}
                      className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                        quizAnswers[question.id] === optionIndex
                          ? 'border-primary bg-primary/5 shadow-md'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={optionIndex}
                        checked={quizAnswers[question.id] === optionIndex}
                        onChange={() => handleQuizAnswer(question.id, optionIndex)}
                        className="mr-3 w-4 h-4 text-primary"
                        disabled={quizSubmitted}
                      />
                      <span className="text-gray-700">{option}</span>
                    </label>
                  ))}
                </div>

                {quizSubmitted && (
                  <div className={`mt-4 p-4 rounded-lg border-2 ${
                    quizAnswers[question.id] === question.correct_answer
                      ? 'border-green-200 bg-green-50'
                      : 'border-red-200 bg-red-50'
                  }`}>
                    <div className="flex items-center gap-2 font-medium">
                      {quizAnswers[question.id] === question.correct_answer ? (
                        <>
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="text-green-800">Correct!</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-5 h-5 text-red-600" />
                          <span className="text-red-800">Incorrect</span>
                        </>
                      )}
                    </div>
                    <div className="text-sm mt-2 text-gray-700">{question.explanation}</div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-between items-center">
          <div className="text-sm text-muted-foreground">
            Passing score: <span className="font-medium">{quiz.passing_score}%</span>
          </div>
          <Button
            onClick={handleQuizSubmit}
            disabled={Object.keys(quizAnswers).length < quiz.questions.length || quizSubmitted}
            className="min-w-[140px]"
            size="lg"
          >
            {quizSubmitted ? 'Submitted' : 'Submit Quiz'}
          </Button>
        </div>

        {quizScore !== null && (
          <Card className="mt-8 border-2">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-10 h-10 text-primary" />
              </div>
              <div className="text-4xl font-bold mb-2">
                {quizScore}%
              </div>
              <div className="text-xl mb-4">
                {quizScore >= quiz.passing_score ? '🎉 Quiz Passed!' : '❌ Quiz Failed'}
              </div>
              <div className="text-muted-foreground">
                {quizScore >= quiz.passing_score 
                  ? `You earned ${quiz.xp_reward} XP for completing the quiz!`
                  : `You need ${quiz.passing_score}% to pass. Try again!`
                }
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderComplete = () => {
    return (
      <div className="text-center space-y-8">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-3xl font-bold">Lesson Completed!</h2>
          <p className="text-muted-foreground text-lg">
            Congratulations! You've successfully completed this lesson.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 max-w-md mx-auto">
          <Card className="text-center p-4">
            <div className="text-3xl font-bold text-primary">{lesson?.xp_reward}</div>
            <div className="text-sm text-muted-foreground">Lesson XP</div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-3xl font-bold text-primary">{quiz?.xp_reward}</div>
            <div className="text-sm text-muted-foreground">Quiz XP</div>
          </Card>
        </div>

        <div className="flex gap-4 justify-center">
          <Button 
            variant="outline" 
            size="lg"
            onClick={() => {
              const currentLessonIndex = lessons.findIndex(l => l.id === lessonId);
              const prevLesson = lessons[currentLessonIndex - 1];
              if (prevLesson) {
                navigate(`/lessons/${prevLesson.id}`);
              } else {
                navigate(`/courses/${lesson?.course_id}`);
              }
            }}
            disabled={lessons.findIndex(l => l.id === lessonId) === 0}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {lessons.findIndex(l => l.id === lessonId) > 0 ? 'Previous Lesson' : 'Back to Course'}
          </Button>
          <Button
            size="lg"
            onClick={() => {
              const currentLessonIndex = lessons.findIndex(l => l.id === lessonId);
              const nextLesson = lessons[currentLessonIndex + 1];
              if (nextLesson) {
                navigate(`/lessons/${nextLesson.id}`);
              } else {
                navigate(`/courses/${lesson?.course_id}`);
              }
            }}
          >
            <ArrowRight className="w-4 h-4 mr-2" />
            {lessons.findIndex(l => l.id === lessonId) < lessons.length - 1 ? 'Next Lesson' : 'Back to Course'}
          </Button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="container mx-auto px-4 py-6">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Lesson Not Found</h1>
          <p className="text-muted-foreground mb-4">The lesson you're looking for doesn't exist.</p>
          <Button asChild>
            <Link to="/courses">Back to Courses</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-200 z-50">
        <div 
          className="h-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <Button variant="ghost" asChild className="flex items-center gap-2">
              <Link to="/courses">
                <ArrowLeft className="w-4 h-4" />
                Back to Courses
              </Link>
            </Button>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsBookmarked(!isBookmarked)}
                className={isBookmarked ? 'text-yellow-500' : ''}
              >
                <Bookmark className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsAudioEnabled(!isAudioEnabled)}
                className={isAudioEnabled ? 'text-primary' : ''}
              >
                {isAudioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsFullscreen(!isFullscreen)}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold text-gray-900">{lesson.title}</h1>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {lesson.duration_minutes} minutes
                </div>
                <div className="flex items-center gap-1">
                  <Zap className="w-4 h-4" />
                  {lesson.xp_reward} XP
                </div>
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  {Math.round(readingProgress)}% read
                </div>
                {lesson.completed && (
                  <div className="flex items-center gap-1 text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    Completed
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant={lesson.completed ? "default" : "secondary"} className="text-sm">
                {lesson.completed ? "Completed" : "In Progress"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-6">
            <div className={`flex items-center ${currentStep === 'content' ? 'text-primary' : 'text-muted-foreground'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                currentStep === 'content' ? 'bg-primary text-white border-primary' : 'border-gray-300'
              }`}>
                1
              </div>
              <span className="ml-3 font-medium">Content</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
            <div className={`flex items-center ${currentStep === 'quiz' ? 'text-primary' : 'text-muted-foreground'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                currentStep === 'quiz' ? 'bg-primary text-white border-primary' : 'border-gray-300'
              }`}>
                2
              </div>
              <span className="ml-3 font-medium">Quiz</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
            <div className={`flex items-center ${currentStep === 'complete' ? 'text-primary' : 'text-muted-foreground'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                currentStep === 'complete' ? 'bg-primary text-white border-primary' : 'border-gray-300'
              }`}>
                3
              </div>
              <span className="ml-3 font-medium">Complete</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <Card className="shadow-lg border-0">
              <CardContent className="p-8">
                <div 
                  ref={contentRef}
                  className={`prose prose-lg max-w-none ${
                    isFullscreen ? 'min-h-[80vh]' : ''
                  }`}
                  style={{ maxHeight: isFullscreen ? '80vh' : 'auto', overflowY: 'auto' }}
                >
                  {currentStep === 'content' && renderContent()}
                  {currentStep === 'quiz' && renderQuiz()}
                  {currentStep === 'complete' && renderComplete()}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Lesson Info */}
            <Card className="shadow-lg border-0">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Lesson Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Lesson</span>
                  <span className="font-medium">{lesson.order_index}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Duration</span>
                  <span className="font-medium">{lesson.duration_minutes} min</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Lesson XP</span>
                  <span className="font-medium text-primary">{lesson.xp_reward}</span>
                </div>
                {quiz && (
                  <>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Quiz XP</span>
                      <span className="font-medium text-primary">{quiz.xp_reward}</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <Card className="shadow-lg border-0">
              <CardContent className="p-6">
                {currentStep === 'content' && (
                  <div className="space-y-3">
                    <Button 
                      className="w-full"
                      size="lg"
                      onClick={() => setCurrentStep('quiz')}
                    >
                      <Target className="w-4 h-4 mr-2" />
                      Take Quiz
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => {
                        setCurrentSection(0);
                        if (contentRef.current) {
                          contentRef.current.scrollTop = 0;
                        }
                      }}
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Restart Reading
                    </Button>
                  </div>
                )}
                
                {currentStep === 'quiz' && !quizSubmitted && (
                  <div className="space-y-3">
                    <Button 
                      className="w-full"
                      size="lg"
                      onClick={handleQuizSubmit}
                      disabled={Object.keys(quizAnswers).length < (quiz?.questions.length || 0)}
                    >
                      Submit Quiz
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setCurrentStep('content')}
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" />
                      Review Content
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Navigation */}
            <Card className="shadow-lg border-0">
              <CardHeader className="pb-4">
                <CardTitle className="text-sm">Navigation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => {
                    const currentLessonIndex = lessons.findIndex(l => l.id === lessonId);
                    const prevLesson = lessons[currentLessonIndex - 1];
                    if (prevLesson) {
                      navigate(`/lessons/${prevLesson.id}`);
                    } else {
                      navigate(`/courses/${lesson?.course_id}`);
                    }
                  }}
                  disabled={lessons.findIndex(l => l.id === lessonId) === 0}
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => {
                    const currentLessonIndex = lessons.findIndex(l => l.id === lessonId);
                    const nextLesson = lessons[currentLessonIndex + 1];
                    if (nextLesson) {
                      navigate(`/lessons/${nextLesson.id}`);
                    } else {
                      navigate(`/courses/${lesson?.course_id}`);
                    }
                  }}
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonSingle;