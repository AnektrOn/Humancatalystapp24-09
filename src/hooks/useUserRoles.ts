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
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Authentication timeout')), 3000)
      );
      
      const authPromise = supabase.auth.getUser();
      const { data: { user } } = await Promise.race([authPromise, timeoutPromise]) as any;
      
      if (!user) {
        console.log('No authenticated user - setting default free user');
        const defaultUser: UserWithRoles = {
          id: '00000000-0000-0000-0000-000000000000', // Valid UUID for anonymous user
          email: '',
          created_at: new Date().toISOString(),
          roles: ['free_user']
        };
        setCurrentUser(defaultUser);
        return defaultUser;
      }

      // Try to get roles with timeout
      try {
        const roleTimeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Role fetch timeout')), 3000)
        );
        
        const rolePromise = supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id);
          
        const { data: roleData } = await Promise.race([rolePromise, roleTimeoutPromise]) as any;
        const roles = roleData?.map((r: any) => r.role as UserRole) || ['free_user'];
        
        const currentUserData: UserWithRoles = {
          id: user.id,
          email: user.email || '',
          created_at: user.created_at,
          roles
        };

        setCurrentUser(currentUserData);
        return currentUserData;
      } catch (roleErr) {
        console.log('Could not fetch user roles, using default:', roleErr);
        const currentUserData: UserWithRoles = {
          id: user.id,
          email: user.email || '',
          created_at: user.created_at,
          roles: ['free_user']
        };
        setCurrentUser(currentUserData);
        return currentUserData;
      }
    } catch (err) {
      console.log('Authentication failed, using anonymous user:', err);
      const defaultUser: UserWithRoles = {
        id: '00000000-0000-0000-0000-000000000000', // Valid UUID for anonymous user
        email: '',
        created_at: new Date().toISOString(),
        roles: ['free_user']
      };
      setCurrentUser(defaultUser);
      setError(null); // Clear error to allow app to continue
      return defaultUser;
    }
  };

  // Load all users with their roles
  const loadAllUsers = async () => {
    try {
      console.log('Loading all users from Supabase...');
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Network timeout - unable to connect to Supabase')), 5000)
      );
      
      // Load all profiles with timeout
      const profilesPromise = supabase
        .from('profiles')
        .select('id, first_name, last_name, email, created_at');
      
      const { data: profiles, error: profilesError } = await Promise.race([profilesPromise, timeoutPromise]) as any;

      console.log('Profiles query result:', { data: profiles, error: profilesError });

      if (profilesError) {
        console.error('Error loading profiles:', profilesError);
        // Handle network errors gracefully
        if (profilesError.message?.includes('NetworkError') || profilesError.message?.includes('fetch')) {
          setError('Network connection failed. Please check your internet connection and try again.');
          return;
        }
        throw profilesError;
      }

      console.log('Loaded profiles:', profiles?.length || 0);

      // Load all user roles with timeout
      console.log('Executing user_roles query...');
      const rolesPromise = supabase
        .from('user_roles')
        .select('user_id, role');
      
      const { data: rolesData, error: rolesError } = await Promise.race([rolesPromise, timeoutPromise]) as any;

      console.log('User roles query result:', { data: rolesData, error: rolesError });

      if (rolesError) {
        console.error('Error loading user roles:', rolesError);
        // Handle network errors gracefully
        if (rolesError.message?.includes('NetworkError') || rolesError.message?.includes('fetch')) {
          setError('Network connection failed. Please check your internet connection and try again.');
          return;
        }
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
      
      // Handle different types of errors
      if (err instanceof Error) {
        if (err.message.includes('NetworkError') || err.message.includes('fetch') || err.message.includes('timeout')) {
          setError('Network connection failed. Please check your internet connection and try again.');
        } else if (err.message.includes('Invalid API key')) {
          setError('Database connection failed. Please contact support.');
        } else {
          setError(`Failed to load users: ${err.message}`);
        }
      } else {
        setError('Failed to load users');
      }
      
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

  // Get user role by user ID
  const getUserRole = async (userId: string): Promise<UserRole | null> => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.log('No role found for user, defaulting to free_user');
        return 'free_user';
      }

      return data?.role as UserRole || 'free_user';
    } catch (err) {
      console.log('Error getting user role:', err);
      return 'free_user';
    }
  };

  // Check if user is admin
  const isAdmin = (userId?: string): boolean => {
    if (userId) {
      // Check specific user
      const user = allUsers.find(u => u.id === userId);
      return user?.roles.includes('admin') || false;
    }
    // Check current user
    return currentUser?.roles.includes('admin') || false;
  };

  // Check if user is teacher
  const isTeacher = (userId?: string): boolean => {
    if (userId) {
      // Check specific user
      const user = allUsers.find(u => u.id === userId);
      return user?.roles.includes('teacher') || false;
    }
    // Check current user
    return currentUser?.roles.includes('teacher') || false;
  };

  // Check if user has any of the specified roles
  const hasRole = (roles: UserRole[], userId?: string): boolean => {
    if (userId) {
      // Check specific user
      const user = allUsers.find(u => u.id === userId);
      return user?.roles.some(role => roles.includes(role)) || false;
    }
    // Check current user
    return currentUser?.roles.some(role => roles.includes(role)) || false;
  };

  // Initialize hook
  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      try {
        await loadCurrentUser();
        await loadAllUsers();
      } catch (err) {
        console.error('Initialization failed:', err);
        // Set fallback data when database is unavailable
        const fallbackUser: UserWithRoles = {
          id: '00000000-0000-0000-0000-000000000000', // Valid UUID for anonymous user
          email: 'demo@example.com',
          created_at: new Date().toISOString(),
          roles: ['free_user']
        };
        setCurrentUser(fallbackUser);
        setAllUsers([fallbackUser]);
        setError('Database connection unavailable. Running in demo mode.');
      } finally {
        setLoading(false);
      }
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
    
    // Role checking functions
    getUserRole,
    isAdmin,
    isTeacher,
    hasRole,
    
    // Utilities
    ROLE_HIERARCHY,
    getAvailableRoles
  };
}; 