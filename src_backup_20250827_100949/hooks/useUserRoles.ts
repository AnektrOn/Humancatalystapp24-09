import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type UserRole = 'admin' | 'teacher' | 'ambassador' | 'paid_user' | 'free_user';

export interface UserWithRoles {
  id: string;
  email: string;
  full_name?: string;
  created_at: string;
  roles: UserRole[];
}

export interface RoleHierarchy {
  canAssign: UserRole[];
  canManage: UserRole[];
  displayName: string;
  description: string;
  color: string;
  icon: string;
}

export const ROLE_HIERARCHY: Record<UserRole, RoleHierarchy> = {
  admin: {
    canAssign: ['admin', 'teacher', 'ambassador', 'paid_user', 'free_user'],
    canManage: ['admin', 'teacher', 'ambassador', 'paid_user', 'free_user'],
    displayName: 'Administrator',
    description: 'Full system access and control',
    color: 'text-yellow-500',
    icon: '👑'
  },
  teacher: {
    canAssign: ['teacher', 'ambassador', 'paid_user', 'free_user'],
    canManage: ['teacher', 'ambassador', 'paid_user', 'free_user'],
    displayName: 'Teacher',
    description: 'Can create and manage courses',
    color: 'text-blue-500',
    icon: '🎓'
  },
  ambassador: {
    canAssign: ['ambassador', 'paid_user', 'free_user'],
    canManage: ['ambassador', 'paid_user', 'free_user'],
    displayName: 'Ambassador',
    description: 'Can promote and manage community',
    color: 'text-green-500',
    icon: '🛡️'
  },
  paid_user: {
    canAssign: ['paid_user', 'free_user'],
    canManage: ['paid_user', 'free_user'],
    displayName: 'Paid User',
    description: 'Premium access to content',
    color: 'text-purple-500',
    icon: '⚡'
  },
  free_user: {
    canAssign: ['free_user'],
    canManage: ['free_user'],
    displayName: 'Free User',
    description: 'Basic access to platform',
    color: 'text-gray-500',
    icon: '👤'
  }
};

