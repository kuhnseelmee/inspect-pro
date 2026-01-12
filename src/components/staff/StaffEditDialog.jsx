import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { User, Link2, Unlink, Search, Loader2 } from 'lucide-react';
import { getAuthUserFullName, getAuthUserRole } from '@/utils/authUser';

export default function StaffEditDialog({ isOpen, onClose, staff }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({});
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [showUserSearch, setShowUserSearch] = useState(false);

  useEffect(() => {
    if (staff && isOpen) {
      setFormData({
        staff_name: staff.staff_name || '',
        first_name: staff.first_name || '',
        last_name: staff.last_name || '',
        preferred_name: staff.preferred_name || '',
        email: staff.email || '',
        phone: staff.phone || '',
        mobile_phone: staff.mobile_phone || '',
        position: staff.position || '',
        emp_basis: staff.emp_basis || 'casual',
        status: staff.status || 'active',
        user_id: staff.user_id || '',
        is_inspector: staff.is_inspector || false,
        contractor_specializations: staff.contractor_specializations || [],
        comments: staff.comments || ''
      });
    }
  }, [staff, isOpen]);

  // Search for users
  const { data: users = [] } = useQuery({
    queryKey: ['users-search', userSearchTerm],
    queryFn: async () => {
      const allUsers = await dataClient.entities.User.list();
      if (!userSearchTerm) return allUsers;
      const searchTerm = userSearchTerm.toLowerCase();
      return allUsers.filter(u => {
        const userName = getAuthUserFullName(u).toLowerCase();
        return u.email?.toLowerCase().includes(searchTerm) || userName.includes(searchTerm);
      });
    },
    enabled: isOpen && showUserSearch
  });

  // Get linked user details
  const { data: linkedUser } = useQuery({
    queryKey: ['linked-user', formData.user_id],
    queryFn: async () => {
      if (!formData.user_id) return null;
      const users = await dataClient.entities.User.filter({ id: formData.user_id });
      return users[0] || null;
    },
    enabled: !!formData.user_id
  });

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      const response = await dataClient.functions.invoke('updateStaff', {
        staff_id: staff.id,
        data: data,
        audit_note: 'Staff record updated via UI'
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
      toast.success('Staff member updated successfully');
      onClose();
    },
    onError: (error) => {
      toast.error('Update failed: ' + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  const handleLinkUser = (user) => {
    setFormData({ ...formData, user_id: user.id });
    setShowUserSearch(false);
    setUserSearchTerm('');
  };

  const handleUnlinkUser = () => {
    setFormData({ ...formData, user_id: '' });
  };

  const linkedUserName = getAuthUserFullName(linkedUser);
  const linkedUserRole = getAuthUserRole(linkedUser);

  if (!staff) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-[#151b23] border-[#2d3748]">
        <DialogHeader>
          <DialogTitle className="text-white text-xl">
            Edit Staff Member: {staff.staff_name}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User Account Linking */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <User className="w-5 h-5 text-emerald-500" />
                User Account Linking
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {linkedUser ? (
                <div className="flex items-center justify-between p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                  <div className="flex items-center gap-3">
                    <Link2 className="w-5 h-5 text-emerald-500" />
                    <div>
                      <p className="text-sm font-medium text-white">{linkedUserName}</p>
                      <p className="text-xs text-gray-400">{linkedUser.email}</p>
                      <Badge className="mt-1 bg-emerald-500/20 text-emerald-500 text-xs">
                        {linkedUserRole}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleUnlinkUser}
                    className="border-red-500/30 text-red-500 hover:bg-red-500/10"
                  >
                    <Unlink className="w-4 h-4 mr-2" />
                    Unlink
                  </Button>
                </div>
              ) : (
                <div>
                  {!showUserSearch ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowUserSearch(true)}
                      className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                    >
                      <Link2 className="w-4 h-4 mr-2" />
                      Link User Account
                    </Button>
                  ) : (
                    <div className="space-y-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <Input
                          placeholder="Search users by email or name..."
                          value={userSearchTerm}
                          onChange={(e) => setUserSearchTerm(e.target.value)}
                          className="pl-10 bg-[#151b23] border-[#2d3748] text-white"
                        />
                      </div>
                      <div className="max-h-48 overflow-y-auto space-y-2">
                        {users.slice(0, 10).map(user => (
                          <div
                            key={user.id}
                            onClick={() => handleLinkUser(user)}
                            className="p-3 bg-[#151b23] rounded-lg border border-[#2d3748] hover:border-emerald-500/30 cursor-pointer transition-all"
                          >
                            <p className="text-sm font-medium text-white">{getAuthUserFullName(user)}</p>
                            <p className="text-xs text-gray-400">{user.email}</p>
                            <Badge className="mt-1 text-xs">{getAuthUserRole(user)}</Badge>
                          </div>
                        ))}
                        {users.length === 0 && (
                          <p className="text-sm text-gray-500 text-center py-4">No users found</p>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowUserSearch(false)}
                        className="text-gray-400"
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Basic Information */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-white text-base">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Staff Name *</Label>
                <Input
                  value={formData.staff_name}
                  onChange={(e) => setFormData({ ...formData, staff_name: e.target.value })}
                  required
                  className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-gray-300">Email *</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-gray-300">Phone</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-gray-300">Mobile</Label>
                <Input
                  value={formData.mobile_phone}
                  onChange={(e) => setFormData({ ...formData, mobile_phone: e.target.value })}
                  className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Employment Details */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-white text-base">Employment Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Position</Label>
                <Input
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-gray-300">Employment Type</Label>
                <Select
                  value={formData.emp_basis}
                  onValueChange={(value) => setFormData({ ...formData, emp_basis: value })}
                >
                  <SelectTrigger className="bg-[#151b23] border-[#2d3748] text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                    <SelectItem value="full_time">Full Time</SelectItem>
                    <SelectItem value="part_time">Part Time</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="contractor">Contractor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-gray-300">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger className="bg-[#151b23] border-[#2d3748] text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="on_leave">On Leave</SelectItem>
                    <SelectItem value="terminated">Terminated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input
                  type="checkbox"
                  id="is_inspector"
                  checked={formData.is_inspector}
                  onChange={(e) => setFormData({ ...formData, is_inspector: e.target.checked })}
                  className="w-4 h-4 rounded border-[#2d3748] bg-[#151b23]"
                />
                <Label htmlFor="is_inspector" className="text-gray-300">
                  Inspector Role
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Comments */}
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-white text-base">Comments</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={formData.comments}
                onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                placeholder="Add any notes or comments..."
                className="bg-[#151b23] border-[#2d3748] text-white min-h-24"
              />
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-[#2d3748] text-gray-300"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
