import React from 'react';
import { CheckCircle, Star, Book, Crown, Gift, Lock, Hexagon, Clock, Zap, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { LessonNode as LessonNodeType } from '@/types/progressMap';

interface LessonNodeProps {
  lesson: LessonNodeType;
  sectionColor: string;
  position: 'left' | 'right' | 'center';
  onLessonClick: (lessonId: number) => void;
}

export const LessonNode: React.FC<LessonNodeProps> = ({ 
  lesson, 
  sectionColor, 
  position, 
  onLessonClick 
}) => {
  const getNodeStyle = () => {
    const baseStyles = "border-4 border-white flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 hover:rotate-2 shadow-xl";
    if (lesson.completed) {
      return `${baseStyles} bg-gradient-to-br from-green-400 to-green-600 shadow-green-500/40 animate-fade-in`;
    }
    if (lesson.current) {
      return `${baseStyles} bg-gradient-to-br from-cyan-400 to-cyan-600 shadow-cyan-500/50 animate-pulse shadow-2xl`;
    }
    if (lesson.locked) {
      return `${baseStyles} bg-gradient-to-br from-gray-300 to-gray-400 shadow-gray-400/30 cursor-not-allowed hover:scale-100 hover:rotate-0`;
    }
    return `${baseStyles} bg-gradient-to-br ${sectionColor.replace('500', '400').replace('600', '500')} shadow-blue-500/30 hover:shadow-lg`;
  };

  const getNodeShape = () => {
    const size = "w-16 h-16";
    if (lesson.type === 'boss') return `${size} rotate-45 rounded-lg`;
    if (lesson.type === 'checkpoint') return `${size} rounded-none`;
    if (lesson.type === 'bonus') return `${size} rounded-full border-4 border-dashed`;
    return `${size} rounded-full`;
  };

  const getIcon = () => {
    const iconSize = "w-6 h-6";
    const iconClass = lesson.type === 'boss' ? "-rotate-45" : "";

    if (lesson.locked) return <Lock className={`${iconSize} ${iconClass} text-gray-600`} />;
    if (lesson.type === 'boss') return <Crown className={`${iconSize} ${iconClass} text-yellow-200`} />;
    if (lesson.type === 'checkpoint') return <Hexagon className={`${iconSize} ${iconClass} text-blue-200`} />;
    if (lesson.type === 'bonus') return <Gift className={`${iconSize} ${iconClass} text-orange-200`} />;
    if (lesson.completed) return <CheckCircle className={`${iconSize} ${iconClass} text-white`} />;
    return <Book className={`${iconSize} ${iconClass} text-white`} />;
  };

  const getPositionOffset = () => {
    const offsets = ['ml-16', 'mr-20', '', 'ml-12', 'mr-16', 'ml-8', 'mr-12'];
    return offsets[lesson.id % offsets.length];
  };

  const getDifficultyColor = () => {
    switch (lesson.difficulty) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getProgressPercentage = () => {
    if (lesson.completed) return 100;
    if (lesson.current) return 50;
    if (lesson.locked) return 0;
    return 25;
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={`flex flex-col items-center mb-16 transition-all duration-500 group ${getPositionOffset()}`}>
            {/* Node */}
            <div 
              onClick={() => onLessonClick(lesson.id)} 
              className={`relative ${getNodeShape()} ${getNodeStyle()}`}
            >
              {getIcon()}
              
              {/* Difficulty indicator */}
              <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${getDifficultyColor()} rounded-full border-2 border-white flex items-center justify-center`}>
                <span className="text-xs text-white font-bold">
                  {lesson.difficulty === 'easy' ? '1' : lesson.difficulty === 'medium' ? '2' : '3'}
                </span>
              </div>

              {/* Completion glow effect */}
              {lesson.completed && <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400/20 to-green-400/20 animate-pulse"></div>}

              {/* Current lesson indicator */}
              {lesson.current && <div className="absolute -inset-2 rounded-full border-2 border-cyan-400 animate-ping"></div>}
            </div>

            {/* Progress ring */}
            <div className="relative mt-3">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                <path 
                  className="text-gray-300" 
                  strokeDasharray="100, 100" 
                  strokeWidth="3" 
                  fill="none" 
                  stroke="currentColor" 
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                />
                <path 
                  className={lesson.completed ? "text-green-500" : lesson.current ? "text-cyan-500" : "text-blue-500"} 
                  strokeDasharray={`${getProgressPercentage()}, 100`} 
                  strokeWidth="3" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeLinecap="round" 
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-gray-600">{getProgressPercentage()}%</span>
              </div>
            </div>

            {/* Stars */}
            {lesson.completed && lesson.stars > 0 && (
              <div className="flex mt-2 gap-1 animate-fade-in">
                {Array.from({ length: 3 }, (_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 transition-all duration-200 hover:scale-125 ${
                      i < lesson.stars ? 'text-yellow-400 fill-current drop-shadow-lg' : 'text-gray-300'
                    }`} 
                  />
                ))}
              </div>
            )}

            {/* Lesson info */}
            <div className="text-center mt-2 max-w-24 group-hover:scale-105 transition-transform">
              <p className="text-xs font-semibold text-gray-800">{lesson.title}</p>
              <div className="flex items-center justify-center gap-2 mt-1">
                <Badge variant="secondary" className="text-xs px-2 py-0.5">
                  +{lesson.xp} XP
                </Badge>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  {lesson.estimatedTime}m
                </div>
              </div>
            </div>
          </div>
        </TooltipTrigger>
        
        <TooltipContent side="right" className="max-w-sm p-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm">{lesson.title}</h4>
              <Badge variant="outline" className="text-xs capitalize">
                {lesson.type}
              </Badge>
            </div>
            
            <p className="text-sm text-gray-600">{lesson.description}</p>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1">
                <Zap className="w-3 h-3" />
                <span>{lesson.xp} XP</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{lesson.estimatedTime} min</span>
              </div>
              <div className="flex items-center gap-1">
                <Target className="w-3 h-3" />
                <span className="capitalize">{lesson.difficulty}</span>
              </div>
              {lesson.completed && (
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-500" />
                  <span>{lesson.stars}/3 stars</span>
                </div>
              )}
            </div>

            {lesson.locked && (
              <div className="text-xs text-red-600 font-medium">
                Complete previous lessons to unlock
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};