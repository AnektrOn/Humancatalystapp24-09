import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  useUserRoles, 
  UserWithRoles, 
  UserRole, 
  ROLE_HIERARCHY 
} from '@/hooks/useUserRoles';
import { 
  Crown, 
  GraduationCap, 
  Shield, 
  Zap, 
  UserCheck, 
  Plus, 
  Minus,
  AlertTriangle,
  Info,
  Save,
  X
} from 'lucide-react';

const RoleIcon = ({ role }: { role: UserRole }) => {
  const icons = {
    admin: <Crown className="h-4 w-4 text-yellow-500" />,
    teacher: <GraduationCap className="h-4 w-4 text-blue-500" />,
    ambassador: <Shield className="h-4 w-4 text-green-500" />,
    paid_user: <Zap className="h-4 w-4 text-purple-500" />,
    free_user: <UserCheck className="h-4 w-4 text-gray-500" />
  };
  
  return icons[role];
};

const RoleBadge = ({ role }: { role: UserRole }) => {
  const hierarchy = ROLE_HIERARCHY[role];
  
  return (
    <Badge 
      variant={role === 'admin' || role === 'teacher' ? 'default' : 'secondary'}
      className="flex items-center gap-1"
    >
      <span>{hierarchy.icon}</span>
      {hierarchy.displayName}
    </Badge>
  );
};

