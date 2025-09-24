-- Complete database schema for all application features

-- Storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public) VALUES 
  ('avatars', 'avatars', true),
  ('thumbnails', 'thumbnails', true),
  ('attachments', 'attachments', false),
  ('course-materials', 'course-materials', false);

-- Video posts and Stellar Nexus content
CREATE TABLE IF NOT EXISTS public.video_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  youtube_url TEXT,
  youtube_id TEXT,
  thumbnail_url TEXT,
  duration INTEGER DEFAULT 0,
  family_alias TEXT,
  constellation_alias TEXT,
  tags TEXT[] DEFAULT '{}',
  xp_reward INTEGER DEFAULT 100,
  difficulty TEXT DEFAULT 'beginner',
  language TEXT DEFAULT 'en',
  is_published BOOLEAN DEFAULT false,
  scheduled_date TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Constellation families and constellations for Stellar Nexus
CREATE TABLE IF NOT EXISTS public.constellation_families (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  alias TEXT NOT NULL UNIQUE,
  level TEXT NOT NULL CHECK (level IN ('ignition', 'insight', 'transformation', 'godmode')),
  color TEXT DEFAULT '#6366f1',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.constellations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  alias TEXT NOT NULL,
  family_id UUID REFERENCES public.constellation_families(id),
  description TEXT,
  color TEXT DEFAULT '#6366f1',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enhanced tasks system
ALTER TABLE public.tasks 
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'personal',
ADD COLUMN IF NOT EXISTS estimated_time INTEGER,
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- Subtasks for tasks
CREATE TABLE IF NOT EXISTS public.subtasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  completed BOOLEAN DEFAULT false,
  xp_reward INTEGER DEFAULT 10,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Task attachments
CREATE TABLE IF NOT EXISTS public.task_attachments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'file',
  url TEXT NOT NULL,
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enhanced habit system
ALTER TABLE public.habits 
ADD COLUMN IF NOT EXISTS target_count INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'personal';

-- Habit completion logs
CREATE TABLE IF NOT EXISTS public.habit_completion_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  habit_id UUID REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  date DATE NOT NULL,
  completed BOOLEAN DEFAULT true,
  count INTEGER DEFAULT 1,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(habit_id, user_id, date)
);

-- Wellbeing logs for mood, stress, sleep tracking
CREATE TABLE IF NOT EXISTS public.wellbeing_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  date DATE NOT NULL,
  mood_rating INTEGER CHECK (mood_rating >= 1 AND mood_rating <= 10),
  stress_level INTEGER CHECK (stress_level >= 1 AND stress_level <= 10),
  sleep_hours DECIMAL(3,1),
  energy_level INTEGER CHECK (energy_level >= 1 AND energy_level <= 10),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Group types and enhanced groups
ALTER TABLE public.groups 
ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'study',
ADD COLUMN IF NOT EXISTS privacy TEXT DEFAULT 'public',
ADD COLUMN IF NOT EXISTS category TEXT,
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS level INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS xp_reward INTEGER DEFAULT 50,
ADD COLUMN IF NOT EXISTS max_members INTEGER,
ADD COLUMN IF NOT EXISTS banner_url TEXT,
ADD COLUMN IF NOT EXISTS rules TEXT[];

-- Challenge participants
ALTER TABLE public.challenge_participants
ADD COLUMN IF NOT EXISTS progress_data JSONB DEFAULT '{}';

-- Video post progress/completion tracking
CREATE TABLE IF NOT EXISTS public.video_post_completions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  video_post_id UUID REFERENCES public.video_posts(id),
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  watch_time_seconds INTEGER DEFAULT 0,
  UNIQUE(user_id, video_post_id)
);

-- Toolbox items for resources/tools
ALTER TABLE public.toolbox_items
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS author TEXT,
ADD COLUMN IF NOT EXISTS rating DECIMAL(2,1) DEFAULT 0,
ADD COLUMN IF NOT EXISTS downloads INTEGER DEFAULT 0;

-- Notifications system
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  read BOOLEAN DEFAULT false,
  action_url TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Analytics and tracking
CREATE TABLE IF NOT EXISTS public.user_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  session_start TIMESTAMP WITH TIME ZONE DEFAULT now(),
  session_end TIMESTAMP WITH TIME ZONE,
  pages_visited TEXT[] DEFAULT '{}',
  actions_taken JSONB DEFAULT '{}',
  device_info JSONB DEFAULT '{}'
);

-- Enable RLS on all new tables
ALTER TABLE public.video_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.constellation_families ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.constellations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subtasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_completion_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wellbeing_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_post_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Video posts - public readable, authenticated users can create
CREATE POLICY "Anyone can view published video posts" ON public.video_posts FOR SELECT USING (is_published = true);
CREATE POLICY "Authenticated users can create video posts" ON public.video_posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update own video posts" ON public.video_posts FOR UPDATE USING (auth.uid() = created_by);

-- Constellation data - publicly readable
CREATE POLICY "Anyone can view constellation families" ON public.constellation_families FOR SELECT USING (true);
CREATE POLICY "Anyone can view constellations" ON public.constellations FOR SELECT USING (true);

-- User-specific data policies
CREATE POLICY "Users can manage own subtasks" ON public.subtasks FOR ALL USING (
  EXISTS (SELECT 1 FROM public.tasks WHERE tasks.id = subtasks.task_id AND tasks.user_id = auth.uid())
);

CREATE POLICY "Users can manage own task attachments" ON public.task_attachments FOR ALL USING (
  EXISTS (SELECT 1 FROM public.tasks WHERE tasks.id = task_attachments.task_id AND tasks.user_id = auth.uid())
);

CREATE POLICY "Users can manage own habit logs" ON public.habit_completion_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own wellbeing entries" ON public.wellbeing_entries FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own video completions" ON public.video_post_completions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own notifications" ON public.notifications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own sessions" ON public.user_sessions FOR ALL USING (auth.uid() = user_id);

-- Storage policies for file uploads
CREATE POLICY "Avatar uploads are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Users can upload their own avatar" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Users can update their own avatar" ON storage.objects FOR UPDATE USING (
  bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Thumbnails are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'thumbnails');
CREATE POLICY "Authenticated users can upload thumbnails" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'thumbnails');

CREATE POLICY "Users can view their own attachments" ON storage.objects FOR SELECT USING (
  bucket_id = 'attachments' AND auth.uid()::text = (storage.foldername(name))[1]
);
CREATE POLICY "Users can upload their own attachments" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'attachments' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Create updated_at triggers
CREATE TRIGGER update_video_posts_updated_at BEFORE UPDATE ON public.video_posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_habits_updated_at BEFORE UPDATE ON public.habits FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_groups_updated_at BEFORE UPDATE ON public.groups FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();