import React from 'react';
import { Users, MessageCircle, Zap, CheckSquare, BookOpen, Video, Image } from 'lucide-react';
import { WidgetWrapper } from './BaseWidgets';

// Continue Learning Widget
export const ContinueLearningWidget: React.FC<{
  courses: any[];
  bg: string;
  size: string;
}> = ({ courses, bg, size }) => {
  const mockCourses = [
    { id: 1, title: 'Mindfulness Basics', progress: 60, totalLessons: 10, nextLesson: 'Breathing Techniques' },
    { id: 2, title: 'Productivity Mastery', progress: 30, totalLessons: 15, nextLesson: 'Time Management' },
  ];
  
  const displayCourses = courses?.length > 0 ? courses : mockCourses;
  const currentCourse = displayCourses[0];
  
  if (!currentCourse) return null;
  
  const progressPercentage = (currentCourse.progress / currentCourse.totalLessons) * 100;
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <Zap className="w-5 h-5 text-blue-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Continue Learning</span>
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <div className="mb-4">
            <div className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
              {currentCourse.title}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Next: {currentCourse.nextLesson}
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div
                className="bg-gradient-to-r from-blue-400 to-purple-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              {currentCourse.progress} of {currentCourse.totalLessons} lessons completed
            </div>
          </div>
          <button className="w-full bg-gradient-to-r from-blue-400 to-purple-500 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:from-blue-500 hover:to-purple-600 transition-all duration-200">
            Continue Course
          </button>
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Daily Goals Widget
export const DailyGoalsWidget: React.FC<{
  progress: any;
  bg: string;
  size: string;
}> = ({ progress, bg, size }) => {
  const dailyGoals = [
    { id: 1, title: 'Complete 3 Habits', completed: 2, target: 3, type: 'habit' },
    { id: 2, title: 'Watch 1 Video', completed: 1, target: 1, type: 'video' },
    { id: 3, title: 'Complete 1 Lesson', completed: 0, target: 1, type: 'lesson' },
  ];
  
  const weeklyGoals = [
    { id: 1, title: 'Complete 5 Lessons', completed: 3, target: 5, type: 'lesson' },
    { id: 2, title: 'Earn 500 XP', completed: 350, target: 500, type: 'xp' },
  ];
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <CheckSquare className="w-5 h-5 text-green-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Daily & Weekly Goals</span>
        </div>
        <div className="flex-1 space-y-4">
          <div>
            <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">Today's Goals</div>
            <div className="space-y-2">
              {dailyGoals.map((goal) => (
                <div key={goal.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full mr-2 flex items-center justify-center ${
                      goal.completed >= goal.target 
                        ? 'bg-green-500 text-white' 
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`}>
                      {goal.completed >= goal.target && '✓'}
                    </div>
                    <span className="text-xs text-gray-800 dark:text-gray-200">{goal.title}</span>
                  </div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    {goal.completed}/{goal.target}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">Weekly Goals</div>
            <div className="space-y-2">
              {weeklyGoals.map((goal) => (
                <div key={goal.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-4 h-4 rounded-full mr-2 flex items-center justify-center ${
                      goal.completed >= goal.target 
                        ? 'bg-green-500 text-white' 
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`}>
                      {goal.completed >= goal.target && '✓'}
                    </div>
                    <span className="text-xs text-gray-800 dark:text-gray-200">{goal.title}</span>
                  </div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    {goal.completed}/{goal.target}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Recent Posts Widget
export const RecentPostsWidget: React.FC<{
  posts: any[];
  bg: string;
  size: string;
}> = ({ posts, bg, size }) => {
  const mockPosts = [
    { id: 1, user: 'Alex', content: 'Just completed a new lesson!', date: '2024-06-04', avatar: '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png' },
    { id: 2, user: 'Sam', content: 'Reached a 7-day streak!', date: '2024-06-03', avatar: '/lovable-uploads/bea19505-3250-47bc-be91-a95e67fa4df2.png' },
  ];
  
  const displayPosts = posts?.length > 0 ? posts : mockPosts;
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <MessageCircle className="w-5 h-5 text-blue-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Recent Posts</span>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto">
          {displayPosts.map((post) => (
            <div key={post.id} className="bg-white/50 rounded-lg p-3">
              <div className="flex items-start space-x-3">
                <img 
                  src={post.avatar} 
                  alt={post.user} 
                  className="w-8 h-8 rounded-full"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {post.user}
                    </span>
                    <span className="text-xs text-gray-500">{post.date}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {post.content}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Friend Activity Widget
export const FriendActivityWidget: React.FC<{
  posts: any[];
  bg: string;
  size: string;
}> = ({ posts, bg, size }) => {
  const friendActivities = [
    { id: 1, user: 'Alex', action: 'completed a lesson', course: 'Mindfulness Basics', time: '2 hours ago' },
    { id: 2, user: 'Sam', action: 'earned an achievement', achievement: 'Streak Master', time: '4 hours ago' },
    { id: 3, user: 'Jamie', action: 'joined a course', course: 'Productivity Mastery', time: '6 hours ago' },
  ];
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <Users className="w-5 h-5 text-purple-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Friend Activity</span>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto">
          {friendActivities.map((activity) => (
            <div key={activity.id} className="bg-white/50 rounded-lg p-3">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-purple-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {activity.user}
                    </span>
                    <span className="text-xs text-gray-500">{activity.time}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {activity.action} {activity.course || activity.achievement}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Groups Joined Widget
export const GroupsJoinedWidget: React.FC<{
  groups: any[];
  bg: string;
  size: string;
}> = ({ groups, bg, size }) => {
  const mockGroups = [
    { name: 'Productivity Masters', members: 12, description: 'Share productivity tips and techniques' },
    { name: 'Mindful Achievers', members: 8, description: 'Mindfulness and meditation community' },
  ];
  
  const displayGroups = groups?.length > 0 ? groups : mockGroups;
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <Users className="w-7 h-7 text-purple-400 mb-2" />
          <span className="text-xs font-semibold text-purple-600 tracking-wide mb-1">Groups Joined</span>
        </div>
        <div className="flex flex-col gap-1 w-full items-center">
          {displayGroups.map((group, idx) => (
            <div key={group.name + idx} className="text-xs text-gray-700 bg-white/50 rounded-lg p-2 w-full">
              <div className="font-semibold">{group.name}</div>
              <div className="text-gray-500">{group.members} members</div>
              <div className="text-gray-400 text-xs">{group.description}</div>
            </div>
          ))}
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Group Activity Widget
export const GroupActivityWidget: React.FC<{
  activity: any[];
  bg: string;
  size: string;
}> = ({ activity, bg, size }) => {
  const mockActivity = [
    { group: 'Productivity Masters', activity: 'New challenge started', date: '2024-06-04' },
    { group: 'Mindful Achievers', activity: 'Weekly check-in', date: '2024-06-03' },
  ];
  
  const displayActivity = activity?.length > 0 ? activity : mockActivity;
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <Users className="w-7 h-7 text-blue-400 mb-2" />
          <span className="text-xs font-semibold text-blue-600 tracking-wide mb-1">Group Activity</span>
        </div>
        <div className="flex flex-col gap-1 w-full items-center">
          {displayActivity.map((a, idx) => (
            <div key={a.group + idx} className="text-xs text-gray-700 bg-white/50 rounded-lg p-2 w-full">
              <div className="font-semibold">{a.group}</div>
              <div className="text-gray-500">{a.activity}</div>
              <div className="text-gray-400 text-xs">{a.date}</div>
            </div>
          ))}
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Friends Online Widget
export const FriendsOnlineWidget: React.FC<{
  friends: any[];
  bg: string;
  size: string;
}> = ({ friends, bg, size }) => {
  const mockFriends = [
    { name: 'Alex', avatar: '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png', online: true },
    { name: 'Sam', avatar: '/lovable-uploads/bea19505-3250-47bc-be91-a95e67fa4df2.png', online: false },
    { name: 'Jamie', avatar: '/lovable-uploads/bdaf45b0-5ede-4b6d-8760-689df48ea96b.png', online: true },
  ];
  
  const displayFriends = friends?.length > 0 ? friends : mockFriends;
  const onlineFriends = displayFriends.filter(f => f.online);
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <Users className="w-7 h-7 text-indigo-400 mb-2" />
          <span className="text-xs font-semibold text-indigo-600 tracking-wide mb-1">Friends Online</span>
        </div>
        <div className="flex flex-row flex-wrap gap-2 justify-center items-center w-full mt-2">
          {onlineFriends.map((f, idx) => (
            <div key={f.name + idx} className="relative">
              <img 
                src={f.avatar} 
                alt={f.name} 
                className="w-8 h-8 rounded-full border-2 border-indigo-200" 
                title={f.name} 
              />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
          ))}
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-400 text-center mt-2">
          {onlineFriends.length} friends online
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Video Spotlight Widget
export const VideoSpotlightWidget: React.FC<{
  video: any;
  bg: string;
  size: string;
}> = ({ video, bg, size }) => {
  const mockVideo = {
    title: 'Energy Healing Fundamentals',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    duration: '15:30',
    views: '1.2K'
  };
  
  const displayVideo = video || mockVideo;
  
  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center mb-3">
          <Video className="w-5 h-5 text-red-400 mr-2" />
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">Video Spotlight</span>
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <div className="relative mb-3">
            <img 
              src={displayVideo.thumbnail} 
              alt={displayVideo.title} 
              className="w-full rounded-lg"
            />
            <div className="absolute inset-0 bg-black/20 rounded-lg flex items-center justify-center">
              <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                <Video className="w-6 h-6 text-red-500" />
              </div>
            </div>
            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
              {displayVideo.duration}
            </div>
          </div>
          <div className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-1">
            {displayVideo.title}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400 mb-3">
            {displayVideo.views} views
          </div>
          <a 
            href={displayVideo.url} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="w-full bg-gradient-to-r from-red-400 to-red-500 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:from-red-500 hover:to-red-600 transition-all duration-200 text-center"
          >
            Watch Now
          </a>
        </div>
      </div>
    </WidgetWrapper>
  );
};

// Dashboard Picture Widget
export const DashboardPictureWidget: React.FC<{
  bg: string;
  size: string;
  allowedSizes: string[];
  onResize: (newSize: string) => void;
  img: string;
  onUpload: (img: string) => void;
}> = ({ bg, size, allowedSizes, onResize, img, onUpload }) => {
  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        onUpload(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <WidgetWrapper bg={bg} size={size}>
      <div className="relative w-full h-full">
        {/* Upload button overlay */}
        <label className="absolute top-3 right-3 px-3 py-1 rounded bg-white/70 text-gray-600 text-xs font-semibold cursor-pointer hover:bg-gray-100 shadow-md transition z-10">
          Upload Picture
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>
        
        {/* Image or placeholder */}
        <div className="w-full h-full flex items-center justify-center">
          {img ? (
            <img 
              src={img} 
              alt="Dashboard" 
              className="w-full h-full object-cover rounded-2xl" 
            />
          ) : (
            <div className="flex flex-col items-center justify-center w-full h-full">
              <Image className="w-10 h-10 text-gray-300 mb-2" />
              <span className="text-xs text-gray-400 mb-2">No picture selected</span>
            </div>
          )}
        </div>
      </div>
    </WidgetWrapper>
  );
}; 