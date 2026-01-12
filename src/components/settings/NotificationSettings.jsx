import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, Mail, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function NotificationSettings({ user }) {
  const queryClient = useQueryClient();
  const [preferences, setPreferences] = useState({
    email_enabled: true,
    notification_types: {
      new_provider_log: true,
      new_lessor_log: true,
      lessor_status_change: true,
      maintenance_reminder: true,
      work_order_assigned: true,
      inspection_scheduled: true
    }
  });

  const { data: existingPrefs, isLoading } = useQuery({
    queryKey: ['notification-preferences', user?.id],
    queryFn: async () => {
      const prefs = await dataClient.entities.NotificationPreference.filter({ user_id: user.id });
      return prefs[0];
    },
    enabled: !!user?.id
  });

  useEffect(() => {
    if (existingPrefs) {
      setPreferences(existingPrefs);
    }
  }, [existingPrefs]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (existingPrefs) {
        return await dataClient.entities.NotificationPreference.update(existingPrefs.id, data);
      } else {
        return await dataClient.entities.NotificationPreference.create({
          user_id: user.id,
          ...data
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-preferences'] });
      toast.success('Notification preferences saved');
    },
    onError: (error) => {
      toast.error('Failed to save preferences: ' + error.message);
    }
  });

  const handleToggle = (field, subField = null) => {
    if (subField) {
      setPreferences({
        ...preferences,
        [field]: {
          ...preferences[field],
          [subField]: !preferences[field][subField]
        }
      });
    } else {
      setPreferences({
        ...preferences,
        [field]: !preferences[field]
      });
    }
  };

  const handleSave = () => {
    saveMutation.mutate(preferences);
  };

  if (isLoading) {
    return (
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardContent className="p-6 flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  const notificationLabels = {
    new_provider_log: 'New Provider Maintenance Logs',
    new_lessor_log: 'New Lessor Repair Reports',
    lessor_status_change: 'Repair Status Changes',
    maintenance_reminder: 'Maintenance Reminders',
    work_order_assigned: 'Work Order Assignments',
    inspection_scheduled: 'Inspection Scheduling'
  };

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <CardTitle className="text-xl text-white flex items-center gap-2">
          <Bell className="w-5 h-5 text-emerald-500" />
          Notification Preferences
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Email Toggle */}
        <div className="flex items-center justify-between p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-blue-500" />
            <div>
              <p className="text-white font-medium">Email Notifications</p>
              <p className="text-sm text-gray-400">Receive notifications via email</p>
            </div>
          </div>
          <button
            onClick={() => handleToggle('email_enabled')}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              preferences.email_enabled ? 'bg-emerald-500' : 'bg-gray-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                preferences.email_enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Notification Types */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-300 mb-3">Notification Types</h3>
          {Object.entries(notificationLabels).map(([key, label]) => (
            <div
              key={key}
              className="flex items-center justify-between p-3 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-[#3d4758] transition-colors"
            >
              <span className="text-sm text-gray-300">{label}</span>
              <button
                onClick={() => handleToggle('notification_types', key)}
                disabled={!preferences.email_enabled}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  preferences.notification_types[key] && preferences.email_enabled
                    ? 'bg-emerald-500'
                    : 'bg-gray-600'
                } ${!preferences.email_enabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                    preferences.notification_types[key] ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <Button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}