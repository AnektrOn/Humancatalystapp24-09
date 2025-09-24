import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  Search, 
  Clock, 
  Users, 
  Star, 
  Play,
  ChevronRight,
  Trophy,
  Zap,
  Plus,
  Lock,
  Flame,
  Eye,
  Crown,
  Sparkles,
  MapPin,
  Route,
  GraduationCap,
  School
} from 'lucide-react';
import { Course } from '@/types/elearning';
import { useUserProgress } from '@/hooks/useUserProgress';
import { XP_REWARDS } from '@/config/xpSystem';
import { Link } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { supabase, testSupabaseConnection } from '@/integrations/supabase/client';
import { courseServiceCorrect, CourseWithStructure } from '@/services/courseServiceCorrect';

// School Level Configuration
const SCHOOL_LEVELS = {
  ignition: {
    name: 'School of Ignition',
    xpRequired: 0,
    icon: Flame,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/20',
    description: 'Begin your journey with foundational knowledge',
    gradient: 'from-orange-500 to-red-500'
  },
  insight: {
    name: 'School of Insight',
    xpRequired: 15000,
    icon: Eye,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    description: 'Deepen your understanding with advanced concepts',
    gradient: 'from-blue-500 to-indigo-500'
  },
  transformation: {
    name: 'School of Transformation',
    xpRequired: 30000,
    icon: Crown,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/20',
    description: 'Transform your life with master-level content',
    gradient: 'from-purple-500 to-pink-500'
  },
  godhood: {
    name: 'School of Godhood',
    xpRequired: 99999,
    icon: Sparkles,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/20',
    description: 'Achieve ultimate mastery and enlightenment',
    gradient: 'from-yellow-500 to-amber-500'
  }
};