const UserRoleManager = () => {
  const {
    currentUser,
    allUsers,
    loading,
    error,
    addRoleToUser,
    removeRoleFromUser,
    canManageUser,
    getAssignableRoles,
    ROLE_HIERARCHY
  } = useUserRoles();

  const [selectedUser, setSelectedUser] = useState<UserWithRoles | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole | ''>('');
  const [pendingChanges, setPendingChanges] = useState<Map<string, UserRole[]>>(new Map());
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  // Get current roles for a user (including pending changes)
  const getCurrentRoles = (user: UserWithRoles): UserRole[] => {
    const pending = pendingChanges.get(user.id);
    return pending || user.roles;
  };

  // Add role to pending changes
  const addRoleToPending = (userId: string, role: UserRole) => {
    const currentRoles = getCurrentRoles(allUsers.find(u => u.id === userId) || { id: userId, email: '', created_at: '', roles: [] });
    
    if (!currentRoles.includes(role)) {
      const newRoles = [...currentRoles, role];
      setPendingChanges(prev => new Map(prev).set(userId, newRoles));
      toast({
        title: "Role Added",
        description: `${ROLE_HIERARCHY[role].displayName} role added to pending changes`,
      });
    }
  };

  // Remove role from pending changes
  const removeRoleFromPending = (userId: string, role: UserRole) => {
    if (role === 'free_user') {
      toast({
        title: "Error",
        description: "Cannot remove free_user role",
        variant: "destructive"
      });
      return;
    }

    const currentRoles = getCurrentRoles(allUsers.find(u => u.id === userId) || { id: userId, email: '', created_at: '', roles: [] });
    const newRoles = currentRoles.filter(r => r !== role);
    
    setPendingChanges(prev => new Map(prev).set(userId, newRoles));
    toast({
      title: "Role Removed",
      description: `${ROLE_HIERARCHY[role].displayName} role removed from pending changes`,
    });
  };

  // Save all pending changes
  const saveAllChanges = async () => {
    if (pendingChanges.size === 0) {
      toast({
        title: "No Changes",
        description: "No changes to save",
      });
      return;
    }

    setSaving(true);
    let successCount = 0;
    let errorCount = 0;

    try {
      for (const [userId, newRoles] of pendingChanges) {
        const user = allUsers.find(u => u.id === userId);
        if (!user) continue;

        const originalRoles = user.roles;
        
        // Remove roles that are no longer in newRoles
        for (const role of originalRoles) {
          if (role !== 'free_user' && !newRoles.includes(role)) {
            const success = await removeRoleFromUser(userId, role);
            if (!success) errorCount++;
          }
        }

        // Add roles that are new
        for (const role of newRoles) {
          if (!originalRoles.includes(role)) {
            const success = await addRoleToUser(userId, role);
            if (success) successCount++;
            else errorCount++;
          }
        }
      }

      if (errorCount === 0) {
        toast({
          title: "Success",
          description: `Successfully updated roles for ${successCount} users`,
        });
        setPendingChanges(new Map());
      } else {
        toast({
          title: "Partial Success",
          description: `Updated ${successCount} roles, ${errorCount} errors occurred`,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error saving changes:', error);
      toast({
        title: "Error",
        description: "Failed to save changes",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  // Clear all pending changes
  const clearPendingChanges = () => {
    setPendingChanges(new Map());
    toast({
      title: "Changes Cleared",
      description: "All pending changes have been cleared",
    });
  };

  const createFirstAdmin = async () => {
    try {
      // Get the first user from allUsers
      if (allUsers.length === 0) {
        toast({
          title: "Error",
          description: "No users found in the system",
          variant: "destructive"
        });
        return;
      }

      const firstUser = allUsers[0];
      
      // Check if user already has admin role
      if (firstUser.roles.includes('admin')) {
        toast({
          title: "Info",
          description: "User already has admin role"
        });
        return;
      }

      const success = await addRoleToUser(firstUser.id, 'admin');
      
      if (success) {
        toast({
          title: "Success",
          description: `Admin role created for ${firstUser.email}. You can now manage user roles.`,
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to create admin role",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error creating first admin:', error);
      toast({
        title: "Error",
        description: "Failed to create admin role",
        variant: "destructive"
      });
    }
  };

  const assignableRoles = getAssignableRoles();

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <p>Loading user roles...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  if (!currentUser) {
    return (
      <Card>
        <CardContent className="p-6">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>Please log in to manage user roles.</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Check if user is admin
  if (!currentUser.roles.includes('admin')) {
    const hasAnyAdmin = allUsers.some(user => user.roles.includes('admin'));
    
    return (
      <Card>
        <CardContent className="p-6">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {hasAnyAdmin 
                ? `Only administrators can manage user roles. You currently have the following roles: ${currentUser.roles.join(', ')}`
                : "No administrators found in the system. You need to create the first admin user."
              }
            </AlertDescription>
          </Alert>
          
          {!hasAnyAdmin && (
            <div className="mt-4">
              <Button onClick={createFirstAdmin} className="w-full">
                <Crown className="h-4 w-4 mr-2" />
                Create First Admin
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                This will assign admin role to the first user in the system: {allUsers[0]?.email}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current User Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Your Roles & Permissions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">
                {currentUser.email}
              </p>
              <div className="flex flex-wrap gap-2">
                {currentUser.roles.map((role) => (
                  <RoleBadge key={role} role={role} />
                ))}
              </div>
            </div>
            
            <Separator />
            
            <div>
              <p className="text-sm font-medium mb-2">Roles you can assign:</p>
              <div className="flex flex-wrap gap-2">
                {assignableRoles.map((role) => (
                  <Badge key={role} variant="outline" className="text-xs">
                    {ROLE_HIERARCHY[role].icon} {ROLE_HIERARCHY[role].displayName}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Role Hierarchy Info */}
      <Card>
        <CardHeader>
          <CardTitle>Role Hierarchy</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {Object.entries(ROLE_HIERARCHY).map(([role, hierarchy]) => (
              <div key={role} className="flex items-start gap-4 p-3 border rounded-lg">
                <div className="flex-shrink-0">
                  <span className="text-2xl">{hierarchy.icon}</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium">{hierarchy.displayName}</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    {hierarchy.description}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    <span className="text-xs text-muted-foreground">Can assign:</span>
                    {hierarchy.canAssign.map((assignableRole) => (
                      <Badge key={assignableRole} variant="outline" className="text-xs">
                        {ROLE_HIERARCHY[assignableRole].icon} {ROLE_HIERARCHY[assignableRole].displayName}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* User Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Manage User Roles</CardTitle>
            {pendingChanges.size > 0 && (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-orange-600 border-orange-600">
                  {pendingChanges.size} pending changes
                </Badge>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={clearPendingChanges}
                  disabled={saving}
                >
                  <X className="h-4 w-4 mr-1" />
                  Cancel
                </Button>
                <Button 
                  onClick={saveAllChanges}
                  disabled={saving}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Save className="h-4 w-4 mr-1" />
                  {saving ? 'Saving...' : 'Save All Changes'}
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {allUsers.map((user) => {
              const currentRoles = getCurrentRoles(user);
              const hasPendingChanges = pendingChanges.has(user.id);
              
              return (
                <div key={user.id} className={`border rounded-lg p-4 ${hasPendingChanges ? 'border-orange-300 bg-orange-50' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="font-medium">{user.email}</p>
                        {user.full_name && (
                          <span className="text-sm text-muted-foreground">
                            ({user.full_name})
                          </span>
                        )}
                        {hasPendingChanges && (
                          <Badge variant="outline" className="text-orange-600 border-orange-600 text-xs">
                            Pending
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mb-3">
                        {currentRoles.map((role) => (
                          <div key={role} className="flex items-center gap-1">
                            <RoleBadge role={role} />
                            {role !== 'free_user' && canManageUser(user) && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeRoleFromPending(user.id, role)}
                                className="h-6 w-6 p-0"
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {canManageUser(user) && (
                      <div className="flex items-center gap-2">
                        <Select onValueChange={(value: UserRole) => addRoleToPending(user.id, value)}>
                          <SelectTrigger className="w-40">
                            <SelectValue placeholder="Add role" />
                          </SelectTrigger>
                          <SelectContent>
                            {getAssignableRoles()
                              .filter(role => !currentRoles.includes(role))
                              .map((role) => (
                                <SelectItem key={role} value={role}>
                                  <div className="flex items-center gap-2">
                                    <span>{ROLE_HIERARCHY[role].icon}</span>
                                    {ROLE_HIERARCHY[role].displayName}
                                  </div>
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserRoleManager; 