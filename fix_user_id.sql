-- Fix the user_id issue for posts insertion
-- First, let's see what users exist
SELECT id, email, created_at FROM auth.users LIMIT 10;

-- Option 1: Create a system user if none exists
-- This creates a system user for automated posts
INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'system@stellar-nexus.com',
  crypt('system-password', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "System User", "role": "system"}',
  false,
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

-- Option 2: If you prefer to use an existing user, uncomment and modify this:
-- UPDATE posts SET user_id = (SELECT id FROM auth.users LIMIT 1) WHERE user_id = '00000000-0000-0000-0000-000000000000';

-- Now let's verify the user exists
SELECT id, email FROM auth.users WHERE id = '00000000-0000-0000-0000-000000000000';

-- If the above doesn't work, let's try a different approach - use the first existing user
-- UPDATE posts SET user_id = (SELECT id FROM auth.users ORDER BY created_at LIMIT 1) WHERE user_id = '00000000-0000-0000-0000-000000000000'; 