# 🏗️ The Human Catalyst Beacon - Architecture Documentation

## 📋 Table of Contents
1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Page Structure](#page-structure)
4. [Component Architecture](#component-architecture)
5. [Data Flow](#data-flow)
6. [Technology Stack](#technology-stack)
7. [Navigation System](#navigation-system)
8. [Gamification System](#gamification-system)
9. [Theme System](#theme-system)
10. [Future Roadmap](#future-roadmap)

## 🎯 Overview

The Human Catalyst Beacon is a comprehensive learning platform that combines education, habit tracking, gamification, and social features to create an engaging learning experience. The platform uses a modern React-based architecture with Supabase as the backend.

## 🏛️ System Architecture

### Layer Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                       │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │   Desktop   │ │   Mobile    │ │   Tablet    │           │
│  │   (React)   │ │   (React)   │ │   (React)   │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │   Routing   │ │   State     │ │   Hooks     │           │
│  │   (React    │ │   (Context/ │ │   (Custom   │           │
│  │   Router)   │ │   Redux)    │ │   Hooks)    │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                    BUSINESS LAYER                           │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │   Services  │ │   Utils     │ │   Config    │           │
│  │   (API      │ │   (Helpers/ │ │   (App      │           │
│  │   Calls)    │ │   Logic)    │ │   Settings) │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                    DATA LAYER                               │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │   Supabase  │ │   Local     │ │   External  │           │
│  │   (Database │ │   Storage   │ │   APIs      │           │
│  │   & Auth)   │ │   (Cache)   │ │   (YouTube) │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
└─────────────────────────────────────────────────────────────┘
```

## 📄 Page Structure

### Core Pages
```
📁 ROOT (/)
├── 🏠 Dashboard (/)
│   ├── Welcome Section
│   ├── Gamification Overview (XP, Streaks, Achievements)
│   ├── Recent Activity Feed
│   ├── Quick Actions
│   └── Daily Quests
│
├── 📚 Learning Hub (/learning)
│   ├── Courses (/courses)
│   │   ├── Course Grid with Filters
│   │   ├── Course Single (/courses/:id)
│   │   ├── Course Categories
│   │   └── Course Search
│   ├── Lessons (/lessons/:id)
│   │   ├── Video Player with XP Tracking
│   │   ├── PDF Viewer
│   │   ├── Quiz Integration
│   │   └── Progress Tracking
│   ├── Quizzes (/quizzes/:id)
│   │   ├── Interactive Quiz Interface
│   │   ├── Score Tracking
│   │   ├── XP Rewards
│   │   └── Progress Analytics
│   └── Resources (/resources)
│       ├── PDF Library
│       ├── External Links
│       └── Download Center
│
├── 🎯 Habits & Goals (/habits)
│   ├── Habit Tracker
│   │   ├── Daily Habit Grid
│   │   ├── Streak Tracking
│   │   ├── Habit Analytics
│   │   └── Reminder System
│   ├── Goal Setting (/habits/goals)
│   │   ├── Goal Creation
│   │   ├── Progress Tracking
│   │   ├── Milestone System
│   │   └── Goal Analytics
│   ├── Analytics (/habits/analytics)
│   │   ├── Habit Statistics
│   │   ├── Trend Analysis
│   │   ├── Performance Metrics
│   │   └── Insights Dashboard
│   └── Streaks (/habits/streaks)
│       ├── Current Streaks
│       ├── Longest Streaks
│       ├── Streak Calendar
│       └── Streak Rewards
│
├── 🗺️ Progress Map (/progress-map)
│   ├── Stellar Nexus
│   │   ├── Interactive Map
│   │   ├── Node System
│   │   ├── Path Visualization
│   │   └── Achievement Nodes
│   ├── Achievements (/achievements)
│   │   ├── Achievement Gallery
│   │   ├── Progress Tracking
│   │   ├── Unlock Animations
│   │   └── Achievement Categories
│   ├── XP System (/xp)
│   │   ├── Level Progression
│   │   ├── XP History
│   │   ├── Level Rewards
│   │   └── XP Analytics
│   └── Learning Paths (/paths)
│       ├── Structured Journeys
│       ├── Path Progression
│       ├── Milestone Tracking
│       └── Path Completion
│
├── 🏆 Gamification (/gamification)
│   ├── Leaderboard (/leaderboard)
│   │   ├── Global Rankings
│   │   ├── Category Rankings
│   │   ├── User Profiles
│   │   └── Competition System
│   ├── Achievements (/achievements)
│   │   ├── Achievement System
│   │   ├── Badge Collection
│   │   ├── Unlock Progress
│   │   └── Achievement Sharing
│   ├── XP System (/xp)
│   │   ├── Experience Points
│   │   ├── Level System
│   │   ├── XP Rewards
│   │   └── Level Benefits
│   └── Rewards (/rewards)
│       ├── Reward Store
│       ├── Point System
│       ├── Unlockables
│       └── Reward History
│
├── 👥 Social (/social)
│   ├── Community (/social)
│   │   ├── Social Wall
│   │   ├── User Posts
│   │   ├── Comments System
│   │   └── Content Sharing
│   ├── Leaderboard (/leaderboard)
│   │   ├── Top Performers
│   │   ├── Category Rankings
│   │   ├── User Comparisons
│   │   └── Achievement Showcase
│   ├── Friends (/social/friends)
│   │   ├── Friend Management
│   │   ├── Friend Requests
│   │   ├── Friend Activity
│   │   └── Social Features
│   └── Groups (/social/groups)
│       ├── Learning Groups
│       ├── Group Discussions
│       ├── Group Challenges
│       └── Group Analytics
│
├── 📊 Analytics (/analytics)
│   ├── Learning Analytics
│   │   ├── Course Progress
│   │   ├── Learning Patterns
│   │   ├── Time Tracking
│   │   └── Performance Metrics
│   ├── Progress Reports
│   │   ├── Weekly Reports
│   │   ├── Monthly Reports
│   │   ├── Custom Reports
│   │   └── Export Functionality
│   ├── Performance Metrics
│   │   ├── Quiz Scores
│   │   ├── Completion Rates
│   │   ├── Engagement Metrics
│   │   └── Learning Velocity
│   └── Insights Dashboard
│       ├── Personalized Insights
│       ├── Recommendations
│       ├── Trend Analysis
│       └── Predictive Analytics
│
├── 🤖 AI Assistant (/ai)
│   ├── Veilkeeper AI
│   │   ├── Chat Interface
│   │   ├── Learning Recommendations
│   │   ├── Content Generation
│   │   └── Personalized Support
│   ├── Chat Interface
│   │   ├── Real-time Chat
│   │   ├── Message History
│   │   ├── File Sharing
│   │   └── Voice Integration
│   ├── Learning Recommendations
│   │   ├── Course Suggestions
│   │   ├── Content Curation
│   │   ├── Learning Paths
│   │   └── Adaptive Learning
│   └── AI-powered Features
│       ├── Smart Quizzes
│       ├── Content Summarization
│       ├── Progress Prediction
│       └── Personalized Coaching
│
├── 👤 Profile (/profile)
│   ├── User Settings
│   │   ├── Account Management
│   │   ├── Privacy Settings
│   │   ├── Notification Preferences
│   │   └── Theme Customization
│   ├── Learning History
│   │   ├── Course History
│   │   ├── Achievement History
│   │   ├── Activity Timeline
│   │   └── Progress History
│   ├── Achievements
│   │   ├── Achievement Gallery
│   │   ├── Badge Collection
│   │   ├── Unlock Progress
│   │   └── Achievement Sharing
│   └── Preferences
│       ├── Learning Preferences
│       ├── Content Preferences
│       ├── Notification Settings
│       └── Privacy Controls
│
└── ⚙️ Admin (/admin)
    ├── Dashboard
    │   ├── Overview Statistics
    │   ├── User Analytics
    │   ├── Content Analytics
    │   └── System Health
    ├── Content Management
    │   ├── Course Management
    │   ├── Lesson Management
    │   ├── Quiz Management
    │   └── Resource Management
    ├── User Management
    │   ├── User List
    │   ├── User Details
    │   ├── Role Management
    │   └── User Analytics
    └── Analytics
        ├── Platform Analytics
        ├── User Behavior
        ├── Content Performance
        └── System Metrics
```

## 🧩 Component Architecture

### Directory Structure
```
📁 src/
├── 📁 components/
│   ├── 📁 layout/
│   │   ├── DesktopNavigation.tsx
│   │   ├── MobileNavigation.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── Layout.tsx
│   │
│   ├── 📁 ui/ (Shadcn Components)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── navigation-menu.tsx
│   │   ├── avatar.tsx
│   │   ├── badge.tsx
│   │   ├── progress.tsx
│   │   └── ... (all UI components)
│   │
│   ├── 📁 gamification/
│   │   ├── XPDisplay.tsx
│   │   ├── AchievementBadge.tsx
│   │   ├── StreakTracker.tsx
│   │   ├── Leaderboard.tsx
│   │   └── ProgressMap.tsx
│   │
│   ├── 📁 learning/
│   │   ├── CourseCard.tsx
│   │   ├── LessonViewer.tsx
│   │   ├── QuizDisplay.tsx
│   │   ├── VideoPlayer.tsx
│   │   └── ResourceViewer.tsx
│   │
│   ├── 📁 habits/
│   │   ├── HabitCard.tsx
│   │   ├── HabitTracker.tsx
│   │   ├── GoalSetter.tsx
│   │   └── ProgressChart.tsx
│   │
│   ├── 📁 social/
│   │   ├── UserCard.tsx
│   │   ├── PostCard.tsx
│   │   ├── CommentSection.tsx
│   │   └── FriendList.tsx
│   │
│   ├── 📁 admin/
│   │   ├── AdminPanel.tsx
│   │   ├── ContentManager.tsx
│   │   ├── UserManager.tsx
│   │   └── AnalyticsDashboard.tsx
│   │
│   └── 📁 loading/
│       ├── Skeleton.tsx
│       ├── Spinner.tsx
│       ├── ProgressBar.tsx
│       └── PageLoader.tsx
│
├── 📁 pages/
│   ├── Dashboard.tsx
│   ├── Courses.tsx
│   ├── CourseSingle.tsx
│   ├── LessonSingle.tsx
│   ├── HabitTracker.tsx
│   ├── ProgressMap.tsx
│   ├── Leaderboard.tsx
│   ├── SocialWall.tsx
│   ├── Analytics.tsx
│   ├── Profile.tsx
│   └── AdminPanel.tsx
│
├── 📁 hooks/
│   ├── useUserProgress.ts
│   ├── useTheme.ts
│   ├── useAuth.ts
│   ├── useCourses.ts
│   ├── useGamification.ts
│   ├── useHabits.ts
│   └── useAnalytics.ts
│
├── 📁 services/
│   ├── api.ts
│   ├── supabase.ts
│   ├── auth.ts
│   ├── storage.ts
│   └── analytics.ts
│
├── 📁 types/
│   ├── elearning.ts
│   ├── gamification.ts
│   ├── user.ts
│   ├── habits.ts
│   └── api.ts
│
├── 📁 utils/
│   ├── constants.ts
│   ├── helpers.ts
│   ├── validators.ts
│   └── formatters.ts
│
└── 📁 config/
    ├── xpSystem.ts
    ├── features.ts
    └── routes.ts
```

## 🔄 Data Flow

### State Management
```
User Action → Component → Hook → Service → API → Database
     ↓
UI Update ← Component ← Hook ← Service ← API ← Database
```

### Data Flow Examples
1. **Course Enrollment**
   ```
   User clicks "Enroll" → CourseCard → useCourses → courseService → Supabase → Database
   ↓
   UI updates with enrolled status ← CourseCard ← useCourses ← courseService ← Supabase ← Database
   ```

2. **XP Award**
   ```
   User completes lesson → LessonViewer → useGamification → gamificationService → Supabase → Database
   ↓
   XP display updates ← XPDisplay ← useGamification ← gamificationService ← Supabase ← Database
   ```

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI Framework
- **TypeScript** - Type Safety
- **React Router** - Client-side Routing
- **Tailwind CSS** - Styling
- **Shadcn/ui** - Component Library
- **Lucide React** - Icons
- **React Query** - Data Fetching
- **Framer Motion** - Animations

### Backend
- **Supabase** - Backend as a Service
  - PostgreSQL Database
  - Real-time Subscriptions
  - Authentication
  - Storage
  - Edge Functions

### External Services
- **YouTube API** - Video Integration
- **PDF.js** - PDF Viewing
- **Local Storage** - Client-side Caching

## 🧭 Navigation System

### Desktop Navigation
```
┌─────────────────────────────────────────────────────────────┐
│                    DESKTOP NAVIGATION                       │
├─────────────────────────────────────────────────────────────┤
│ 🏠 Dashboard │ 📚 Learning │ 🎯 Habits │ 🗺️ Progress │ ... │
├─────────────────────────────────────────────────────────────┤
│                    SUB-NAVIGATION                           │
│ Learning: Courses │ Lessons │ Quizzes │ Resources          │
│ Habits: Tracker │ Goals │ Analytics │ Streaks             │
│ Progress: Map │ Achievements │ XP │ Leaderboard          │
└─────────────────────────────────────────────────────────────┘
```

### Mobile Navigation
```
┌─────────────────────────────────────────────────────────────┐
│                    MOBILE NAVIGATION                        │
├─────────────────────────────────────────────────────────────┤
│ 🏠 │ 📚 │ 🎯 │ 🗺️ │ 👥 │ 📊 │ 🤖 │ 👤 │ ⚙️                │
├─────────────────────────────────────────────────────────────┤
│                    BOTTOM SHEET                             │
│ Sub-navigation appears as bottom sheet with full options   │
└─────────────────────────────────────────────────────────────┘
```

## 🏆 Gamification System

### XP System
- **Level Progression**: 15 levels with increasing XP requirements
- **XP Sources**: Courses, lessons, quizzes, habits, achievements
- **Level Benefits**: Feature unlocks, badges, rewards

### Achievement System
- **5 Tiers**: Bronze, Silver, Gold, Platinum, Diamond
- **Categories**: Learning, Habits, Social, Special
- **Progress Tracking**: Visual progress indicators

### Streak System
- **Daily Streaks**: Learning and habit streaks
- **Weekly Calendar**: Visual activity tracking
- **Streak Rewards**: Bonus XP and achievements

### Leaderboard
- **Global Rankings**: Overall performance
- **Category Rankings**: Specific achievements
- **Real-time Updates**: Live score updates

## 🎨 Theme System

### Color Palette
- **VERDE (#737B4C)** - Primary color
- **DUNE (#A05035)** - Accent color
- **CLOTH (#E9DFC6)** - Background color
- **CLAY (#B88D6A)** - Border/secondary color
- **CASA (#7C563D)** - Text color

### Theme Modes
- **Light Theme**: Earthy, warm color palette
- **Dark Theme**: High contrast, modern design
- **System Theme**: Automatic based on OS preference

### Component Theming
- **CSS Variables**: Dynamic theme switching
- **Glass Effects**: Consistent across themes
- **Responsive Design**: Works on all screen sizes

## 🚀 Future Roadmap

### Phase 1: Core Features (Current)
- ✅ Basic navigation system
- ✅ Theme system
- ✅ Loading animations
- ✅ Gamification components
- ✅ Course and lesson pages

### Phase 2: Enhanced Features
- 🔄 Advanced navigation with dropdowns
- 🔄 Improved mobile experience
- 🔄 Social features
- 🔄 AI integration
- 🔄 Advanced analytics

### Phase 3: Advanced Features
- 📋 Real-time collaboration
- 📋 Advanced AI features
- 📋 Mobile app
- 📋 Offline support
- 📋 Advanced gamification

### Phase 4: Enterprise Features
- 📋 Multi-tenant support
- 📋 Advanced admin tools
- 📋 API for third-party integrations
- 📋 Advanced analytics and reporting
- 📋 White-label solutions

## 📝 Development Guidelines

### Code Organization
- **Feature-based**: Group related components together
- **Reusable**: Create generic, reusable components
- **Type-safe**: Use TypeScript for all components
- **Documented**: Add JSDoc comments for complex functions

### Performance
- **Lazy Loading**: Load components on demand
- **Code Splitting**: Split bundles by route
- **Caching**: Use React Query for data caching
- **Optimization**: Optimize images and assets

### Accessibility
- **ARIA Labels**: Proper accessibility attributes
- **Keyboard Navigation**: Full keyboard support
- **Screen Reader**: Compatible with screen readers
- **Color Contrast**: Meet WCAG guidelines

### Testing
- **Unit Tests**: Test individual components
- **Integration Tests**: Test component interactions
- **E2E Tests**: Test user workflows
- **Performance Tests**: Monitor performance metrics 