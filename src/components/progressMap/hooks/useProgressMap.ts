import { useState, useRef, useCallback } from 'react';
import { Section, LessonNode } from '@/types/progressMap';

export const useProgressMap = () => {
  const [currency, setCurrency] = useState(2603);
  const [streak, setStreak] = useState(25);
  const [showFriends, setShowFriends] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMiniMap, setShowMiniMap] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [showAchievements, setShowAchievements] = useState(false);
  const [celebrationVisible, setCelebrationVisible] = useState(false);
  const [hapticFeedback, setHapticFeedback] = useState<number | null>(null);

  const mapRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const [sections, setSections] = useState<Section[]>([
    {
      id: 1,
      title: "Foundation Building",
      color: "from-emerald-500 to-emerald-600",
      bgColor: "from-emerald-50 via-white to-emerald-100",
      lessons: [
        {
          id: 1,
          type: 'lesson',
          title: "Daily Habits",
          completed: true,
          current: false,
          locked: false,
          stars: 3,
          xp: 15,
          difficulty: 'easy',
          estimatedTime: 10,
          description: "Learn to build consistent daily habits that stick"
        },
        {
          id: 2,
          type: 'lesson',
          title: "Goal Setting",
          completed: true,
          current: false,
          locked: false,
          stars: 3,
          xp: 15,
          difficulty: 'easy',
          estimatedTime: 15,
          description: "Master the art of setting and achieving meaningful goals"
        },
        {
          id: 3,
          type: 'bonus',
          title: "Bonus XP",
          completed: true,
          current: false,
          locked: false,
          stars: 1,
          xp: 25,
          difficulty: 'easy',
          estimatedTime: 5,
          description: "Extra practice and bonus rewards"
        },
        {
          id: 4,
          type: 'lesson',
          title: "Energy Mgmt",
          completed: true,
          current: false,
          locked: false,
          stars: 2,
          xp: 15,
          difficulty: 'medium',
          estimatedTime: 20,
          description: "Optimize your energy levels throughout the day"
        },
        {
          id: 5,
          type: 'boss',
          title: "Foundation Master",
          completed: false,
          current: true,
          locked: false,
          stars: 0,
          xp: 50,
          difficulty: 'hard',
          estimatedTime: 30,
          description: "Challenge: Master all foundation concepts"
        }
      ]
    },
    {
      id: 2,
      title: "Skill Development",
      color: "from-blue-500 to-blue-600",
      bgColor: "from-sky-50 via-white to-blue-100",
      lessons: [
        {
          id: 6,
          type: 'lesson',
          title: "Advanced Planning",
          completed: false,
          current: false,
          locked: true,
          stars: 0,
          xp: 20,
          difficulty: 'medium',
          estimatedTime: 25,
          description: "Master advanced project planning techniques"
        },
        {
          id: 7,
          type: 'checkpoint',
          title: "Team Collaboration",
          completed: false,
          current: false,
          locked: true,
          stars: 0,
          xp: 20,
          difficulty: 'medium',
          estimatedTime: 20,
          description: "Learn effective team collaboration skills"
        },
        {
          id: 8,
          type: 'bonus',
          title: "Success Stories",
          completed: false,
          current: false,
          locked: true,
          stars: 0,
          xp: 30,
          difficulty: 'easy',
          estimatedTime: 15,
          description: "Inspiring success stories and case studies"
        },
        {
          id: 9,
          type: 'lesson',
          title: "Communication",
          completed: false,
          current: false,
          locked: true,
          stars: 0,
          xp: 20,
          difficulty: 'medium',
          estimatedTime: 18,
          description: "Develop clear and effective communication"
        },
        {
          id: 10,
          type: 'boss',
          title: "Skill Champion",
          completed: false,
          current: false,
          locked: true,
          stars: 0,
          xp: 60,
          difficulty: 'hard',
          estimatedTime: 45,
          description: "Ultimate challenge: Demonstrate all skill mastery"
        }
      ]
    },
    {
      id: 3,
      title: "Mastery & Leadership",
      color: "from-purple-500 to-purple-600",
      bgColor: "from-purple-50 via-white to-purple-100",
      lessons: [
        {
          id: 11,
          type: 'lesson',
          title: "Leadership",
          completed: false,
          current: false,
          locked: true,
          stars: 0,
          xp: 25,
          difficulty: 'hard',
          estimatedTime: 30,
          description: "Develop strong leadership capabilities"
        },
        {
          id: 12,
          type: 'checkpoint',
          title: "Innovation",
          completed: false,
          current: false,
          locked: true,
          stars: 0,
          xp: 25,
          difficulty: 'hard',
          estimatedTime: 35,
          description: "Learn to drive innovation and creativity"
        },
        {
          id: 13,
          type: 'bonus',
          title: "Mentoring",
          completed: false,
          current: false,
          locked: true,
          stars: 0,
          xp: 40,
          difficulty: 'medium',
          estimatedTime: 25,
          description: "Guide others on their journey to success"
        },
        {
          id: 14,
          type: 'lesson',
          title: "Strategic Thinking",
          completed: false,
          current: false,
          locked: true,
          stars: 0,
          xp: 25,
          difficulty: 'hard',
          estimatedTime: 40,
          description: "Master long-term strategic planning"
        },
        {
          id: 15,
          type: 'boss',
          title: "Master Catalyst",
          completed: false,
          current: false,
          locked: true,
          stars: 0,
          xp: 100,
          difficulty: 'hard',
          estimatedTime: 60,
          description: "Final challenge: Become a true catalyst for change"
        }
      ]
    }
  ]);

  // Zoom and Pan functionality
  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.2, 2));
    setIsZoomed(true);
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.2, 0.5));
    if (zoomLevel <= 0.7) setIsZoomed(false);
  };

  const handlePanStart = useCallback((e: React.MouseEvent) => {
    isDragging.current = true;
    dragStart.current = {
      x: e.clientX - panOffset.x,
      y: e.clientY - panOffset.y
    };
  }, [panOffset]);

  const handlePanMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current) return;
    setPanOffset({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  }, []);

  const handlePanEnd = useCallback(() => {
    isDragging.current = false;
  }, []);

  // Haptic feedback simulation
  const triggerHapticFeedback = (intensity: number) => {
    setHapticFeedback(intensity);
    setTimeout(() => setHapticFeedback(null), 200);
  };

  // Achievement celebration
  const triggerAchievement = () => {
    setCelebrationVisible(true);
    setTimeout(() => setCelebrationVisible(false), 3000);
  };

  const handleLessonClick = (lessonId: number) => {
    triggerHapticFeedback(3);
    setSections(prevSections => prevSections.map(section => ({
      ...section,
      lessons: section.lessons.map(lesson => {
        if (lesson.id === lessonId && !lesson.locked) {
          const newStars = lesson.completed ? lesson.stars : Math.floor(Math.random() * 3) + 1;
          setCurrency(prev => prev + lesson.xp);

          if (newStars === 3 && lesson.type === 'boss') {
            triggerAchievement();
          }
          return {
            ...lesson,
            completed: true,
            current: false,
            stars: newStars
          };
        }
        if (lesson.id === lessonId + 1 && lesson.locked) {
          return {
            ...lesson,
            locked: false,
            current: true
          };
        }
        if (lesson.id === lessonId && lesson.current) {
          return {
            ...lesson,
            current: false
          };
        }
        return lesson;
      })
    })));
  };

  // Filter lessons based on search
  const filteredSections = sections.map(section => ({
    ...section,
    lessons: section.lessons.filter(lesson => 
      lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      lesson.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(section => section.lessons.length > 0);

  // Get current section
  const getCurrentSection = (): Section => {
    const currentLesson = sections.flatMap((s: Section) => s.lessons).find((l: LessonNode) => l.current);
    if (!currentLesson) return sections[0];
    return sections.find((s: Section) => s.lessons.some((l: LessonNode) => l.id === currentLesson.id)) || sections[0];
  };

  return {
    currency,
    streak,
    showFriends,
    setShowFriends,
    searchQuery,
    setSearchQuery,
    showMiniMap,
    setShowMiniMap,
    showMobileMenu,
    setShowMobileMenu,
    isZoomed,
    zoomLevel,
    panOffset,
    showAchievements,
    setShowAchievements,
    celebrationVisible,
    hapticFeedback,
    mapRef,
    sections,
    filteredSections,
    getCurrentSection,
    handleZoomIn,
    handleZoomOut,
    handlePanStart,
    handlePanMove,
    handlePanEnd,
    handleLessonClick
  };
};