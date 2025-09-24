import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Trophy, CheckCircle, XCircle, Brain } from 'lucide-react';
import { Quiz, QuizQuestion } from '@/types/elearning';

interface QuizDisplayProps {
  quiz: Quiz;
  onComplete?: (score: number, xpEarned: number) => void;
}

const QuizDisplay: React.FC<QuizDisplayProps> = ({ quiz, onComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const totalQuestions = quiz.questions.length;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Quiz completed
      const correctAnswers = quiz.questions.reduce((count, question, index) => {
        return count + (selectedAnswers[index] === question.correct_answer ? 1 : 0);
      }, 0);
      
      const score = (correctAnswers / totalQuestions) * 100;
      const xpEarned = Math.round((score / 100) * quiz.xp_reward);
      
      setShowResults(true);
      setIsCompleted(true);
      
      if (onComplete) {
        onComplete(score, xpEarned);
      }
    }
  };

  const handleRetake = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers([]);
    setShowResults(false);
    setIsCompleted(false);
  };

  if (showResults) {
    const correctAnswers = quiz.questions.reduce((count, question, index) => {
      return count + (selectedAnswers[index] === question.correct_answer ? 1 : 0);
    }, 0);
    
    const score = (correctAnswers / totalQuestions) * 100;
    const xpEarned = Math.round((score / 100) * quiz.xp_reward);

    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-accent" />
            Quiz Results
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <div className="text-4xl font-bold mb-2">{score.toFixed(0)}%</div>
            <div className="text-muted-foreground">
              {correctAnswers} out of {totalQuestions} correct
            </div>
          </div>
          
          <Progress value={score} className="h-2" />
          
          <div className="flex items-center justify-center gap-2 text-sm">
            <Trophy className="h-4 w-4 text-yellow-500" />
            <span>XP Earned: {xpEarned}</span>
          </div>

          <div className="space-y-3">
            {quiz.questions.map((question, index) => {
              const isCorrect = selectedAnswers[index] === question.correct_answer;
              return (
                <div key={index} className="p-3 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    {isCorrect ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span className="font-medium">Question {index + 1}</span>
                  </div>
                  <p className="text-sm mb-2">{question.question}</p>
                  <div className="text-xs text-muted-foreground">
                    {question.explanation && (
                      <div className="mt-2 p-2 bg-muted/50 rounded">
                        <strong>Explanation:</strong> {question.explanation}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-2">
            <Button onClick={handleRetake} variant="outline" className="flex-1">
              Retake Quiz
            </Button>
            <Button className="flex-1" disabled={isCompleted}>
              {isCompleted ? 'Completed!' : 'Continue'}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-accent" />
          {quiz.title}
        </CardTitle>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Question {currentQuestionIndex + 1} of {totalQuestions}</span>
          <span>XP Reward: {quiz.xp_reward}</span>
        </div>
        <Progress value={progress} className="h-2" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h3 className="font-medium mb-3">{currentQuestion.question}</h3>
          <div className="space-y-2">
            {currentQuestion.options.map((option, index) => (
              <Button
                key={index}
                variant={selectedAnswers[currentQuestionIndex] === index ? "default" : "outline"}
                className="w-full justify-start text-left h-auto p-3"
                onClick={() => handleAnswerSelect(index)}
              >
                <span className="mr-2 font-medium">{String.fromCharCode(65 + index)}.</span>
                {option}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
            disabled={currentQuestionIndex === 0}
          >
            Previous
          </Button>
          <Button
            onClick={handleNext}
            disabled={selectedAnswers[currentQuestionIndex] === undefined}
          >
            {currentQuestionIndex === totalQuestions - 1 ? 'Finish Quiz' : 'Next'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default QuizDisplay; 