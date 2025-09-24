-- ========================================
-- CRITICAL BUG FIX #2: AVATAR STORAGE CONFIGURATION
-- ========================================
-- This migration ensures proper avatar storage configuration
-- Fixes storage bucket issues and permissions

-- ========================================
-- 1. CREATE AVATARS STORAGE BUCKET
-- ========================================

-- Create avatars bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

-- ========================================
-- 2. SET UP STORAGE POLICIES
-- ========================================

-- Policy for authenticated users to upload their own avatars
CREATE POLICY "Users can upload their own avatars" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy for authenticated users to update their own avatars
CREATE POLICY "Users can update their own avatars" ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy for authenticated users to delete their own avatars
CREATE POLICY "Users can delete their own avatars" ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy for anyone to view avatars (public read)
CREATE POLICY "Anyone can view avatars" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'avatars');

-- ========================================
-- 3. CREATE STORAGE HELPER FUNCTIONS
-- ========================================

-- Function to get user's avatar URL
CREATE OR REPLACE FUNCTION get_user_avatar_url(user_uuid UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  avatar_url TEXT;
BEGIN
  -- Get avatar URL from profiles table
  SELECT avatar_url INTO avatar_url
  FROM profiles
  WHERE id = user_uuid;
  
  RETURN COALESCE(avatar_url, '');
END;
$$;

-- Function to clean up old avatars when new one is uploaded
CREATE OR REPLACE FUNCTION cleanup_old_avatars(user_uuid UUID, new_avatar_path TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  old_files RECORD;
BEGIN
  -- Find old avatar files for this user
  FOR old_files IN 
    SELECT name
    FROM storage.objects
    WHERE bucket_id = 'avatars'
    AND name LIKE user_uuid::text || '/%'
    AND name != new_avatar_path
  LOOP
    -- Delete old avatar file
    DELETE FROM storage.objects
    WHERE bucket_id = 'avatars'
    AND name = old_files.name;
  END LOOP;
  
  RETURN true;
END;
$$;

-- Function to validate avatar file
CREATE OR REPLACE FUNCTION validate_avatar_file(
  file_size BIGINT,
  mime_type TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check file size (max 5MB)
  IF file_size > 5242880 THEN
    RETURN false;
  END IF;
  
  -- Check mime type
  IF mime_type NOT IN ('image/jpeg', 'image/jpg', 'image/png', 'image/webp') THEN
    RETURN false;
  END IF;
  
  RETURN true;
END;
$$;

-- ========================================
-- 4. CREATE AVATAR UPLOAD TRIGGER
-- ========================================

-- Function to handle avatar upload events
CREATE OR REPLACE FUNCTION handle_avatar_upload()
RETURNS TRIGGER AS $$
BEGIN
  -- Validate the uploaded file
  IF NOT validate_avatar_file(NEW.metadata->>'size'::bigint, NEW.metadata->>'mimetype') THEN
    RAISE EXCEPTION 'Invalid avatar file: size or type not allowed';
  END IF;
  
  -- Clean up old avatars for this user
  PERFORM cleanup_old_avatars(
    (storage.foldername(NEW.name))[1]::uuid,
    NEW.name
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for avatar uploads
CREATE TRIGGER avatar_upload_trigger
  AFTER INSERT ON storage.objects
  FOR EACH ROW
  WHEN (NEW.bucket_id = 'avatars')
  EXECUTE FUNCTION handle_avatar_upload();

-- ========================================
-- 5. GRANT PERMISSIONS
-- ========================================

GRANT EXECUTE ON FUNCTION get_user_avatar_url(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION cleanup_old_avatars(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION validate_avatar_file(BIGINT, TEXT) TO authenticated;

-- ========================================
-- 6. CREATE STORAGE MONITORING VIEW
-- ========================================

CREATE OR REPLACE VIEW avatar_storage_stats AS
SELECT 
  COUNT(*) as total_avatars,
  SUM((metadata->>'size')::bigint) as total_size_bytes,
  AVG((metadata->>'size')::bigint) as avg_size_bytes,
  COUNT(DISTINCT (storage.foldername(name))[1]) as unique_users
FROM storage.objects
WHERE bucket_id = 'avatars';

GRANT SELECT ON avatar_storage_stats TO authenticated;

-- ========================================
-- 7. CREATE STORAGE CLEANUP FUNCTION
-- ========================================

-- Function to clean up orphaned avatar files
CREATE OR REPLACE FUNCTION cleanup_orphaned_avatars()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  orphaned_file RECORD;
  deleted_count INTEGER := 0;
BEGIN
  -- Find avatar files that don't have corresponding profile records
  FOR orphaned_file IN 
    SELECT name
    FROM storage.objects
    WHERE bucket_id = 'avatars'
    AND (storage.foldername(name))[1]::uuid NOT IN (
      SELECT id FROM profiles
    )
  LOOP
    -- Delete orphaned file
    DELETE FROM storage.objects
    WHERE bucket_id = 'avatars'
    AND name = orphaned_file.name;
    
    deleted_count := deleted_count + 1;
  END LOOP;
  
  RETURN deleted_count;
END;
$$;

GRANT EXECUTE ON FUNCTION cleanup_orphaned_avatars() TO authenticated;

-- ========================================
-- COMPLETION MESSAGE
-- ========================================

SELECT 'CRITICAL BUG FIX #2 COMPLETED: Avatar Storage Configuration' as status,
       'Avatar storage bucket configured with proper policies and validation' as message;
