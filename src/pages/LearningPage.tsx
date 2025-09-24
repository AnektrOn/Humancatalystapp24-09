import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { loadUserXP, getAllSchoolUnlockStatuses } from '@/utils/xpUtils';
import { 
  calculateAllCoursesProgress, 
  getUserProgressData, 
  type CourseProgress 
} from '@/services/progressService';

// =====================================================
// 🎨 DESIGN VARIABLES - EASILY EDITABLE STYLING
// =====================================================

const DESIGN_VARS = {
  // Typography
  typography: {
    mainTitle: {
      fontSize: '48px',
      fontWeight: '500',
      color: '#1f2937',
      FontFamily: 'Nunito'
    },
    sectionTitle: {
      fontSize: '24px',
      fontWeight: '600',
      color: '#1f2937'
    },
    schoolTitle: {
        fontSize: '28px',
        fontWeight: '700',
        color: '#1f2937',
        fontFamily: 'Helvetica'
      },
    courseTitle: {
      fontSize: '20px',
      fontWeight: '700',
      color: '#1f2937'
    },
    bodyText: {
      fontSize: '16px',
      fontWeight: '500',
      color: '#6b7280'
    },
    smallText: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#6b7280'
    },
    labelText: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#6b7280'
    }
  },
  
  // Colors
  colors: {
    primary: '#3B82F6',
    secondary: '#8B5CF6',
    accent: '#F59E0B',
    success: '#10B981',
    error: '#ef4444',
    text: {
      primary: '#1f2937',
      secondary: '#6b7280',
      muted: '#9ca3af'
    },
    background: {
      card: 'rgba(255, 255, 255, 0.15)',
      cardSelected: 'rgba(59, 130, 246, 0.2)',
      cardLocked: 'rgba(107, 114, 128, 0.1)',
      button: 'rgba(255, 255, 255, 0.1)',
      buttonActive: 'linear-gradient(135deg, #3B82F6, #8B5CF6)'
    },
    border: {
      default: 'rgba(255, 255, 255, 0.3)',
      selected: 'rgba(59, 130, 246, 0.5)',
      locked: 'rgba(107, 114, 128, 0.2)'
    }
  },
  
  // Spacing
  spacing: {
    xs: '8px',
    sm: '12px',
    md: '16px',
    lg: '20px',
    xl: '24px',
    xxl: '32px',
    xxxl: '48px'
  },
  
  // Border Radius
  borderRadius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    xxl: '24px'
  },
  
  // Shadows
  shadows: {
    card: '0 8px 32px rgba(0, 0, 0, 0.1)',
    cardHover: '0 20px 40px rgba(0, 0, 0, 0.15)',
    cardSelected: '0 8px 32px rgba(59, 130, 246, 0.3)',
    button: '0 4px 16px rgba(59, 130, 246, 0.3)'
  }
};

interface Course {
  course_id: number;
  course_title: string;
  school_name: string;
  masterschool: string;
  difficulty_level: string;
  topic: string;
  duration_hours: number;
  total_lessons: number;
  xp_threshold: number;
  stats_linked: string;
  teacher_id: string;
  lessons?: Array<{ lesson_id: string; lesson_title: string }>;
}

interface SchoolLevel {
  name: string;
  xp_threshold: number;
  icon: string;
  unlocked: boolean;
  currentXP: number;
  description: string;
}

interface Teacher {
  id: string;
  name: string;
}

// =====================================================
// 🖼️ SCHOOL BACKGROUND IMAGES - EASILY EDITABLE
// =====================================================

const SCHOOL_BACKGROUND_IMAGES = {
  'Ignition': {
    static: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop',
    hover: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop'
  },
  'Insight': {
    static: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop',
    hover: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop'
  },
  'Transformation': {
    static: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop',
    hover: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop'
  },
  'Godhood': {
    static: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop',
    hover: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=400&fit=crop'
  }
};

const getSchoolBackgroundImage = (schoolName: string, isHover: boolean = false) => {
  const schoolImages = SCHOOL_BACKGROUND_IMAGES[schoolName as keyof typeof SCHOOL_BACKGROUND_IMAGES] || SCHOOL_BACKGROUND_IMAGES['Ignition'];
  return isHover ? schoolImages.hover : schoolImages.static;
};

