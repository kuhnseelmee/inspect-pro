import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function AdminRoleUpdater() {
  const [updating, setUpdating] = useState(false);
  const { user, updateProfile } = useAuth();

  const updateToAdmin = async () => {
    if (!user) {
      toast.error('No user logged in');
      return;
    }

    setUpdating(true);
    try {
      console.log('Current user:', user);

      // Update user metadata in auth
      await updateProfile({
        role: 'admin',
        permissions_role: 'super_admin',
        full_name: user.user_metadata?.full_name || 'Ray (Admin)'
      });

      // Update profile table
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .update({
          role: 'admin',
          permissions_role: 'super_admin'
        })
        .eq('id', user.id)
        .select()
        .single();

      if (profileError) {
        console.error('Profile update error:', profileError);
        toast.error('Failed to update profile: ' + profileError.message);
      } else {
        console.log('✅ Profile updated:', profileData);
        toast.success('Successfully updated to admin! Please refresh the page.');
      }

    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update user: ' + error.message);
    } finally {
      setUpdating(false);
    }
  };

  if (!user) {
    return (
      <Card className="max-w-md mx-auto mt-8">
        <CardHeader>
          <CardTitle>Admin Role Updater</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Please log in first</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md mx-auto mt-8">
      <CardHeader>
        <CardTitle>Admin Role Updater</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-gray-600 mb-2">Current User:</p>
          <p className="font-medium">{user.email}</p>
          <p className="text-sm text-gray-500">
            Role: {user.user_metadata?.role || 'none'}
          </p>
          <p className="text-sm text-gray-500">
            Permissions: {user.user_metadata?.permissions_role || 'none'}
          </p>
        </div>

        <Button 
          onClick={updateToAdmin} 
          disabled={updating}
          className="w-full"
        >
          {updating ? 'Updating...' : 'Update to Admin with Full Privileges'}
        </Button>

        <p className="text-xs text-gray-500">
          This will set role=admin and permissions_role=super_admin
        </p>
      </CardContent>
    </Card>
  );
}