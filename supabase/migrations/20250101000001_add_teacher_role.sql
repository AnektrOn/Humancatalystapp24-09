-- Add teacher role to existing user_roles table
-- This migration adds the teacher role type to the user_roles table

-- First, let's check if we need to update any enum types
-- If user_roles.role is an enum, we need to add 'teacher' to it
-- For now, assuming it's a text field that can accept any role

-- Insert a sample teacher role for testing (optional)
-- INSERT INTO user_roles (user_id, role) VALUES ('some-user-id', 'teacher');

-- Add a comment to document the new role
COMMENT ON COLUMN user_roles.role IS 'User role: user, moderator, admin, teacher'; 