const LearningPage: React.FC = () => {
  console.log('🚀 LearningPage component loaded!');
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [schoolLevels, setSchoolLevels] = useState<SchoolLevel[]>([]);
  const [selectedSchool, setSelectedSchool] = useState<string>('all');
  const [selectedStats, setSelectedStats] = useState<string>('all');
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUserXP, setCurrentUserXP] = useState(0); // Will be fetched from database
  const [selectedTab, setSelectedTab] = useState('main'); // Start with main journey selection
  const [userProgress, setUserProgress] = useState<{
    completedLessons: string[];
    completedCourses: string[];
  }>({ completedLessons: [], completedCourses: [] });
  const [courseProgressMap, setCourseProgressMap] = useState<{[key: number]: CourseProgress}>({});

  // Design System: Proper School XP Thresholds
  const SCHOOL_XP_THRESHOLDS = {
    'Ignition': 0,
    'Insight': 15000,
    'Transformation': 30000,
    'Godhood': 99999
  };

  useEffect(() => {
    console.log('🚀 useEffect triggered - loading data...');
    loadData();
    
    // Simple test to see if component is working
    console.log('✅ LearningPage useEffect completed successfully');
  }, []);

  useEffect(() => {
    filterCourses();
  }, [courses, selectedSchool, selectedStats]);

  // Reload user progress when page becomes visible (e.g., returning from lesson)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && selectedTab === 'courses') {
        console.log('🔄 Page became visible, reloading user progress...');
        loadUserProgress();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [selectedTab]);

  // Reload user progress whenever courses tab is selected
  useEffect(() => {
    if (selectedTab === 'courses') {
      console.log('🔄 Courses tab selected, refreshing user progress...');
      loadUserProgress();
    }
  }, [selectedTab]);

  // Calculate course progress whenever user progress or courses change
  useEffect(() => {
    console.log('🚀 useEffect triggered for progress calculation:', {
      coursesLength: courses.length,
      userProgressLength: userProgress.completedLessons.length,
      userProgress: userProgress,
      courses: courses.map(c => ({ id: c.course_id, title: c.course_title }))
    });
    
    if (courses.length > 0 && (userProgress.completedLessons.length > 0 || userProgress.completedLessons.length === 0)) {
      console.log('🔄 Calling calculateAllCoursesProgressLocal...');
      calculateAllCoursesProgressLocal();
    } else {
      console.log('❌ Not calling calculateAllCoursesProgressLocal because:', {
        coursesLength: courses.length,
        userProgressLength: userProgress.completedLessons.length
      });
    }
  }, [userProgress, courses]);


  const loadUserProgress = async () => {
    console.log('🚀 loadUserProgress function called! - USING NEW SERVICE');
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) {
        console.log('❌ No user found, returning early');
        return;
      }

      console.log('🔍 Loading user progress for user:', currentUser.id);

      // Use the new progress service
      const progressData = await getUserProgressData(currentUser.id);
      
      console.log('📋 Loaded user progress:', {
        completedLessons: progressData.completedLessons.length,
        completedCourses: progressData.completedCourses.length
      });

      setUserProgress(progressData);

    } catch (err) {
      console.error('❌ Error loading user progress:', err);
    }
  };

  const calculateCourseProgress = async (courseId: number, courseTitle: string): Promise<CourseProgress> => {
    try {
      // Get current user
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) {
        return { completed: 0, total: 0, percentage: 0 };
      }

      // Use the new progress service
      const { calculateCourseProgress: calculateProgress } = await import('@/services/progressService');
      return await calculateProgress(courseId, courseTitle, currentUser.id);
    } catch (err) {
      console.error('Error calculating course progress:', err);
      return { completed: 0, total: 0, percentage: 0 };
    }
  };

  const calculateAllCoursesProgressLocal = async () => {
    if (courses.length === 0) return;
    
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) {
        console.log('❌ No user found for progress calculation');
        return;
      }

      // Use the new progress service
      const progressMap = await calculateAllCoursesProgress(
        courses.map(course => ({ course_id: course.course_id, course_title: course.course_title })),
        currentUser.id
      );
      
      setCourseProgressMap(progressMap);
    } catch (err) {
      console.error('Error calculating all courses progress:', err);
    }
  };

  const loadData = async () => {
    console.log('🚀 loadData function called!');
    try {
      setLoading(true);
      
      // ROBUST XP LOADING - Never fails, always returns valid XP
      const userXP = await loadUserXP();
      setCurrentUserXP(userXP);
      
      // Load user progress for course completion tracking
      console.log('🔄 About to call loadUserProgress...');
      await loadUserProgress();
      
      // Get all courses from courses_metadata
      const { data: coursesData, error: coursesError } = await supabase
        .from('courses_metadata')
        .select('*');
      
      console.log('Raw courses data:', coursesData);
      console.log('Courses error:', coursesError);
      
      if (coursesError) throw coursesError;
      
      // Get lesson counts for each course using the new progress service
      const coursesWithLessons = await Promise.all(
        (coursesData || []).map(async (course) => {
          console.log(`🔍 Getting lessons for course ${course.course_id} (${course.course_title})`);
          
          // Use the new progress service to get course lessons
          const { getCourseLessons } = await import('@/services/progressService');
          const courseLessonIds = await getCourseLessons(course.course_id, course.course_title);
          
          console.log(`📋 Found ${courseLessonIds.length} lessons for course ${course.course_id}`);
          
          return {
            ...course,
            total_lessons: courseLessonIds.length
          };
        })
      );
      
      console.log('Courses with lessons:', coursesWithLessons);
      console.log('Sample course teacher_id:', coursesWithLessons[0]?.teacher_id);
      setCourses(coursesWithLessons);
      
      // Create school levels with robust unlock status calculation
      const unlockStatuses = getAllSchoolUnlockStatuses(userXP);
      
      const schoolLevelsData: SchoolLevel[] = [
        {
          name: 'Ignition',
          xp_threshold: SCHOOL_XP_THRESHOLDS.Ignition,
          icon: '/icons/school-ignition.svg', // ICON_PLACEHOLDER
          unlocked: unlockStatuses.Ignition,
          currentXP: userXP,
          description: 'Foundation of knowledge and basic principles'
        },
        {
          name: 'Insight',
          xp_threshold: SCHOOL_XP_THRESHOLDS.Insight,
          icon: '/icons/school-insight.svg', // ICON_PLACEHOLDER
          unlocked: unlockStatuses.Insight,
          currentXP: userXP,
          description: 'Advanced understanding and deeper insights'
        },
        {
          name: 'Transformation',
          xp_threshold: SCHOOL_XP_THRESHOLDS.Transformation,
          icon: '/icons/school-transformation.svg', // ICON_PLACEHOLDER
          unlocked: unlockStatuses.Transformation,
          currentXP: userXP,
          description: 'Mastery and personal transformation'
        },
        {
          name: 'Godhood',
          xp_threshold: SCHOOL_XP_THRESHOLDS.Godhood,
          icon: '/icons/school-godhood.svg', // ICON_PLACEHOLDER
          unlocked: unlockStatuses.Godhood,
          currentXP: userXP,
          description: 'Ultimate mastery and enlightenment'
        }
      ];
      
      setSchoolLevels(schoolLevelsData);
      
      // Set default selected school to first unlocked school
      const firstUnlockedSchool = schoolLevelsData.find(school => school.unlocked);
      if (firstUnlockedSchool) {
        setSelectedSchool(firstUnlockedSchool.name);
      }
      
      // Get unique teacher IDs from courses first
      const uniqueTeacherIds = [...new Set(coursesWithLessons.map(course => course.teacher_id).filter(Boolean))];
      console.log('Unique teacher IDs from courses:', uniqueTeacherIds);
      
      // Try to get teacher data from profiles table
      let teachersData = [];
      
      if (uniqueTeacherIds.length > 0) {
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('id, display_name, first_name, last_name, email')
          .in('id', uniqueTeacherIds);
        
        console.log('Profiles data:', profilesData);
        console.log('Profiles error:', profilesError);
        
        if (!profilesError && profilesData) {
          teachersData = profilesData;
        }
      }
      
      // If no profiles data, try to get current user as fallback
      if (teachersData.length === 0) {
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        if (currentUser) {
          teachersData = [{
            id: currentUser.id,
            display_name: currentUser.user_metadata?.display_name || currentUser.user_metadata?.full_name,
            first_name: currentUser.user_metadata?.first_name,
            last_name: currentUser.user_metadata?.last_name,
            email: currentUser.email
          }];
          console.log('Using current user as teacher:', teachersData);
        }
      }
      
      if (teachersData.length > 0) {
        const formattedTeachers = teachersData.map(teacher => ({
          id: teacher.id,
          name: teacher.display_name || 
                (teacher.first_name && teacher.last_name ? `${teacher.first_name} ${teacher.last_name}` : null) ||
                teacher.first_name || 
                teacher.email || 
                'Unknown Teacher'
        }));
        console.log('Formatted teachers:', formattedTeachers);
        setTeachers(formattedTeachers);
      } else {
        console.log('Using fallback teachers - no teacher data found');
        setTeachers([
          { id: '30d7e7b8-2f26-4079-ba98-9d2e9e974126', name: 'Dr. Sarah Chen' }
        ]);
      }
      
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    let filtered = courses;
    
    // Fix: Proper school filtering - only show courses from selected masterschool
    if (selectedSchool !== 'all') {
      filtered = filtered.filter(course => course.masterschool === selectedSchool);
    }
    
    // Fix: Proper stats filtering
    if (selectedStats !== 'all') {
      filtered = filtered.filter(course => 
        course.stats_linked?.includes(selectedStats)
      );
    }
    
    setFilteredCourses(filtered);
  };

  const getStatsOptions = () => {
    const allStats = courses.flatMap(course => 
      course.stats_linked?.split(',').map(s => s.trim()) || []
    );
    return [...new Set(allStats)].filter(Boolean);
  };

  const getTeacherName = (teacherId: string) => {
    console.log('Looking for teacher with ID:', teacherId);
    console.log('Available teachers:', teachers);
    // Convert both to strings for comparison since teacherId might be UUID
    const teacher = teachers.find(t => t.id.toString() === teacherId.toString());
    console.log('Found teacher:', teacher);
    return teacher?.name || 'Unknown Teacher';
  };

  const handleCourseClick = (courseId: number) => {
    navigate(`/app/courses/${courseId}`);
  };

  const handleSchoolClick = (schoolName: string) => {
    const school = schoolLevels.find(s => s.name === schoolName);
    if (school && school.unlocked) {
      // Only allow selection, never deselect (always keep at least one school selected)
      setSelectedSchool(schoolName);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Fuzzy': return 'rgba(139, 92, 246, 0.2)'; // Purple
      case '3D': return 'rgba(59, 130, 246, 0.2)'; // Blue
      case 'Advanced': return 'rgba(245, 158, 11, 0.2)'; // Amber
      default: return 'rgba(107, 114, 128, 0.2)'; // Gray
    }
  };

  const getDifficultyTextColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Fuzzy': return '#7c3aed'; // Purple
      case '3D': return '#1d4ed8'; // Blue
      case 'Advanced': return '#d97706'; // Amber
      default: return '#6b7280'; // Gray
    }
  };

  const getSchoolBackground = (schoolName: string) => {
    // TODO: Implement dark theme detection
    const isDarkTheme = false; // Placeholder for theme detection
    
    const colors = {
      'Ignition': isDarkTheme ? '#FF6B6B' : '#DC2626', // Light red / Deep red
      'Insight': isDarkTheme ? '#4ECDC4' : '#059669', // Light green / Deep green  
      'Transformation': isDarkTheme ? '#45B7D1' : '#1D4ED8', // Light blue / Deep blue
      'Godhood': isDarkTheme ? '#F7DC6F' : '#D97706' // Light gold / Deep gold
    };
    
    return colors[schoolName] || colors['Ignition'];
  };

  const getSchoolVisualStyle = (schoolName: string, isUnlocked: boolean, isSelected: boolean) => {
    // Consistent card size for all schools
    const cardWidth = 300;
    const cardHeight = 320;
    
    const schoolColor = getSchoolBackground(schoolName);
    
    return {
      width: `${cardWidth}px`,
      minWidth: `${cardWidth}px`,
      height: `${cardHeight}px`,
      background: isUnlocked 
        ? (isSelected 
            ? `linear-gradient(135deg, ${schoolColor}40, ${schoolColor}20)`
            : `linear-gradient(135deg, ${schoolColor}20, ${schoolColor}10)`)
        : DESIGN_VARS.colors.background.cardLocked,
      border: isUnlocked 
        ? (isSelected 
            ? `2px solid ${schoolColor}` 
            : `1px solid ${schoolColor}60`)
        : `1px solid ${DESIGN_VARS.colors.border.locked}`,
      boxShadow: isUnlocked 
        ? (isSelected 
            ? `0 8px 32px ${schoolColor}40`
            : `0 4px 16px ${schoolColor}20`)
        : '0 4px 16px rgba(0, 0, 0, 0.05)',
      transform: isSelected ? `scale(1.02)` : `scale(1)`,
      zIndex: isSelected ? 10 : 1,
      position: 'relative'
    };
  };

  if (loading) {
  return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'transparent'
      }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          padding: '40px',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
        }}>
          <h2 style={{ 
            color: '#1f2937', 
            margin: 0, 
            fontSize: '24px',
            fontWeight: '600'
          }}>
            Loading your learning journey...
          </h2>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'transparent'
      }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px',
          padding: '40px',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
        }}>
          <h2 style={{ color: '#ef4444', margin: '0 0 20px 0', fontSize: '24px', fontWeight: '600' }}>
            Oops! Something went wrong
          </h2>
          <p style={{ color: '#6b7280', margin: '0 0 20px 0' }}>{error}</p>
          <button 
            onClick={loadData}
            style={{
              background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 24px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: '600',
              boxShadow: '0 4px 16px rgba(59, 130, 246, 0.3)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(59, 130, 246, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(59, 130, 246, 0.3)';
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      height: '90vh',
      width: '85vw',
      margin: '0 auto',
      padding: '24px',
      background: 'transparent',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: selectedTab === 'main' ? 'center' : 'flex-start',
      alignItems: 'center'
    }}>
      {/* Header - Centered */}
      <div style={{ 
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: selectedTab === 'main' ? '100%' : 'auto',
        width: '100%'
      }}>
        <h1 style={{ 
          fontSize: 'clamp(2rem, 8vw, 4rem)', // Way bigger, responsive
          fontWeight: '300',
          margin: '0 0 32px 0',
          /*background: `linear-gradient(135deg, ${DESIGN_VARS.colors.primary}, ${DESIGN_VARS.colors.secondary})`,*/
          background: `rgb(136, 115, 43)`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontFamily: 'Nunito',
          textTransform: 'uppercase',
          backgroundClip: 'text',
          letterSpacing: '0.1em',
          lineHeight: '1.1',
          textAlign: 'center'
        }}>
          {selectedTab === 'main' ? 'CHOOSE YOUR JOURNEY' : ''}
            </h1>
        {selectedTab === 'main' && (
          <p style={{
            ...DESIGN_VARS.typography.bodyText,
            fontSize: 'clamp(1.2rem, 2vw, 1.8rem)',
            margin: 0,
            maxWidth: '600px',
            textAlign: 'center',
            opacity: 0.8
          }}>
            Select your preferred learning journey and begin your transformation
          </p>
        )}
          </div>

      {/* Journey Cards - Main Selection */}
      {selectedTab === 'main' && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: DESIGN_VARS.spacing.xl,
          maxWidth: '1200px',
          width: '100%',
          marginTop: 'auto',
          marginBottom: '60px'
        }}>
          {/* Courses Journey Card */}
          <div
                    onClick={() => {
                      setSelectedTab('courses');
                      // Reload user progress when switching to courses tab
                      setTimeout(() => loadUserProgress(), 100);
                    }}
                    style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
              backdropFilter: 'blur(20px)',
              borderRadius: '24px',
              padding: '0',
              border: `1px solid rgba(255,255,255,0.2)`,
              cursor: 'pointer',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
              overflow: 'hidden',
              position: 'relative',
              fontFamily:'Helvetica',
              fontWeight:'200',
              height: '400px',
              display: 'flex',
              flexDirection: 'column'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 16px 48px rgba(0,0,0,0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.1)';
            }}
          >
            {/* Background Image - Top 70% */}
            <div style={{
              height: '70%',
              background: 'url("https://humancatalystprogram.com/wp-content/uploads/2025/09/adc970ace937f9220d9aed66ccdfa8f3.jpg")', // Replace with your Courses background image
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {/* Dark overlay for better text readability */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(135deg, rgba(0,0,0,0.3), rgba(0,0,0,0.1))',
                zIndex: 1
              }} />
              
              {/* Overlay text */}
              <div style={{
                position: 'absolute',
                top: '20px',
                left: '20px',
                color: 'white',
                fontSize: '14px',
                fontWeight: '500',
                opacity: 0.9,
                zIndex: 2
              }}>
                Learn. Grow. Master.
              </div>
            </div>
            
            {/* Content Section - Bottom 30% */}
            <div style={{
              height: '30%',
              background: 'rgba(0,0,0,0.8)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                <h3 style={{
                  fontSize: '24px',
                  fontWeight: '400',
                  color: 'white',
                  margin: '0 0 8px 0',
                  textAlign: 'left'
                }}>
                  Courses
                </h3>
                <p style={{
                  fontSize: '14px',
                  color: 'rgba(255,255,255,0.8)',
                  margin: '0 0 16px 0',
                  lineHeight: '1.4',
                  textAlign: 'left'
                }}>
                  Take the traditional path that works like a library. Access content based on your XP level.
                </p>
              </div>
              <button style={{
                background: 'transparent',
                border: '1px solid white',
                borderRadius: '8px',
                padding: '8px 16px',
                color: 'white',
                fontSize: '12px',
                fontWeight: '500',
                cursor: 'pointer',
                alignSelf: 'flex-start',
                transition: 'all 0.3s ease'
              }}>
                Start Learning
              </button>
            </div>
          </div>

          {/* Stellar Nexus Journey Card */}
          <div
            onClick={() => setSelectedTab('stellarnexus')}
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
              backdropFilter: 'blur(20px)',
              borderRadius: '24px',
              padding: '0',
              border: `1px solid rgba(255,255,255,0.2)`,
              cursor: 'pointer',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
              overflow: 'hidden',
              position: 'relative',
              height: '400px',
              display: 'flex',
              flexDirection: 'column'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 16px 48px rgba(0,0,0,0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.1)';
            }}
          >
            {/* Background Image - Top 70% */}
            <div style={{
              height: '70%',
              background: 'url("https://humancatalystprogram.com/wp-content/uploads/2025/09/f6270a8e41992dcccf6bf004989c1a77.jpg")', // Replace with your Stellar Nexus background image
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {/* Dark overlay for better text readability */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(135deg, rgba(0,0,0,0.3), rgba(0,0,0,0.1))',
                zIndex: 1
              }} />
              
              {/* Overlay text */}
              <div style={{
                position: 'absolute',
                top: '20px',
                left: '20px',
                color: 'white',
                fontSize: '14px',
                fontWeight: '400',
                opacity: 0.9,
                zIndex: 2
              }}>
                Explore. Connect. Discover.
              </div>
            </div>
            
            {/* Content Section - Bottom 30% */}
            <div style={{
              height: '30%',
              background: 'rgba(0,0,0,0.8)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                <h3 style={{
                  fontSize: '24px',
                  fontWeight: '500',
                  color: 'white',
                  margin: '0 0 8px 0',
                  textAlign: 'left'
                }}>
                  Stellar Nexus
                </h3>
                <p style={{
                  fontSize: '14px',
                  color: 'rgba(255,255,255,0.8)',
                  margin: '0 0 16px 0',
                  lineHeight: '1.4',
                  textAlign: 'left'
                }}>
                  Experience our unique 3D map navigation. Each node represents a video that rewards XP.
                </p>
              </div>
              <button style={{
                background: 'transparent',
                border: '1px solid white',
                borderRadius: '8px',
                padding: '8px 16px',
                color: 'white',
                fontSize: '12px',
                fontWeight: '500',
                cursor: 'pointer',
                alignSelf: 'flex-start',
                transition: 'all 0.3s ease'
              }}>
                Explore Now
              </button>
            </div>
          </div>

          {/* Roadmap Journey Card */}
          <div
            onClick={() => setSelectedTab('roadmap')}
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
              backdropFilter: 'blur(20px)',
              borderRadius: '24px',
              padding: '0',
              border: `1px solid rgba(255,255,255,0.2)`,
              cursor: 'pointer',
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
              overflow: 'hidden',
              position: 'relative',
              height: '400px',
              display: 'flex',
              flexDirection: 'column'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 16px 48px rgba(0,0,0,0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.1)';
            }}
          >
            {/* Background Image - Top 70% */}
            <div style={{
              height: '70%',
              background: 'url("https://humancatalystprogram.com/wp-content/uploads/2025/09/4d22c29b479d0980bb697032d3a79d4e.jpg")', // Replace with your Roadmap background image
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {/* Dark overlay for better text readability */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(135deg, rgba(0,0,0,0.3), rgba(0,0,0,0.1))',
                zIndex: 1
              }} />
              
              {/* Overlay text */}
              <div style={{
                position: 'absolute',
                top: '20px',
                left: '20px',
                color: 'white',
                fontSize: '14px',
                fontWeight: '500',
                opacity: 0.9,
                zIndex: 2
              }}>
                Guided. Structured. Mastery.
              </div>
            </div>
            
            {/* Content Section - Bottom 30% */}
            <div style={{
              height: '30%',
              background: 'rgba(0,0,0,0.8)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                <h3 style={{
                  fontSize: '24px',
                  fontWeight: '500',
                  color: 'white',
                  margin: '0 0 8px 0',
                  textAlign: 'left'
                }}>
                  Roadmap
                </h3>
                <p style={{
                  fontSize: '14px',
                  color: 'rgba(255,255,255,0.8)',
                  margin: '0 0 16px 0',
                  lineHeight: '1.4',
                  textAlign: 'left'
                }}>
                  Follow the guided path, one lesson at a time. The order is specifically designed to make you a master.
                </p>
              </div>
              <button style={{
                background: 'transparent',
                border: '1px solid white',
                borderRadius: '8px',
                padding: '8px 16px',
                color: 'white',
                fontSize: '12px',
                fontWeight: '500',
                cursor: 'pointer',
                alignSelf: 'flex-start',
                transition: 'all 0.3s ease'
              }}>
                Start Journey
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Courses Tab Content */}
      {selectedTab === 'courses' && (
        <div style={{
          height: '100vh',
          width: '80vw',
          margin: '0 auto',
          padding: `${DESIGN_VARS.spacing.xl} ${DESIGN_VARS.spacing.xl} 0 ${DESIGN_VARS.spacing.xl}`,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'auto'
        }}>
          

          {/* Back Button */}
          <button
            onClick={() => setSelectedTab('main')}
            style={{
              background: 'transparent',
              border: `1px solid ${DESIGN_VARS.colors.border.default}`,
              borderRadius: DESIGN_VARS.borderRadius.md,
              padding: `${DESIGN_VARS.spacing.sm} ${DESIGN_VARS.spacing.md}`,
              color: DESIGN_VARS.colors.text.primary,
              cursor: 'pointer',
              marginBottom: DESIGN_VARS.spacing.xl,
              alignSelf: 'flex-start'
            }}
          >
            ← Back to Journey Selection
          </button>

          {/* School Level Cards */}
          <div style={{ marginBottom: '48px' }}>
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: DESIGN_VARS.spacing.lg,
              marginBottom: DESIGN_VARS.spacing.xl,
              background: 'transparent' // No background on container
            }}>
          {schoolLevels.map((school) => (
            <div
              key={school.name}
              onClick={() => handleSchoolClick(school.name)}
              style={{
                background: school.unlocked 
                  ? `linear-gradient(135deg, ${getSchoolBackground(school.name)}15, ${getSchoolBackground(school.name)}05)`
                  : 'linear-gradient(135deg, #f8f9fa, #e9ecef)',
                border: school.unlocked 
                  ? `2px solid ${getSchoolBackground(school.name)}30`
                  : '2px solid #dee2e6',
                borderRadius: '20px',
                padding: '32px 24px',
                cursor: school.unlocked ? 'pointer' : 'not-allowed',
                transition: 'all 0.3s ease',
                opacity: school.unlocked ? 1 : 0.5,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                textAlign: 'center',
                minHeight: '280px',
                width: '260px',
                boxShadow: school.unlocked 
                  ? `0 8px 32px ${getSchoolBackground(school.name)}20`
                  : '0 4px 16px rgba(0, 0, 0, 0.08)'
              }}
              onMouseEnter={(e) => {
                if (school.unlocked) {
                  e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                  const schoolColor = getSchoolBackground(school.name);
                  e.currentTarget.style.boxShadow = `0 16px 48px ${schoolColor}25`;
                }
              }}
              onMouseLeave={(e) => {
                if (school.unlocked) {
                  e.currentTarget.style.transform = selectedSchool === school.name ? 'translateY(-2px) scale(1.01)' : 'translateY(0) scale(1)';
                  const schoolColor = getSchoolBackground(school.name);
                  e.currentTarget.style.boxShadow = school.unlocked 
                    ? (selectedSchool === school.name 
                        ? `0 12px 36px ${schoolColor}30`
                        : `0 8px 32px ${schoolColor}20`)
                    : '0 4px 16px rgba(0, 0, 0, 0.08)';
                }
              }}
            >
              {/* Icon with Circular Progress Bar */}
              <div style={{
                position: 'relative',
                width: '120px',
                height: '120px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: DESIGN_VARS.spacing.xl
              }}>
                {/* Circular Progress Bar Background */}
                <svg
                  width="100"
                  height="100"
                  style={{
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
                    transform: 'rotate(-90deg)'
                  }}
                >
                  {/* Background circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke="rgba(0, 0, 0, 0.1)"
                    strokeWidth="3"
                    fill="none"
                  />
                  {/* Progress circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke={school.unlocked ? getSchoolBackground(school.name) : '#6b7280'}
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (1 - (school.currentXP / school.xp_threshold))}`}
                    style={{
                      transition: 'stroke-dashoffset 0.8s ease-in-out'
                    }}
                  />
                </svg>
                
                {/* Icon Container */}
                <div style={{
                  width: '60px',
                  height: '60px',
                  background: school.unlocked ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.5)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: school.unlocked ? '0 4px 16px rgba(0, 0, 0, 0.1)' : '0 2px 8px rgba(0, 0, 0, 0.05)',
                  filter: school.unlocked ? 'none' : 'grayscale(100%)',
                  transition: 'all 0.3s ease'
                }}>
                  {school.name === 'Ignition' && (
                    <img 
                      src="/icons/Ignition icon.webp" 
                      alt="Ignition" 
                      width="32" 
                      height="32"
                      style={{ filter: school.unlocked ? 'none' : 'grayscale(100%)' }}
                    />
                  )}
                  {school.name === 'Insight' && (
                    <img 
                      src="/icons/insight icon.webp" 
                      alt="Insight" 
                      width="32" 
                      height="32"
                      style={{ filter: school.unlocked ? 'none' : 'grayscale(100%)' }}
                    />
                  )}
                  {school.name === 'Transformation' && (
                    <img 
                      src="/icons/transfo icon.webp" 
                      alt="Transformation" 
                      width="32" 
                      height="32"
                      style={{ filter: school.unlocked ? 'none' : 'grayscale(100%)' }}
                    />
                  )}
                  {school.name === 'Godhood' && (
                    <img 
                      src="/icons/godmode icon.webp" 
                      alt="Godhood" 
                      width="32" 
                      height="32"
                      style={{ filter: school.unlocked ? 'none' : 'grayscale(100%)' }}
                    />
                  )}
                </div>
              </div>
              

              {/* Content Section */}
              <div style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h2 style={{ 
                  color: school.unlocked ? '#1f2937' : '#9ca3af',
                  margin: '0 0 6px 0',
                  fontWeight: '600',
                  fontSize: '18px',
                  letterSpacing: '0.5px'
                }}>
                  {school.name}
                </h2>
                
                <p style={{ 
                  color: school.unlocked ? '#6b7280' : '#9ca3af',
                  margin: '0 0 16px 0',
                  lineHeight: '1.4',
                  fontSize: '11px',
                  opacity: 0.8
                }}>
                  {school.description}
                </p>
              </div>

              {/* XP Progress Footer */}
              <div style={{ 
                textAlign: 'center',
                padding: '12px 0 0 0',
                borderTop: school.unlocked ? `1px solid ${getSchoolBackground(school.name)}20` : '1px solid #e5e7eb'
              }}>
                <div style={{ 
                  fontSize: '10px', 
                  color: school.unlocked ? '#6b7280' : '#9ca3af',
                  fontWeight: '500',
                  marginBottom: '2px'
                }}>
                  {school.currentXP.toLocaleString()} / {school.xp_threshold.toLocaleString()} XP
                </div>
                <div style={{ 
                  fontSize: '14px', 
                  color: school.unlocked ? getSchoolBackground(school.name) : '#9ca3af',
                  fontWeight: '700'
                }}>
                  {Math.round((school.currentXP / school.xp_threshold) * 100)}%
                </div>
              </div>
              
              {!school.unlocked && (
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  background: 'rgba(239, 68, 68, 0.9)',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Locked
                </div>
              )}
              
              {school.unlocked && selectedSchool === school.name && (
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  boxShadow: '0 4px 16px rgba(59, 130, 246, 0.3)'
                }}>
                  Selected
                </div>
              )}
            </div>
              ))}
            </div>
          </div>

          {/* Skills Filter Dropdown */}
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ 
              fontSize: '20px', 
              fontWeight: '600', 
              color: '#1f2937', 
              marginBottom: '16px' 
            }}>
              Filter by Skills
            </h3>
            <select
              value={selectedStats}
              onChange={(e) => setSelectedStats(e.target.value)}
              style={{
                background: DESIGN_VARS.colors.background.card,
                backdropFilter: 'blur(20px)',
                border: `1px solid ${DESIGN_VARS.colors.border.default}`,
                borderRadius: DESIGN_VARS.borderRadius.md,
                padding: `${DESIGN_VARS.spacing.sm} ${DESIGN_VARS.spacing.md}`,
                color: DESIGN_VARS.colors.text.primary,
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                minWidth: '200px',
                boxShadow: DESIGN_VARS.shadows.card
              }}
            >
              <option value="all">All Skills</option>
              {getStatsOptions().map((stat) => (
                <option key={stat} value={stat}>{stat.replace('_', ' ').toUpperCase()}</option>
              ))}
            </select>
        </div>

      {/* Courses Grid */}
      <div>
        <h3 style={{ 
          fontSize: '24px', 
          fontWeight: '600', 
          color: '#1f2937', 
          marginBottom: '24px' 
        }}>
          {selectedSchool === 'all' ? 'All Courses' : `${selectedSchool} Courses`} 
          <span style={{ 
            color: '#6b7280', 
            fontWeight: '500',
            fontSize: '18px',
            marginLeft: '8px'
          }}>
            ({filteredCourses.length})
          </span>
        </h3>
        
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', 
            gap: '24px' 
          }}>
          {filteredCourses.map((course) => (
            <div
              key={course.course_id}
              onClick={() => handleCourseClick(course.course_id)}
              style={{
                borderRadius: '16px',
                overflow: 'hidden',
                position: 'relative',
                width: '100%',
                height: '400px',
                cursor: 'pointer',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
                e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.15)';
                
                // Show State 2 (split design)
                const state1 = e.currentTarget.querySelector('.state1') as HTMLElement;
                const state2 = e.currentTarget.querySelector('.state2') as HTMLElement;
                
                if (state1) state1.style.display = 'none';
                if (state2) state2.style.display = 'flex';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1)';
                
                // Show State 1 (full-bleed design)
                const state1 = e.currentTarget.querySelector('.state1') as HTMLElement;
                const state2 = e.currentTarget.querySelector('.state2') as HTMLElement;
                
                if (state1) state1.style.display = 'flex';
                if (state2) state2.style.display = 'none';
              }}
            >
              {/* STATE 1: Full-bleed design with white text on dark overlay */}
              <div className="state1" style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `url(${getSchoolBackgroundImage(course.masterschool, false)})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '24px'
              }}>
                {/* Dark overlay for text readability */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'linear-gradient(135deg, rgba(0,0,0,0.4), rgba(0,0,0,0.6))',
                  zIndex: 1
                }} />

                {/* Top Section - Title, Author, and Resume Button */}
                <div style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start'
                }}>
                  <div>
                    <h3 style={{ 
                      fontSize: '24px',
                      fontWeight: '700',
                      color: 'white',
                      margin: '0 0 8px 0',
                      lineHeight: '1.2'
                    }}>
                      {course.course_title}
                    </h3>
                    <p style={{ 
                      fontSize: '16px',
                      color: 'rgba(255, 255, 255, 0.9)',
                      margin: '0',
                      fontWeight: '500'
                    }}>
                      by {getTeacherName(course.teacher_id)}
                    </p>
      </div>

                  {/* Resume Reading Button */}
                  <button style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    borderRadius: '20px',
                    padding: '8px 16px',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                  }}
                  >
                    Resume Reading
                  </button>
      </div>

                {/* Bottom Section - Progress Statistics Bar (3 stats, no avg session) */}
                <div style={{
                  position: 'relative',
                  zIndex: 2,
                  background: 'rgba(0, 0, 0, 0.4)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '12px',
                  padding: '16px 20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  {/* Progress */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flex: 1,
                    borderRight: '1px solid rgba(255, 255, 255, 0.2)',
                    paddingRight: '20px'
                  }}>
                    <div style={{
                      fontSize: '20px',
                      fontWeight: '700',
                      color: 'white',
                      margin: '0 0 4px 0'
                    }}>
                      {(() => {
                        const progress = courseProgressMap[course.course_id];
                        if (course.course_title.includes('Shock Doctrine')) {
                          console.log(`🎯 DISPLAYING Shock Doctrine progress:`, {
                            courseId: course.course_id,
                            courseTitle: course.course_title,
                            progressFromMap: progress,
                            displayValue: progress?.percentage || 0
                          });
                        }
                        return `${progress?.percentage || 0}%`;
                      })()}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: 'rgba(255, 255, 255, 0.8)',
                      margin: '0'
                    }}>
                      Progress
                    </div>
                  </div>

                  {/* Lessons Count */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flex: 1,
                    borderRight: '1px solid rgba(255, 255, 255, 0.2)',
                    paddingRight: '20px'
                  }}>
                    <div style={{
                      fontSize: '20px',
                      fontWeight: '700',
                      color: 'white',
                      margin: '0 0 4px 0'
                    }}>
                      {course.total_lessons}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: 'rgba(255, 255, 255, 0.8)',
                      margin: '0'
                    }}>
                      Lessons
                    </div>
                  </div>

                  {/* XP Reward */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flex: 1
                  }}>
                    <div style={{
                      fontSize: '20px',
                      fontWeight: '700',
                      color: 'white',
                      margin: '0 0 4px 0'
                    }}>
                      {course.xp_threshold}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: 'rgba(255, 255, 255, 0.8)',
                      margin: '0'
                    }}>
                      XP Reward
                    </div>
                  </div>
                </div>
              </div>

              {/* STATE 2: Split design with white panel below */}
              <div className="state2" style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'none',
                flexDirection: 'column'
              }}>
                {/* Top Image Area (60-70%) */}
                <div style={{
                  height: '65%',
                  position: 'relative',
                  background: `url(${getSchoolBackgroundImage(course.masterschool, true)})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}>
                  {/* No navigation arrows or pagination dots */}
                </div>

                {/* White Content Panel Below (35%) */}
                <div style={{
                  height: '35%',
                  background: 'white',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  {/* Title and Author */}
                  <div>
                    <h3 style={{ 
                      fontSize: '20px',
                      fontWeight: '700',
                      color: '#1f2937',
                      margin: '0 0 8px 0',
                      lineHeight: '1.2'
                    }}>
                      {course.course_title}
                    </h3>
                    <p style={{ 
                      fontSize: '14px',
                      color: '#6b7280',
                      margin: '0 0 12px 0',
                      fontWeight: '500'
                    }}>
                      by {getTeacherName(course.teacher_id)}
                    </p>
                    
                    {/* Course Description */}
                    <p style={{
                      fontSize: '12px',
                      color: '#6b7280',
                      margin: '0 0 16px 0',
                      lineHeight: '1.4',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {course.topic || 'Discover the secrets of mastery through this comprehensive course designed to transform your understanding and skills...'}
                    </p>
                  </div>

                  {/* Statistics and Button (3 stats, no avg session) */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    {/* Statistics */}
                    <div style={{
                      display: 'flex',
                      gap: '24px',
                      flex: 1
                    }}>
                      {/* Progress */}
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                      }}>
                        <div style={{
                          fontSize: '18px',
                          fontWeight: '700',
                          color: '#1f2937',
                          margin: '0 0 2px 0'
                        }}>
                          {(() => {
                            const progress = courseProgressMap[course.course_id];
                            if (course.course_title.includes('Shock Doctrine')) {
                              console.log(`🎯 DISPLAYING Shock Doctrine progress (State 2):`, {
                                courseId: course.course_id,
                                progressFromMap: progress,
                                displayValue: progress?.percentage || 0
                              });
                            }
                            return `${progress?.percentage || 0}%`;
                          })()}
                        </div>
                        <div style={{
                          fontSize: '10px',
                          color: '#6b7280',
                          margin: '0'
                        }}>
                          Progress
                        </div>
                      </div>

                      {/* Lessons Count */}
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                      }}>
                        <div style={{
                          fontSize: '18px',
                          fontWeight: '700',
                          color: '#1f2937',
                          margin: '0 0 2px 0'
                        }}>
                          {course.total_lessons}
                        </div>
                        <div style={{
                          fontSize: '10px',
                          color: '#6b7280',
                          margin: '0'
                        }}>
                          Lessons
                        </div>
                      </div>

                      {/* XP Reward */}
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                      }}>
                        <div style={{
                          fontSize: '18px',
                          fontWeight: '700',
                          color: '#1f2937',
                          margin: '0 0 2px 0'
                        }}>
                          {course.xp_threshold}
                        </div>
                        <div style={{
                          fontSize: '10px',
                          color: '#6b7280',
                          margin: '0'
                        }}>
                          XP Reward
                        </div>
                      </div>
                    </div>

                    {/* Resume Button */}
                    <button style={{
                      background: '#e5e5e5',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '8px 16px',
                      color: '#1f2937',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      whiteSpace: 'nowrap'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#d1d1d1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#e5e5e5';
                    }}
                    >
                      Resume Reading
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {filteredCourses.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '80px 20px',
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(20px)',
            borderRadius: '24px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{
              fontSize: '48px',
              marginBottom: '16px'
            }}>
              🔍
            </div>
            <h3 style={{ 
              color: '#1f2937', 
              margin: '0 0 12px 0',
              fontSize: '24px',
              fontWeight: '600'
            }}>
              No courses found
            </h3>
            <p style={{ 
              color: '#6b7280', 
              margin: 0,
              fontSize: '16px'
            }}>
              Try adjusting your filters to discover more learning opportunities.
            </p>
          </div>
        )}
          </div>
        </div>
      )}

      {/* Stellar Nexus Tab Content */}
      {selectedTab === 'stellarnexus' && (
        <div style={{ textAlign: 'center', padding: DESIGN_VARS.spacing.xxxl }}>
          <button
            onClick={() => setSelectedTab('main')}
            style={{
              background: 'transparent',
              border: `1px solid ${DESIGN_VARS.colors.border.default}`,
              borderRadius: DESIGN_VARS.borderRadius.md,
              padding: `${DESIGN_VARS.spacing.sm} ${DESIGN_VARS.spacing.md}`,
              color: DESIGN_VARS.colors.text.primary,
              cursor: 'pointer',
              marginBottom: DESIGN_VARS.spacing.xl
            }}
          >
            ← Back to Journey Selection
          </button>
          <h2 style={{ ...DESIGN_VARS.typography.sectionTitle, color: DESIGN_VARS.colors.text.primary }}>
            Stellar Nexus - Coming Soon
          </h2>
          <p style={{ ...DESIGN_VARS.typography.bodyText, color: DESIGN_VARS.colors.text.secondary }}>
            The 3D navigation experience is under development.
          </p>
        </div>
      )}

      {/* Roadmap Tab Content */}
      {selectedTab === 'roadmap' && (
        <div style={{ textAlign: 'center', padding: DESIGN_VARS.spacing.xxxl }}>
          <button
            onClick={() => setSelectedTab('main')}
            style={{
              background: 'transparent',
              border: `1px solid ${DESIGN_VARS.colors.border.default}`,
              borderRadius: DESIGN_VARS.borderRadius.md,
              padding: `${DESIGN_VARS.spacing.sm} ${DESIGN_VARS.spacing.md}`,
              color: DESIGN_VARS.colors.text.primary,
              cursor: 'pointer',
              marginBottom: DESIGN_VARS.spacing.xl
            }}
          >
            ← Back to Journey Selection
          </button>
          <h2 style={{ ...DESIGN_VARS.typography.sectionTitle, color: DESIGN_VARS.colors.text.primary }}>
            Roadmap - Coming Soon
          </h2>
          <p style={{ ...DESIGN_VARS.typography.bodyText, color: DESIGN_VARS.colors.text.secondary }}>
            The guided learning path is under development.
          </p>
      </div>
      )}
    </div>
  );
};

export default LearningPage;