export const useUserRoles = () => {
  const [currentUser, setCurrentUser] = useState<UserWithRoles | null>(null);
  const [allUsers, setAllUsers] = useState<UserWithRoles[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load current user and their roles
  const loadCurrentUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('No authenticated user');
        return null;
      }

      const { data: roleData } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      const roles = roleData?.map(r => r.role as UserRole) || ['free_user'];
      
      const currentUserData: UserWithRoles = {
        id: user.id,
        email: user.email || '',
        created_at: user.created_at,
        roles
      };

      setCurrentUser(currentUserData);
      return currentUserData;
    } catch (err) {
      setError('Failed to load current user');
      console.error('Error loading current user:', err);
      return null;
    }
  };

  // Load all users with their roles
  const loadAllUsers = async () => {
    try {
      console.log('Loading all users from Supabase...');
      
      // Load all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, email, created_at');

      console.log('Profiles query result:', { data: profiles, error: profilesError });

      if (profilesError) {
        console.error('Error loading profiles:', profilesError);
        throw profilesError;
      }

      console.log('Loaded profiles:', profiles?.length || 0);

      // Load all user roles
      console.log('Executing user_roles query...');
      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role');

      console.log('User roles query result:', { data: rolesData, error: rolesError });

      if (rolesError) {
        console.error('Error loading user roles:', rolesError);
        throw rolesError;
      }

      console.log('Loaded user roles:', rolesData?.length || 0);

      // Get current user to access their email
      const { data: { user: currentAuthUser } } = await supabase.auth.getUser();
      
      const usersWithRoles: UserWithRoles[] = (profiles || []).map(profile => {
        const userRoles = rolesData?.filter(r => r.user_id === profile.id) || [];
        const roles = userRoles.map(r => r.role as UserRole);
        
        // Ensure every user has at least 'free_user' role
        if (!roles.includes('free_user')) {
          roles.push('free_user');
        }
        
        // Combine first_name and last_name for display
        const fullName = [profile.first_name, profile.last_name]
          .filter(Boolean)
          .join(' ');
        
        // Use email from profiles if available, otherwise fall back to display name
        let email = profile.email || '';
        
        // If no email in profiles, use current user's email if it's the current user
        if (!email && profile.id === currentAuthUser?.id) {
          email = currentAuthUser.email || '';
        }
        
        // If still no email, create a better display name
        if (!email) {
          if (profile.first_name || profile.last_name) {
            email = `${profile.first_name || ''} ${profile.last_name || ''}`.trim();
          } else {
            email = `User ${profile.id.slice(0, 8)}`;
          }
        }
        
        return {
          id: profile.id,
          email: email || 'No email',
          full_name: fullName || undefined,
          created_at: profile.created_at,
          roles
        };
      });

      console.log('Processed users with roles:', usersWithRoles.length);
      setAllUsers(usersWithRoles);
      return usersWithRoles;
    } catch (err) {
      console.error('Error loading users:', err);
      setError('Failed to load users');
      return [];
    }
  };

  // Check if current user can assign a specific role
  const canAssignRole = (roleToAssign: UserRole): boolean => {
    if (!currentUser) return false;
    
    // ONLY admins can assign roles
    if (!currentUser.roles.includes('admin')) {
      return false;
    }
    
    // Admins can assign any role
    return true;
  };

  // Check if current user can manage a specific user
  const canManageUser = (targetUser: UserWithRoles): boolean => {
    if (!currentUser) return false;
    
    // ONLY admins can manage users
    if (!currentUser.roles.includes('admin')) {
      return false;
    }
    
    // Admins can manage any user
    return true;
  };

  // Add role to user
  const addRoleToUser = async (userId: string, role: UserRole): Promise<boolean> => {
    try {
      if (!canAssignRole(role)) {
        throw new Error(`You don't have permission to assign ${role} role`);
      }

      const { error } = await supabase
        .from('user_roles')
        .insert([{ user_id: userId, role }]);

      if (error) throw error;

      // Reload users
      await loadAllUsers();
      return true;
    } catch (err) {
      console.error('Error adding role:', err);
      setError(err instanceof Error ? err.message : 'Failed to add role');
      return false;
    }
  };

  // Remove role from user
  const removeRoleFromUser = async (userId: string, role: UserRole): Promise<boolean> => {
    try {
      if (role === 'free_user') {
        throw new Error('Cannot remove free_user role');
      }

      if (!canAssignRole(role)) {
        throw new Error(`You don't have permission to remove ${role} role`);
      }

      const { error } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId)
        .eq('role', role);

      if (error) throw error;

      // Reload users
      await loadAllUsers();
      return true;
    } catch (err) {
      console.error('Error removing role:', err);
      setError(err instanceof Error ? err.message : 'Failed to remove role');
      return false;
    }
  };

  // Get available roles that can be assigned
  const getAvailableRoles = (): UserRole[] => {
    return Object.keys(ROLE_HIERARCHY) as UserRole[];
  };

  // Get roles that current user can assign
  const getAssignableRoles = (): UserRole[] => {
    return getAvailableRoles().filter(role => canAssignRole(role));
  };

  // Initialize hook
  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      await loadCurrentUser();
      await loadAllUsers();
      setLoading(false);
    };
    
    initialize();
  }, []);

  return {
    // State
    currentUser,
    allUsers,
    loading,
    error,
    
    // Actions
    loadCurrentUser,
    loadAllUsers,
    addRoleToUser,
    removeRoleFromUser,
    
    // Permissions
    canAssignRole,
    canManageUser,
    getAssignableRoles,
    
    // Utilities
    ROLE_HIERARCHY,
    getAvailableRoles
  };
}; 