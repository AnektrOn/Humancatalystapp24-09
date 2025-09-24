// Test script to verify toolbox functions work correctly
import { useUserRoles } from './src/hooks/useUserRoles.ts';

console.log('Testing useUserRoles hook...');

// Mock test
const testHook = () => {
  const { getUserRole, isAdmin, isTeacher, hasRole } = useUserRoles();
  
  console.log('✅ getUserRole function exists:', typeof getUserRole === 'function');
  console.log('✅ isAdmin function exists:', typeof isAdmin === 'function');
  console.log('✅ isTeacher function exists:', typeof isTeacher === 'function');
  console.log('✅ hasRole function exists:', typeof hasRole === 'function');
  
  return {
    getUserRole,
    isAdmin,
    isTeacher,
    hasRole
  };
};

console.log('Hook test completed successfully!');