const Courses = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialTab = searchParams.get('tab') || 'schools';
  
  const [activeTab, setActiveTab] = useState(initialTab);
  const [courses, setCourses] = useState<CourseWithStructure[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('ignition');
  const [userXP, setUserXP] = useState(0);
  const [userLoading, setUserLoading] = useState(true);

  const { progress, addXP } = useUserProgress();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Fetch user XP from database - with network error handling
  useEffect(() => {
    const fetchUserXP = async () => {
      try {
        setUserLoading(true);
        
        // Skip XP fetching if we're having network issues
        console.log('🔄 Attempting to fetch user XP...');
        
        // Simple timeout to prevent hanging
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('XP fetch timeout')), 3000)
        );
        
        const xpPromise = (async () => {
          const { data: { user }, error: userError } = await supabase.auth.getUser();
          
          if (userError) {
            console.log('⚠️ Could not fetch user, using default XP');
            return 0;
          }
          
          if (!user) {
            return 0;
          }

          // Try to get XP with fallback
          try {
            const { data: xpData, error: xpError } = await supabase
              .rpc('get_user_xp', { user_uuid: user.id });

            if (xpError) {
              console.log('⚠️ Could not fetch XP via RPC, trying fallback');
              
              const { data: profileData, error: profileError } = await supabase
                .from('profiles')
                .select('total_xp')
                .eq('id', user.id)
                .single();

              if (profileData && !profileError) {
                return profileData.total_xp || 0;
              } else {
                console.log('⚠️ Could not fetch XP from profiles, using default');
                return 0;
              }
            } else {
              return xpData || 0;
            }
          } catch (xpNetworkError) {
            console.log('⚠️ Network error fetching XP, using default');
            return 0;
          }
        })();
        
        const xp = await Promise.race([xpPromise, timeoutPromise]) as number;
        setUserXP(xp);
        
      } catch (error) {
        console.log('⚠️ Error in fetchUserXP, using default:', error);
        setUserXP(0);
      } finally {
        setUserLoading(false);
      }
    };

    fetchUserXP();
  }, []);

  // Fetch courses from Supabase using correct service
  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        // First, test Supabase connection
        console.log('🧪 Testing Supabase connection...');
        const connectionTest = await testSupabaseConnection();
        console.log('🧪 Connection test result:', connectionTest);
        
        if (!connectionTest.success) {
          console.error('❌ Supabase connection failed:', connectionTest.error);
          throw new Error(`Supabase connection failed: ${connectionTest.error}`);
        }
        
        console.log('🔄 Fetching courses from courseServiceCorrect...');
        const coursesData = await courseServiceCorrect.getCourses();
        console.log('✅ Courses fetched:', coursesData);
        
        // Map CourseWithStructure to Course format for compatibility
        const mappedCourses = coursesData.map(course => ({
          id: course.course_id.toString(),
          title: course.course_title,
          description: course.topic || 'No description available',
          difficulty: course.difficulty_level || 'beginner',
          duration_hours: course.duration_hours || 1,
          xp_reward: course.xp_threshold || 100,
          is_published: course.status === 'published',
          order_index: course.course_id,
          completed: false, // TODO: Get from user progress
          school: course.masterschool?.toLowerCase() || 'ignition',
          instructor: 'Master Veilkeeper',
          thumbnail_url: '/api/placeholder/300/200',
          created_at: course.created_at || new Date().toISOString(),
          updated_at: course.updated_at || new Date().toISOString()
        })) as Course[];
        
        setCourses(mappedCourses);
        console.log('✅ Courses mapped and set:', mappedCourses.length);
      } catch (error) {
        console.error('❌ Error fetching courses:', error);
        // Fallback to mock data
        setCourses(mockCourses);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Mock courses data organized by schools
  const mockCourses: Course[] = [
    // School of Ignition Courses
    {
      id: 'ign-1',
      title: 'Foundation of Awareness',
      description: 'Learn the basics of psychological manipulation recognition and defense',
      difficulty: 'beginner',
      duration_hours: 2,
      xp_reward: 500,
      is_published: true,
      order_index: 1,
      completed: false,
      school: 'ignition',
      instructor: 'Master Veilkeeper',
      thumbnail_url: '/api/placeholder/300/200',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'ign-2',
      title: 'Emotional Boundaries',
      description: 'Establish and maintain healthy emotional boundaries',
      difficulty: 'beginner',
      duration_hours: 1.5,
      xp_reward: 400,
      is_published: true,
      order_index: 2,
      completed: false,
      school: 'ignition',
      instructor: 'Master Veilkeeper',
      thumbnail_url: '/api/placeholder/300/200',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'ign-3',
      title: 'Truth Detection Basics',
      description: 'Develop your ability to recognize deception and manipulation',
      difficulty: 'beginner',
      duration_hours: 2.5,
      xp_reward: 600,
      is_published: true,
      order_index: 3,
      completed: false,
      school: 'ignition',
      instructor: 'Master Veilkeeper',
      thumbnail_url: '/api/placeholder/300/200',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },

    // School of Insight Courses
    {
      id: 'ins-1',
      title: 'Advanced Pattern Recognition',
      description: 'Master the art of recognizing complex manipulation patterns',
      difficulty: 'intermediate',
      duration_hours: 3,
      xp_reward: 800,
      is_published: true,
      order_index: 4,
      completed: false,
      school: 'insight',
      instructor: 'Master Veilkeeper',
      thumbnail_url: '/api/placeholder/300/200',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'ins-2',
      title: 'Psychological Warfare',
      description: 'Understand and defend against psychological manipulation tactics',
      difficulty: 'intermediate',
      duration_hours: 4,
      xp_reward: 1000,
      is_published: true,
      order_index: 5,
      completed: false,
      school: 'insight',
      instructor: 'Master Veilkeeper',
      thumbnail_url: '/api/placeholder/300/200',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },

    // School of Transformation Courses
    {
      id: 'trans-1',
      title: 'Master of Reality',
      description: 'Transform your perception and master your reality',
      difficulty: 'advanced',
      duration_hours: 6,
      xp_reward: 1500,
      is_published: true,
      order_index: 6,
      completed: false,
      school: 'transformation',
      instructor: 'Master Veilkeeper',
      thumbnail_url: '/api/placeholder/300/200',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },

    // School of Godhood Courses
    {
      id: 'god-1',
      title: 'Transcendence',
      description: 'Achieve ultimate enlightenment and transcend human limitations',
      difficulty: 'expert',
      duration_hours: 10,
      xp_reward: 5000,
      is_published: true,
      order_index: 7,
      completed: false,
      school: 'godhood',
      instructor: 'Master Veilkeeper',
      thumbnail_url: '/api/placeholder/300/200',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  const handleEnroll = async (courseId: string) => {
    try {
      // Navigate to the course page
      navigate(`/app/courses/${courseId}`);
      
      toast({
        title: "Enrolled successfully!",
        description: "You can now access this course.",
      });
    } catch (error) {
      toast({
        title: "Enrollment failed",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  const SchoolsTab = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent mb-2">
          Schools of Knowledge
        </h2>
        <p className="text-muted-foreground text-lg">
          Choose your path through the different schools of learning
        </p>
        {!userLoading && (
          <div className="mt-4 text-sm text-muted-foreground">
            Your current XP: <span className="font-semibold text-primary">{userXP.toLocaleString()}</span>
          </div>
        )}
      </div>

      {/* School Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {Object.entries(SCHOOL_LEVELS).map(([key, school]) => {
          const Icon = school.icon;
          const isUnlocked = userXP >= school.xpRequired;
          const isSelected = selectedSchool === key;
          const xpNeeded = school.xpRequired - userXP;
          
          return (
            <Card 
              key={key}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                isSelected ? 'ring-2 ring-primary' : ''
              } ${!isUnlocked ? 'opacity-60' : 'hover:scale-105'}`}
              onClick={() => isUnlocked && setSelectedSchool(key)}
            >
              <CardContent className="p-6 text-center">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center bg-gradient-to-r ${school.gradient} ${
                  !isUnlocked ? 'grayscale' : ''
                }`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{school.name}</h3>
                <p className="text-sm text-muted-foreground mb-3">{school.description}</p>
                
                {/* XP Requirement Display */}
                <div className="flex items-center justify-center space-x-2 mb-3">
                  {!isUnlocked ? (
                    <>
                      <Lock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {school.xpRequired.toLocaleString()} XP required
                      </span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 text-yellow-500" />
                      <span className="text-xs text-green-600 font-medium">Unlocked</span>
                    </>
                  )}
                </div>

                {/* Progress Bar for Locked Schools */}
                {!isUnlocked && school.xpRequired > 0 && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Progress</span>
                      <span>{Math.min(100, Math.round((userXP / school.xpRequired) * 100))}%</span>
                    </div>
                    <Progress 
                      value={Math.min(100, (userXP / school.xpRequired) * 100)} 
                      className="h-2"
                    />
                    <div className="text-xs text-muted-foreground">
                      {xpNeeded > 0 ? `${xpNeeded.toLocaleString()} XP needed` : 'Ready to unlock!'}
                    </div>
                  </div>
                )}

                {/* Click Feedback */}
                {!isUnlocked && (
                  <div className="mt-3 text-xs text-muted-foreground">
                    Complete more lessons to unlock
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Courses for Selected School */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">
            {SCHOOL_LEVELS[selectedSchool as keyof typeof SCHOOL_LEVELS]?.name} Courses
          </h3>
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-12">
              <p>Loading courses...</p>
            </div>
          ) : courses
            .filter(course => course.school === selectedSchool)
            .filter(course => 
              course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
              course.description.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .map((course) => {
              const schoolLevel = SCHOOL_LEVELS[course.school as keyof typeof SCHOOL_LEVELS];
              const Icon = schoolLevel?.icon || BookOpen;
              
              return (
                <Card key={course.id} className="group hover:shadow-lg transition-all duration-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-r ${schoolLevel?.gradient}`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <Badge variant={course.completed ? "default" : "secondary"}>
                        {course.completed ? "Completed" : course.difficulty?.charAt(0).toUpperCase() + course.difficulty?.slice(1) || "Beginner"}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{course.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{course.description}</p>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{course.duration_hours}h</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>0 students</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Zap className="w-4 h-4 text-yellow-500" />
                        <span>{course.xp_reward} XP</span>
                      </div>
                    </div>

                    {course.completed ? (
                      <div className="flex items-center space-x-2 text-green-600">
                        <Trophy className="w-4 h-4" />
                        <span className="text-sm font-medium">Course Completed!</span>
                      </div>
                    ) : (
                      <Button 
                        className="w-full group-hover:bg-primary/90"
                        onClick={() => handleEnroll(course.id)}
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Start Course
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
        </div>
      </div>
    </div>
  );

  const RoadmapTab = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent mb-2">
          Learning Roadmap
        </h2>
        <p className="text-muted-foreground text-lg">
          Your personalized learning journey through the schools
        </p>
      </div>

      <Card className="glass-card">
        <CardContent className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <Route className="h-8 w-8 text-primary" />
            <div>
              <h3 className="text-xl font-semibold">School Progression Path</h3>
              <p className="text-muted-foreground">Track your journey through each school</p>
            </div>
          </div>

          <div className="space-y-4">
            {Object.entries(SCHOOL_LEVELS).map(([key, school], index) => {
              const Icon = school.icon;
              const isUnlocked = userXP >= school.xpRequired;
              const isCompleted = courses.filter(c => c.school === key && c.completed).length > 0;
              
              return (
                <div key={key} className="flex items-center gap-4 p-4 rounded-lg border bg-card/50">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isCompleted ? 'bg-green-100 text-green-600' : 
                    isUnlocked ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {isCompleted ? <Trophy className="h-4 w-4" /> : index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">{school.name}</h4>
                    <p className="text-sm text-muted-foreground">{school.description}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {school.xpRequired.toLocaleString()} XP required
                      </span>
                    </div>
                  </div>
                  <Badge variant={isCompleted ? "default" : isUnlocked ? "secondary" : "outline"}>
                    {isCompleted ? "Completed" : isUnlocked ? "Available" : "Locked"}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const StellarNexusTab = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent mb-2">
          Stellar Nexus
        </h2>
        <p className="text-muted-foreground text-lg">
          Explore the cosmic learning experience
        </p>
      </div>

      <Card className="glass-card">
        <CardContent className="p-8 text-center">
          <Star className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-2">Stellar Nexus Available</h3>
          <p className="text-muted-foreground mb-6">
            Embark on an immersive learning journey through the cosmic learning experience.
            Explore constellations of knowledge and unlock your potential.
          </p>
          <Button asChild>
            <Link to="/app/stellar-nexus">
              Enter Stellar Nexus
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-6">
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex justify-center mb-8">
          <TabsList className="grid w-fit grid-cols-3">
            <TabsTrigger value="schools" className="flex items-center gap-2">
              <School className="h-4 w-4" />
              Schools
            </TabsTrigger>
            <TabsTrigger value="roadmap" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Roadmap
            </TabsTrigger>
            <TabsTrigger value="stellar-nexus" className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              Stellar Nexus
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="schools">
          <SchoolsTab />
        </TabsContent>

        <TabsContent value="roadmap">
          <RoadmapTab />
        </TabsContent>

        <TabsContent value="stellar-nexus">
          <StellarNexusTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Courses;