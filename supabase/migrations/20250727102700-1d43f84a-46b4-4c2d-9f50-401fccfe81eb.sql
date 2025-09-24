-- Fix posts table to support the CreatePost component
ALTER TABLE public.posts 
ADD COLUMN IF NOT EXISTS title TEXT,
ADD COLUMN IF NOT EXISTS excerpt TEXT,
ADD COLUMN IF NOT EXISTS post_type TEXT DEFAULT 'article',
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;

-- Drop all existing policies on posts table
DROP POLICY IF EXISTS "Users can manage own posts" ON public.posts;
DROP POLICY IF EXISTS "Users can view public posts" ON public.posts;
DROP POLICY IF EXISTS "Users can create posts" ON public.posts;
DROP POLICY IF EXISTS "Users can update own posts" ON public.posts;
DROP POLICY IF EXISTS "Users can delete own posts" ON public.posts;
DROP POLICY IF EXISTS "Users can view published posts" ON public.posts;

-- Create new policies for posts
CREATE POLICY "Users can create posts" ON public.posts
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own posts" ON public.posts
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own posts" ON public.posts
FOR DELETE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can view published posts" ON public.posts
FOR SELECT 
USING (is_published = true OR auth.uid() = user_id);

-- Fix lessons table to make chapter_id optional
ALTER TABLE public.lessons 
ALTER COLUMN chapter_id DROP NOT NULL;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_posts_is_published ON public.posts(is_published);
CREATE INDEX IF NOT EXISTS idx_posts_featured ON public.posts(featured);
CREATE INDEX IF NOT EXISTS idx_posts_post_type ON public.posts(post_type);
CREATE INDEX IF NOT EXISTS idx_posts_tags ON public.posts USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_lessons_course_id ON public.lessons(course_id);