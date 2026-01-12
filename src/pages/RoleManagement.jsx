import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Shield, 
  Users, 
  Search, 
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { getUserRole, getRoleDisplayName, getRoleColor, getRoleDescription } from '../components/utils/permissions';

export default function RoleManagement() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const { user, loading } = useAuth();

  // Check if user has permission to manage roles
  const userRole = getUserRole(user);
  const canManageRoles = user?.user_metadata?.role === 'admin';

  const { data: rolePermissions = [], isLoading: loadingRoles } = useQuery({
    queryKey: ['role-permissions'],
    queryFn: () => dataClient.entities.RolePermission.list(),
    enabled: canManageRoles,
    initialData: []
  });

  const { data: allUsers = [], isLoading: loadingUsers } = useQuery({
    queryKey: ['all-users'],
    queryFn: () => dataClient.entities.User.list(),
    enabled: canManageRoles,
    initialData: []
  });

  const seedPermissionsMutation = useMutation({
    mutationFn: () => dataClient.functions.invoke('seedRolePermissions', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['role-permissions'] });
      toast.success('Role permissions initialized successfully');
    },
    onError: (error) => {
      toast.error('Failed to seed permissions: ' + error.message);
    }
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: ({ userId, newRole }) => {
      return dataClient.entities.User.update(userId, { permissions_role: newRole });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-users'] });
      toast.success('User role updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update user role: ' + error.message);
    }
  });

  const filteredUsers = allUsers.filter(u => 
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-4">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!canManageRoles) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-4">
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Access Denied</h2>
            <p className="text-gray-400">Only administrators can manage user roles and permissions</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Role Management</h1>
            <p className="text-gray-400">Configure user roles and permissions</p>
          </div>
          <Button
            onClick={() => seedPermissionsMutation.mutate()}
            disabled={seedPermissionsMutation.isPending}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            {seedPermissionsMutation.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 mr-2" />
            )}
            Initialize/Reset Roles
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Total Roles</span>
              </div>
              <p className="text-2xl font-bold text-white">{rolePermissions.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Total Users</span>
              </div>
              <p className="text-2xl font-bold text-white">{allUsers.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Admins</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {allUsers.filter(u => u.role === 'admin').length}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-xs text-gray-400">Active Roles</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {rolePermissions.filter(r => r.is_active).length}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Role Definitions */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-500" />
              Role Definitions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {loadingRoles ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
              </div>
            ) : rolePermissions.length === 0 ? (
              <div className="text-center py-8">
                <Shield className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-4">No roles defined yet</p>
                <Button
                  onClick={() => seedPermissionsMutation.mutate()}
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  Initialize Default Roles
                </Button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {rolePermissions.map(role => (
                  <Card key={role.id} className="bg-[#1a2128] border-[#2d3748]">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <Badge className={getRoleColor(role.role_name)}>
                            {getRoleDisplayName(role.role_name)}
                          </Badge>
                          <p className="text-sm text-gray-400 mt-2">{role.description}</p>
                        </div>
                        {role.is_active && (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        )}
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="grid grid-cols-2 gap-2">
                          {role.permissions && typeof role.permissions === 'object' && Object.entries(role.permissions).map(([resource, perms]) => {
                            if (!perms || typeof perms !== 'object') return null;
                            
                            const enabledPerms = Object.entries(perms)
                              .filter(([, enabled]) => enabled)
                              .map(([perm]) => perm);
                            
                            if (enabledPerms.length === 0) return null;
                            
                            return (
                              <div key={resource} className="bg-[#151b23] p-2 rounded">
                                <p className="text-gray-300 font-medium capitalize mb-1">
                                  {resource}
                                </p>
                                <p className="text-gray-500 text-xs">
                                  {enabledPerms.join(', ')}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* User Role Assignment */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              User Role Assignment
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {/* Search */}
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[#1a2128] border-[#2d3748] text-white"
              />
            </div>

            {/* User List */}
            {loadingUsers ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              </div>
            ) : (
              <div className="space-y-3">
                {filteredUsers.map(u => (
                  <div
                    key={u.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-white font-medium">{u.full_name}</p>
                        {u.role === 'admin' && (
                          <Badge className="bg-purple-500/20 text-purple-500 text-xs">
                            Platform Admin
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-400">{u.email}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge className={getRoleColor(getUserRole(u))}>
                        {getRoleDisplayName(getUserRole(u))}
                      </Badge>
                      
                      <select
                        value={u.permissions_role || 'standard_user'}
                        onChange={(e) => updateUserRoleMutation.mutate({
                          userId: u.id,
                          newRole: e.target.value
                        })}
                        disabled={updateUserRoleMutation.isPending}
                        className="px-3 py-1.5 bg-[#151b23] border border-[#2d3748] rounded text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="admin">Administrator</option>
                        <option value="property_manager">Property Manager</option>
                        <option value="inspector">Inspector</option>
                        <option value="contractor_admin">Contractor Admin</option>
                        <option value="contractor">Contractor</option>
                        <option value="standard_user">Standard User</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}