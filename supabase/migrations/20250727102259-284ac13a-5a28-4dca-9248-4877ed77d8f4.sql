-- Add missing columns to posts table for better content management
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS excerpt TEXT;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS post_type TEXT DEFAULT 'article';
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT false;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;

-- Update existing posts to have a title if they don't have one
UPDATE public.posts SET title = SUBSTRING(content FROM 1 FOR 100) WHERE title IS NULL;

-- Make title required for future posts
ALTER TABLE public.posts ALTER COLUMN title SET NOT NULL;