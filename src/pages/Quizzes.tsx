import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Brain, 
  Clock, 
  Users, 
  Star, 
  Trophy, 
  Play, 
  CheckCircle, 
  XCircle,
  Target,
  Zap,
  Award,
  BookOpen
} from 'lucide-react';

interface Quiz {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  questionsCount: number;
  timeLimit: number; // in minutes
  xpReward: number;
  attempts: number;
  averageScore: number;
  isCompleted?: boolean;
  bestScore?: number;
  tags: string[];
}

// TODO: Replace mockQuizzes and all quiz state with Supabase quizzes, attempts, and results
// TODO: Add loading and error state for quizzes fetch
// TODO: Add aria-labels and tabIndex to all interactive elements (buttons, filters, etc.)
// TODO: Remove all console.log and debug code
const mockQuizzes: Quiz[] = [
  {
    id: '1',
    title: 'Learning Fundamentals',
    description: 'Test your knowledge of effective learning strategies and techniques.',
    category: 'Learning',
    difficulty: 'beginner',
    questionsCount: 10,
    timeLimit: 15,
    xpReward: 50,
    attempts: 1247,
    averageScore: 78,
    tags: ['learning', 'fundamentals', 'strategies']
  },
  {
    id: '2',
    title: 'Habit Formation Mastery',
    description: 'Advanced quiz on habit formation psychology and implementation.',
    category: 'Habits',
    difficulty: 'intermediate',
    questionsCount: 15,
    timeLimit: 20,
    xpReward: 75,
    attempts: 892,
    averageScore: 65,
    tags: ['habits', 'psychology', 'productivity']
  },
  {
    id: '3',
    title: 'Productivity Systems',
    description: 'Test your knowledge of various productivity systems and methodologies.',
    category: 'Productivity',
    difficulty: 'advanced',
    questionsCount: 20,
    timeLimit: 25,
    xpReward: 100,
    attempts: 567,
    averageScore: 72,
    isCompleted: true,
    bestScore: 85,
    tags: ['productivity', 'systems', 'methodologies']
  },
  {
    id: '4',
    title: 'Goal Setting & Achievement',
    description: 'Quiz on effective goal setting techniques and achievement strategies.',
    category: 'Goals',
    difficulty: 'intermediate',
    questionsCount: 12,
    timeLimit: 18,
    xpReward: 60,
    attempts: 734,
    averageScore: 81,
    tags: ['goals', 'planning', 'achievement']
  },
  {
    id: '5',
    title: 'Time Management Expert',
    description: 'Advanced time management concepts and practical applications.',
    category: 'Productivity',
    difficulty: 'advanced',
    questionsCount: 18,
    timeLimit: 22,
    xpReward: 90,
    attempts: 423,
    averageScore: 68,
    tags: ['time-management', 'productivity', 'efficiency']
  },
  {
    id: '6',
    title: 'Mindfulness & Focus',
    description: 'Test your understanding of mindfulness practices and focus techniques.',
    category: 'Wellness',
    difficulty: 'beginner',
    questionsCount: 8,
    timeLimit: 12,
    xpReward: 40,
    attempts: 1023,
    averageScore: 88,
    isCompleted: true,
    bestScore: 95,
    tags: ['mindfulness', 'focus', 'wellness']
  }
];

const categories = ['All', 'Learning', 'Habits', 'Productivity', 'Goals', 'Wellness'];
const difficulties = ['All', 'beginner', 'intermediate', 'advanced'];

export default function Quizzes() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  // TODO: Replace mockQuizzes and all quiz state with Supabase quizzes, attempts, and results
  // TODO: Add loading and error state for quizzes fetch
  // TODO: Add aria-labels and tabIndex to all interactive elements (buttons, filters, etc.)
  // TODO: Remove all console.log and debug code
  const filteredQuizzes = mockQuizzes.filter(quiz => {
    const matchesCategory = selectedCategory === 'All' || quiz.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'All' || quiz.difficulty === selectedDifficulty;
    return matchesCategory && matchesDifficulty;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return <Target className="h-4 w-4" />;
      case 'intermediate': return <Brain className="h-4 w-4" />;
      case 'advanced': return <Trophy className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Knowledge Quizzes</h1>
        <p className="text-muted-foreground">
          Test your knowledge and earn XP by completing interactive quizzes on various topics.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Brain className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Quizzes</p>
                <p className="text-2xl font-bold">{mockQuizzes.length}</p>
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
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{mockQuizzes.filter(q => q.isCompleted).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Zap className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total XP Earned</p>
                <p className="text-2xl font-bold">
                  {mockQuizzes.filter(q => q.isCompleted).reduce((sum, q) => sum + q.xpReward, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <Award className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg. Score</p>
                <p className="text-2xl font-bold">
                  {Math.round(mockQuizzes.reduce((sum, q) => sum + q.averageScore, 0) / mockQuizzes.length)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-2">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border border-input rounded-md bg-background"
        >
          {categories.map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        <select
          value={selectedDifficulty}
          onChange={(e) => setSelectedDifficulty(e.target.value)}
          className="px-3 py-2 border border-input rounded-md bg-background"
        >
          {difficulties.map(difficulty => (
            <option key={difficulty} value={difficulty}>
              {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Quizzes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredQuizzes.map((quiz) => (
          <Card key={quiz.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getDifficultyIcon(quiz.difficulty)}
                  <Badge className={getDifficultyColor(quiz.difficulty)}>
                    {quiz.difficulty}
                  </Badge>
                </div>
                {quiz.isCompleted && (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                )}
              </div>
              <CardTitle className="text-lg">{quiz.title}</CardTitle>
              <CardDescription className="line-clamp-2">
                {quiz.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Quiz Stats */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span>{quiz.questionsCount} questions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{quiz.timeLimit} min</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{quiz.attempts.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-muted-foreground" />
                    <span>{quiz.averageScore}% avg</span>
                  </div>
                </div>

                {/* Best Score (if completed) */}
                {quiz.isCompleted && quiz.bestScore && (
                  <div className="bg-green-50 p-3 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-green-800">Best Score</span>
                      <span className="text-lg font-bold text-green-600">{quiz.bestScore}%</span>
                    </div>
                    <Progress value={quiz.bestScore} className="mt-2" />
                  </div>
                )}

                {/* Tags */}
                <div className="flex flex-wrap gap-1">
                  {quiz.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>

                {/* XP Reward */}
                <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">XP Reward</span>
                  </div>
                  <span className="text-lg font-bold text-primary">{quiz.xpReward} XP</span>
                </div>

                {/* Action Button */}
                <Button className="w-full" size="lg">
                  <Play className="h-4 w-4 mr-2" />
                  {quiz.isCompleted ? 'Retake Quiz' : 'Start Quiz'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredQuizzes.length === 0 && (
        <div className="text-center py-12">
          <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No quizzes found</h3>
          <p className="text-muted-foreground">
            Try adjusting your filters to find quizzes that match your interests.
          </p>
        </div>
      )}
    </div>
  );
} 