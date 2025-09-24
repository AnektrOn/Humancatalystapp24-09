-- Add RLS functions for admin bulk operations
-- This migration adds functions to temporarily disable/enable RLS for admin operations

-- Function to disable RLS for posts table
CREATE OR REPLACE FUNCTION disable_rls_for_posts()
RETURNS void AS $$
BEGIN
  ALTER TABLE posts DISABLE ROW LEVEL SECURITY;
END;
$$ LANGUAGE plpgsql;

-- Function to enable RLS for posts table
CREATE OR REPLACE FUNCTION enable_rls_for_posts()
RETURNS void AS $$
BEGIN
  ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
END;
$$ LANGUAGE plpgsql;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION disable_rls_for_posts() TO authenticated;
GRANT EXECUTE ON FUNCTION enable_rls_for_posts() TO authenticated;

-- Add RPC functions for the client to call
CREATE OR REPLACE FUNCTION rpc_disable_rls_for_posts()
RETURNS void AS $$
BEGIN
  PERFORM disable_rls_for_posts();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION rpc_enable_rls_for_posts()
RETURNS void AS $$
BEGIN
  PERFORM enable_rls_for_posts();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant RPC permissions
GRANT EXECUTE ON FUNCTION rpc_disable_rls_for_posts() TO authenticated;
GRANT EXECUTE ON FUNCTION rpc_enable_rls_for_posts() TO authenticated; 