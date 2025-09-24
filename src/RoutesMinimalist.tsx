import React from 'react';
import { Routes, Route } from 'react-router-dom';
import App from './App';
import Dashboard from './pages/Dashboard';

// Learning Components
import LearningPage from './pages/LearningPage';
import CoursePage from './pages/CoursePage';
console.log('🛣️ RoutesMinimalist: CoursePage imported successfully');
import LessonPage from './pages/LessonPage';
import ModernCoursePage from './pages/ModernCoursePage';
import ModernLessonPage from './pages/ModernLessonPage';

// Other pages
import HabitTracker from './pages/HabitTracker';
import SocialWall from './pages/SocialWall';
import Analytics from './pages/Analytics';
import { ProgressMapPage as ProgressMap } from './pages/ProgressMap';
import StellarNexus from './pages/StellarNexus';
import MasterHub from './pages/MasterHub';
import Leaderboard from './pages/Leaderboard';
import Achievements from './pages/Achievements';
import Challenges from './pages/Challenges';
import Tasks from './pages/Tasks';
import Resources from './pages/Resources';
import Quizzes from './pages/Quizzes';
import ProfileSimple from './pages/ProfileSimple';
import Settings from './pages/Settings';
import AdminCourseCreator from './pages/AdminCourseCreator';
import AdminPostCreator from './pages/AdminPostCreator';
import AdminPanel from './pages/AdminPanel';
import VideoPostSingle from './pages/VideoPostSingle';
import NotFound from './pages/NotFound';
import Toolbox from './pages/Toolbox';

import AI from './pages/AI';
import Friends from './pages/Friends';
import Groups from './pages/Groups';
import YouTube from './pages/YouTube';
import CreateCourse from './pages/CreateCourse';
import CreatePost from './pages/CreatePost';
import Posts from './pages/Posts';
import PostSingle from './pages/PostSingle';
import SubscriptionTestUnified from './pages/SubscriptionTestUnified';
import LessonStructureMockup from './components/LessonStructureMockup';
import { SignIn } from './pages/SignIn';

import Messages from './pages/Messages';
import { StripeIntegrationTest } from './components/StripeIntegrationTest';
import { ContentRestriction } from './components/ContentRestriction';
import { StripeDebug } from './pages/StripeDebug';

export default function MinimalistAppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<SignIn />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="/stripe-debug" element={<StripeDebug />} />

      {/* App shell with global top header */}
      <Route path="/app" element={<App />}>
        {/* ===== FREE USER ROUTES ===== */}
        <Route index element={
          <ContentRestriction requiredTier="free" contentType="dashboard">
            <Dashboard />
          </ContentRestriction>
        } />
        <Route path="dashboard" element={
          <ContentRestriction requiredTier="free" contentType="dashboard">
            <Dashboard />
          </ContentRestriction>
        } />
        <Route path="habits" element={
          <ContentRestriction requiredTier="free" contentType="habits">
            <HabitTracker />
          </ContentRestriction>
        } />
        <Route path="profile" element={<ProfileSimple />} />
        <Route path="profile/:userId" element={<ProfileSimple />} />
        <Route path="settings" element={<Settings />} />

        {/* ===== PAID USER ROUTES - LEARNING HUB ===== */}
        <Route path="courses" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <LearningPage />
          </ContentRestriction>
        } />
        <Route path="courses/:courseId" element={<CoursePage />} />
        <Route path="courses/:courseId/lesson/:lessonId" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <LessonPage />
          </ContentRestriction>
        } />

        {/* ===== OTHER PAID USER ROUTES ===== */}
        <Route path="lessons/:lessonId" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <LessonPage />
          </ContentRestriction>
        } />
        <Route path="lesson/:lessonId" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <LessonPage />
          </ContentRestriction>
        } />
        <Route path="lesson-structure" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <LessonStructureMockup />
          </ContentRestriction>
        } />

        {/* ===== SOCIAL & COMMUNITY ===== */}
        <Route path="social" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <SocialWall />
          </ContentRestriction>
        } />
        <Route path="posts" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Posts />
          </ContentRestriction>
        } />
        <Route path="posts/:postId" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <PostSingle />
          </ContentRestriction>
        } />
        <Route path="create-post" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <CreatePost />
          </ContentRestriction>
        } />
        <Route path="video-posts/:postId" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <VideoPostSingle />
          </ContentRestriction>
        } />

        {/* ===== GAMIFICATION & PROGRESS ===== */}
        <Route path="analytics" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Analytics />
          </ContentRestriction>
        } />
        <Route path="progress" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <ProgressMap />
          </ContentRestriction>
        } />
        <Route path="stellar-nexus" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <StellarNexus />
          </ContentRestriction>
        } />
        <Route path="master-hub" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <MasterHub />
          </ContentRestriction>
        } />
        <Route path="leaderboard" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Leaderboard />
          </ContentRestriction>
        } />
        <Route path="achievements" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Achievements />
          </ContentRestriction>
        } />
        <Route path="challenges" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Challenges />
          </ContentRestriction>
        } />
        <Route path="tasks" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Tasks />
          </ContentRestriction>
        } />

        {/* ===== RESOURCES & TOOLS ===== */}
        <Route path="resources" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Resources />
          </ContentRestriction>
        } />
        <Route path="quizzes" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Quizzes />
          </ContentRestriction>
        } />
        <Route path="toolbox" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Toolbox />
          </ContentRestriction>
        } />
        <Route path="youtube" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <YouTube />
          </ContentRestriction>
        } />

        {/* ===== AI & COMMUNICATION ===== */}
        <Route path="ai" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <AI />
          </ContentRestriction>
        } />
        <Route path="friends" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Friends />
          </ContentRestriction>
        } />
        <Route path="groups" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Groups />
          </ContentRestriction>
        } />
        <Route path="messages" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Messages />
          </ContentRestriction>
        } />

        {/* ===== ADMIN ROUTES ===== */}
        <Route path="admin/course-creator" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <AdminCourseCreator />
          </ContentRestriction>
        } />
        <Route path="admin/post-creator" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <AdminPostCreator />
          </ContentRestriction>
        } />
        <Route path="admin" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <AdminPanel />
          </ContentRestriction>
        } />
        <Route path="create-course" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <CreateCourse />
          </ContentRestriction>
        } />

        {/* ===== TESTING & DEBUG ===== */}
        <Route path="subscription-test" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <SubscriptionTestUnified />
          </ContentRestriction>
        } />
        <Route path="stripe-test" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <StripeIntegrationTest />
          </ContentRestriction>
        } />

        {/* ===== 404 ===== */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
