-- Add new role types to the system
-- This migration ensures the user_roles table supports multiple roles per user

-- Add comments to document the role hierarchy
COMMENT ON COLUMN user_roles.role IS 'User role: admin, teacher, ambassador, paid_user, free_user';

-- Role hierarchy rules:
-- admin can be: admin, teacher, ambassador, paid_user, free_user
-- teacher can be: teacher, ambassador, paid_user, free_user  
-- ambassador can be: ambassador, paid_user, free_user
-- paid_user can be: paid_user, free_user
-- free_user can be: free_user only

-- Ensure every user has at least free_user role
-- This will be handled by the application logic

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id_role ON user_roles(user_id, role);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role); 