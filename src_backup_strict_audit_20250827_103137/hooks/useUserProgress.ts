import { useState, useEffect } from 'react';
import { UserProgress, DailyQuest, AppFeature } from '@/types/elearning';
import { calculateUserLevel, getUnlockedFeatures, getLevelProgress, XP_REWARDS } from '@/config/xpSystem';

const DEFAULT_PROGRESS: UserProgress = {
  totalXP: 0,
  currentLevel: 'ignition',
  unlockedFeatures: ['habits', 'courses', 'stellar-map'],
  coursesEnrolled: ['1'], // Default enrolled in first course
  coursesCompleted: [],
  chaptersCompleted: [],
  lessonsCompleted: [],
  quizzesCompleted: [],
  videosWatched: [],
  challengesCompleted: [],
  tasksCompleted: [],
  achievementsUnlocked: [],
  dailyStreak: 0,
  longestStreak: 0,
  lastActivityDate: new Date(),
  levelProgress: {
    current: 0,
    next: 2000,
    percentage: 0,
  },
};

export const useUserProgress = () => {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [dailyQuests, setDailyQuests] = useState<DailyQuest[]>([]);
  const [isDevMode, setIsDevMode] = useState(() => {
    const saved = localStorage.getItem('devMode');
    return saved ? JSON.parse(saved) : false;
  });

  // Load progress from localStorage
  useEffect(() => {
    const savedProgress = localStorage.getItem('userProgress');
    if (savedProgress) {
      const parsed = JSON.parse(savedProgress);
      setProgress({
        ...parsed,
        lastActivityDate: new Date(parsed.lastActivityDate),
      });
    }
  }, []);

  // Save progress to localStorage
  useEffect(() => {
    localStorage.setItem('userProgress', JSON.stringify(progress));
  }, [progress]);

  // Save dev mode to localStorage
  useEffect(() => {
    localStorage.setItem('devMode', JSON.stringify(isDevMode));
  }, [isDevMode]);

  const addXP = (amount: number, activity: string) => {
    setProgress(prev => {
      const newTotalXP = prev.totalXP + amount;
      const newLevel = calculateUserLevel(newTotalXP);
      const newUnlockedFeatures = getUnlockedFeatures(newTotalXP);
      const levelProgressData = getLevelProgress(newTotalXP);
      
      return {
        ...prev,
        totalXP: newTotalXP,
        currentLevel: newLevel,
        unlockedFeatures: newUnlockedFeatures,
        levelProgress: {
          current: newTotalXP,
          next: levelProgressData.progress === 100 ? newTotalXP : newTotalXP + (2000 - (newTotalXP % 2000)),
          percentage: levelProgressData.progress,
        },
        lastActivityDate: new Date(),
      };
    });
  };

  const completeLesson = (lessonId: string, courseId: string, chapterId: string) => {
    if (!progress.lessonsCompleted.includes(lessonId)) {
      setProgress(prev => ({
        ...prev,
        lessonsCompleted: [...prev.lessonsCompleted, lessonId],
      }));
      addXP(XP_REWARDS.lesson, 'lesson');
      updateDailyQuest('lesson');
    }
  };

  const completeQuiz = (quizId: string) => {
    if (!progress.quizzesCompleted.includes(quizId)) {
      setProgress(prev => ({
        ...prev,
        quizzesCompleted: [...prev.quizzesCompleted, quizId],
      }));
      addXP(XP_REWARDS.quiz, 'quiz');
      updateDailyQuest('quiz');
    }
  };

  const completeChapter = (chapterId: string) => {
    if (!progress.chaptersCompleted.includes(chapterId)) {
      setProgress(prev => ({
        ...prev,
        chaptersCompleted: [...prev.chaptersCompleted, chapterId],
      }));
      addXP(XP_REWARDS.chapter, 'chapter');
    }
  };

  const completeCourse = (courseId: string) => {
    if (!progress.coursesCompleted.includes(courseId)) {
      setProgress(prev => ({
        ...prev,
        coursesCompleted: [...prev.coursesCompleted, courseId],
      }));
      addXP(XP_REWARDS.course, 'course');
    }
  };

  const watchVideo = (videoId: string) => {
    if (!progress.videosWatched.includes(videoId)) {
      setProgress(prev => ({
        ...prev,
        videosWatched: [...prev.videosWatched, videoId],
      }));
      addXP(XP_REWARDS.videoNode, 'video');
      updateDailyQuest('video');
    }
  };

  const completeHabit = () => {
    addXP(XP_REWARDS.habitCompletion, 'habit');
    updateDailyQuest('habit');
  };

  const updateDailyQuest = (type: 'habit' | 'lesson' | 'video' | 'quiz') => {
    setDailyQuests(prev => prev.map(quest => {
      if (quest.type === type && !quest.completed) {
        const newProgress = quest.progress + 1;
        const completed = newProgress >= quest.target;
        
        if (completed && !quest.completed) {
          addXP(quest.xpReward, 'daily-quest');
        }
        
        return { ...quest, progress: newProgress, completed };
      }
      return quest;
    }));
  };

  const isFeatureUnlocked = (feature: AppFeature): boolean => {
    // In dev mode, all features are unlocked
    if (isDevMode) return true;
    return progress.unlockedFeatures.includes(feature);
  };

  const setDevMode = (enabled: boolean) => {
    setIsDevMode(enabled);
  };

  const generateDailyQuests = () => {
    const today = new Date().toDateString();
    const savedQuests = localStorage.getItem(`dailyQuests_${today}`);
    
    if (savedQuests) {
      setDailyQuests(JSON.parse(savedQuests));
      return;
    }

    const newQuests: DailyQuest[] = [
      {
        id: '1',
        type: 'habit',
        title: 'Complete 3 Habits',
        description: 'Maintain your daily routine',
        target: 3,
        progress: 0,
        xpReward: 50,
        completed: false,
        date: new Date(),
      },
      {
        id: '2',
        type: 'lesson',
        title: 'Complete 2 Lessons',
        description: 'Expand your knowledge',
        target: 2,
        progress: 0,
        xpReward: 75,
        completed: false,
        date: new Date(),
      },
      {
        id: '3',
        type: 'video',
        title: 'Watch 1 Video',
        description: 'Explore the Stellar Nexus',
        target: 1,
        progress: 0,
        xpReward: 30,
        completed: false,
        date: new Date(),
      },
    ];

    setDailyQuests(newQuests);
    localStorage.setItem(`dailyQuests_${today}`, JSON.stringify(newQuests));
  };

  useEffect(() => {
    generateDailyQuests();
  }, []);

  return {
    progress,
    dailyQuests,
    addXP,
    completeLesson,
    completeQuiz,
    completeChapter,
    completeCourse,
    watchVideo,
    completeHabit,
    isFeatureUnlocked,
    generateDailyQuests,
    isDevMode,
    setDevMode,
  };
};