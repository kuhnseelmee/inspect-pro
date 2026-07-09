import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSignalLedger } from '@/contexts/SignalLedgerContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Building2, Shield, Link2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { getAuthAccountType, getAuthUserRole } from '@/utils/authUser';
import CacheManager from '@/components/offline/CacheManager';
import NotificationSettings from '@/components/settings/NotificationSettings';
import { createPageUrl } from '@/utils';

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const { isConnected, roleLabel, accessLevel } = useSignalLedger();
  const userRole = getAuthUserRole(user);
  const accountType = getAuthAccountType(user);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    organization: ''
  });

  useEffect(() => {
    if (user) {
      const metadata = user.user_metadata || {};
      setFormData({
        full_name: metadata.full_name || '',
        email: user.email || '',
        phone: metadata.phone || '',
        organization: metadata.organization || ''
      });
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      await updateProfile(data);
    },
    onSuccess: () => {
      toast.success('Profile updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update profile: ' + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate({
      phone: formData.phone,
      organization: formData.organization
    });
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Settings</h1>
          <p className="text-gray-400">Manage your account and preferences</p>
        </div>

        {/* Profile Settings */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-xl text-white flex items-center gap-2">
              <User className="w-5 h-5 text-emerald-500" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="full_name" className="text-gray-300">Full Name</Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    disabled
                    className="bg-[#1a2128] border-[#2d3748] text-gray-500 mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Contact admin to change your name</p>
                </div>

                <div>
                  <Label htmlFor="email" className="text-gray-300">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    disabled
                    className="bg-[#1a2128] border-[#2d3748] text-gray-500 mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Contact admin to change your email</p>
                </div>

                <div>
                  <Label htmlFor="phone" className="text-gray-300">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div>
                  <Label htmlFor="organization" className="text-gray-300">Organization</Label>
                  <Input
                    id="organization"
                    value={formData.organization}
                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                    placeholder="Your company name"
                  />
                </div>
              </div>

              {user && (
                <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-medium text-gray-300">Account Role</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      userRole === 'admin' 
                        ? 'bg-purple-500/20 text-purple-500' 
                        : 'bg-blue-500/20 text-blue-500'
                    }`}>
                      {userRole === 'admin' ? 'Administrator' : 'User'}
                    </span>
                    {accountType && accountType !== 'standard' && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-500">
                        {accountType === 'inspector' ? 'Inspector' : accountType === 'contractor' ? 'Contractor' : accountType}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <Button 
                  type="submit" 
                  disabled={updateMutation.isPending}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white"
                >
                  {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Notification Settings - Admin Only */}
        {userRole === 'admin' && <NotificationSettings user={user} />}

        {/* SignalLedger Integration */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-xl text-white flex items-center gap-2">
              <Link2 className="w-5 h-5 text-emerald-500" />
              SignalLedger Integration
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              {isConnected ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-medium text-amber-400">
                  <AlertTriangle className="w-4 h-4" />
                  Not connected
                </span>
              )}
              <span className="inline-flex rounded-full bg-blue-500/20 px-3 py-1 text-xs font-medium text-blue-400">
                {roleLabel || 'No SignalLedger role'}
              </span>
              <span className="inline-flex rounded-full bg-violet-500/20 px-3 py-1 text-xs font-medium text-violet-400">
                Access: {accessLevel}
              </span>
            </div>
            <p className="max-w-3xl text-sm text-gray-400">
              SignalLedger powers connected timeline, evidence, audit, status, and task views. Local Supabase login still controls inspect-pro access.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild className="bg-emerald-500 hover:bg-emerald-600 text-white">
                <Link to={createPageUrl('Integrations')}>
                  Manage integration
                </Link>
              </Button>
              <Button asChild variant="outline" className="border-[#2d3748] text-gray-300 hover:bg-[#1a2128] hover:text-white">
                <Link to={createPageUrl('Integrations')}>
                  Open SignalLedger views
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Cache Manager */}
        <CacheManager />

        {/* App Info */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-xl text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-500" />
              Application Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-[#2d3748]">
              <span className="text-gray-400">App Version</span>
              <span className="text-white font-medium">3.0.0</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-[#2d3748]">
              <span className="text-gray-400">Platform</span>
              <span className="text-white font-medium">Inspect Pro PWA</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-[#2d3748]">
              <span className="text-gray-400">Offline Capable</span>
              <span className="text-white font-medium">Yes ✓</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-400">Status</span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-500">
                Active
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
