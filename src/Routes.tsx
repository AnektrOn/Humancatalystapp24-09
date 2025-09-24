import React from 'react';
import { Routes, Route } from 'react-router-dom';
import App from './App';
import Dashboard from './pages/Dashboard';

import Courses from './pages/Courses';
import CoursesList from './pages/CoursesList';
import CourseSingle from './pages/CourseSingle';
import CoursePage from './pages/CoursePage';
import LessonPage from './pages/LessonPage';
import LessonSingle from './pages/LessonSingle';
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
import ProfileUnified from './pages/ProfileUnified';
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

export default function AppRoutes() {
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
        <Route path="profile" element={<ProfileUnified />} />
        <Route path="profile/:userId" element={<ProfileUnified />} />
        <Route path="settings" element={<Settings />} />

        {/* ===== PAID USER ROUTES ===== */}
        <Route path="courses" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <CoursesList />
          </ContentRestriction>
        } />
        <Route path="courses/:courseId" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <CoursePage />
          </ContentRestriction>
        } />
        <Route path="courses/:courseId/lesson/:lessonId" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <LessonPage />
          </ContentRestriction>
        } />
        <Route path="lessons/:lessonId" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <LessonSingle />
          </ContentRestriction>
        } />
        <Route path="toolbox" element={
          <ContentRestriction requiredTier="paid" contentType="toolbox">
            <Toolbox />
          </ContentRestriction>
        } />
        <Route path="stellar-nexus" element={
          <ContentRestriction requiredTier="paid" contentType="stellarNexus">
            <StellarNexus />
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
        <Route path="video-post/:postId" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <VideoPostSingle />
          </ContentRestriction>
        } />
        <Route path="analytics" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Analytics />
          </ContentRestriction>
        } />
        <Route path="progress-map" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <ProgressMap />
          </ContentRestriction>
        } />
        <Route path="social" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <SocialWall />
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
        <Route path="messages/:userId" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Messages />
          </ContentRestriction>
        } />
        <Route path="youtube" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <YouTube />
          </ContentRestriction>
        } />
        <Route path="master" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <MasterHub />
          </ContentRestriction>
        } />

        {/* ===== TEACHER/ADMIN ROUTES ===== */}
        <Route path="create-course" element={
          <ContentRestriction requiredTier="teacher" contentType="createCourses">
            <CreateCourse />
          </ContentRestriction>
        } />
        <Route path="create-post" element={
          <ContentRestriction requiredTier="teacher" contentType="createPosts">
            <CreatePost />
          </ContentRestriction>
        } />

        {/* ===== ADMIN ONLY ROUTES ===== */}
        <Route path="admin" element={
          <ContentRestriction requiredTier="admin" contentType="adminPanel">
            <AdminPanel />
          </ContentRestriction>
        } />
        <Route path="admin/course-creator" element={
          <ContentRestriction requiredTier="admin" contentType="adminPanel">
            <AdminCourseCreator />
          </ContentRestriction>
        } />
        <Route path="admin/post-creator" element={
          <ContentRestriction requiredTier="admin" contentType="adminPanel">
            <AdminPostCreator />
          </ContentRestriction>
        } />

        {/* Essential Test Routes - Keep for development */}
        <Route path="subscription-test-unified" element={<SubscriptionTestUnified />} />
        <Route path="stripe-test" element={<StripeIntegrationTest />} />
        <Route path="lesson-mockup" element={<LessonStructureMockup />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
} 