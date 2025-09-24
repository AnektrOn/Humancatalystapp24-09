import React from 'react';
import { Routes, Route } from 'react-router-dom';
import App from './App';
import Dashboard from './pages/Dashboard';
import SimpleDashboard from './components/SimpleDashboard';
import SimpleTest from './components/SimpleTest';
import CompleteSimpleDashboard from './components/CompleteSimpleDashboard';
import Courses from './pages/Courses';
import CourseSingle from './pages/CourseSingle';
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
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import AdminCourseCreator from './pages/AdminCourseCreator';
import AdminPostCreator from './pages/AdminPostCreator';
import AdminPanel from './pages/AdminPanel';
import VideoPostSingle from './pages/VideoPostSingle';
import NotFound from './pages/NotFound';
import Toolbox from './pages/Toolbox';
import Auth from './pages/Auth';
import AI from './pages/AI';
import Friends from './pages/Friends';
import Groups from './pages/Groups';
import YouTube from './pages/YouTube';
import CreateCourse from './pages/CreateCourse';
import CreatePost from './pages/CreatePost';
import Posts from './pages/Posts';
import PostSingle from './pages/PostSingle';
import SubscriptionTest from './pages/SubscriptionTest';
import LessonStructureMockup from './components/LessonStructureMockup';
import { SignIn } from './pages/SignIn';
import PublicProfile from './pages/PublicProfile';
import Messages from './pages/Messages';
import { StripeIntegrationTest } from './components/StripeIntegrationTest';
import { SubscriptionTestComplete } from './pages/SubscriptionTestComplete';
import { ContentRestriction } from './components/ContentRestriction';
import FreeUserTest from './pages/FreeUserTest';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<SignIn />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="/auth" element={<Auth />} />
      {/* App shell with global top header */}
      <Route path="/app" element={<App />}>
        {/* Free user accessible routes */}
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
        <Route path="profile" element={<Profile />} />
        <Route path="profile/:userId" element={<PublicProfile />} />
        <Route path="settings" element={<Settings />} />

        {/* Paid user accessible routes */}
        <Route path="courses" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <Courses />
          </ContentRestriction>
        } />
        <Route path="courses/:courseId" element={
          <ContentRestriction requiredTier="paid" contentType="posts">
            <CourseSingle />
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

        {/* Teacher/Admin accessible routes */}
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

        {/* Admin only routes */}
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

        {/* Test routes */}
        <Route path="simple-dashboard" element={<SimpleDashboard />} />
        <Route path="test" element={<SimpleTest />} />
        <Route path="complete-dashboard" element={<CompleteSimpleDashboard />} />
        <Route path="lesson-mockup" element={<LessonStructureMockup />} />
        <Route path="subscription-test" element={<SubscriptionTest />} />
        <Route path="subscription-test-complete" element={<SubscriptionTestComplete />} />
        <Route path="stripe-test" element={<StripeIntegrationTest />} />
        <Route path="free-user-test" element={<FreeUserTest />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
} 