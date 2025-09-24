-- Create dashboard_states table to store dashboard widget layout and settings
CREATE TABLE public.dashboard_states (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  widgets jsonb NOT NULL DEFAULT '[]'::jsonb,
  sidebar_open boolean NOT NULL DEFAULT false,
  grid_visible boolean NOT NULL DEFAULT false,
  background_image_url text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.dashboard_states ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can manage own dashboard state"
ON public.dashboard_states
FOR ALL
USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_dashboard_states_updated_at
BEFORE UPDATE ON public.dashboard_states
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add avatar_url column to profiles table for profile pictures
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS avatar_url text;