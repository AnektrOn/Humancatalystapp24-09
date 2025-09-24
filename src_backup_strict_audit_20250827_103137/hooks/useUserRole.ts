import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUserRoles, UserRole } from './useUserRoles';

interface UserRoleState {
  role: UserRole;
  loading: boolean;
  isAdmin: boolean;
  isModerator: boolean;
  isTeacher: boolean;
  isAmbassador: boolean;
  isPaidUser: boolean;
}

export const useUserRole = () => {
  const { currentUser, loading } = useUserRoles();
  const [state, setState] = useState<UserRoleState>({
    role: 'free_user',
    loading: true,
    isAdmin: false,
    isModerator: false,
    isTeacher: false,
    isAmbassador: false,
    isPaidUser: false
  });

  useEffect(() => {
    if (!loading && currentUser) {
      const highestRole = currentUser.roles.includes('admin') ? 'admin' :
                         currentUser.roles.includes('teacher') ? 'teacher' :
                         currentUser.roles.includes('ambassador') ? 'ambassador' :
                         currentUser.roles.includes('paid_user') ? 'paid_user' : 'free_user';

      setState({
        role: highestRole,
        loading: false,
        isAdmin: currentUser.roles.includes('admin'),
        isModerator: currentUser.roles.includes('teacher'), // teacher acts as moderator
        isTeacher: currentUser.roles.includes('teacher'),
        isAmbassador: currentUser.roles.includes('ambassador'),
        isPaidUser: currentUser.roles.includes('paid_user')
      });
    } else if (!loading && !currentUser) {
      setState({
        role: 'free_user',
        loading: false,
        isAdmin: false,
        isModerator: false,
        isTeacher: false,
        isAmbassador: false,
        isPaidUser: false
      });
    }
  }, [currentUser, loading]);

  const assignRole = async (userId: string, role: UserRole) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !state.isAdmin) {
        throw new Error('Unauthorized');
      }

      // Remove existing role
      await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId);

      // Add new role
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: role,
          assigned_by: user.id
        });

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Error assigning role:', error);
      return { success: false, error };
    }
  };

  return {
    ...state,
    assignRole
  };
};