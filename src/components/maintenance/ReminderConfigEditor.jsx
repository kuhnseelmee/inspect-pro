import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Bell, Plus, X, Save, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ReminderConfigEditor({ user }) {
  const queryClient = useQueryClient();
  const [newInterval, setNewInterval] = useState('');
  const [editingConfig, setEditingConfig] = useState({
    work_orders: null,
    inspections: null
  });

  // Fetch existing configurations
  const { data: configs = [], isLoading } = useQuery({
    queryKey: ['reminder-configs'],
    queryFn: async () => {
      return await dataClient.entities.MaintenanceReminderConfig.list();
    }
  });

  // Initialize editing state when configs load
  React.useEffect(() => {
    if (configs.length > 0) {
      const woConfig = configs.find(c => c.config_type === 'work_orders');
      const inspConfig = configs.find(c => c.config_type === 'inspections');
      
      setEditingConfig({
        work_orders: woConfig || getDefaultConfig('work_orders'),
        inspections: inspConfig || getDefaultConfig('inspections')
      });
    } else if (!isLoading) {
      // Initialize with defaults if no configs exist
      setEditingConfig({
        work_orders: getDefaultConfig('work_orders'),
        inspections: getDefaultConfig('inspections')
      });
    }
  }, [configs, isLoading]);

  const getDefaultConfig = (type) => ({
    config_type: type,
    reminder_intervals: [7, 3, 1],
    send_overdue_alerts: true,
    notify_property_managers: true,
    notify_assigned_staff: true,
    is_active: true
  });

  const saveMutation = useMutation({
    mutationFn: async (configData) => {
      const existing = configs.find(c => c.config_type === configData.config_type);
      
      if (existing) {
        return await dataClient.entities.MaintenanceReminderConfig.update(existing.id, {
          ...configData,
          updated_by: user?.email
        });
      } else {
        return await dataClient.entities.MaintenanceReminderConfig.create({
          ...configData,
          updated_by: user?.email
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reminder-configs'] });
      toast.success('Configuration saved successfully');
    },
    onError: (error) => {
      toast.error('Failed to save: ' + error.message);
    }
  });

  const addInterval = (configType) => {
    const days = parseInt(newInterval);
    if (!days || days < 1 || days > 90) {
      toast.error('Please enter a valid number between 1 and 90');
      return;
    }

    const config = editingConfig[configType];
    if (config.reminder_intervals.includes(days)) {
      toast.error('This interval already exists');
      return;
    }

    setEditingConfig({
      ...editingConfig,
      [configType]: {
        ...config,
        reminder_intervals: [...config.reminder_intervals, days].sort((a, b) => b - a)
      }
    });
    setNewInterval('');
  };

  const removeInterval = (configType, interval) => {
    const config = editingConfig[configType];
    setEditingConfig({
      ...editingConfig,
      [configType]: {
        ...config,
        reminder_intervals: config.reminder_intervals.filter(i => i !== interval)
      }
    });
  };

  const handleSave = (configType) => {
    const config = editingConfig[configType];
    if (config.reminder_intervals.length === 0) {
      toast.error('At least one reminder interval is required');
      return;
    }
    saveMutation.mutate(config);
  };

  if (isLoading || !editingConfig.work_orders || !editingConfig.inspections) {
    return (
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const renderConfigSection = (configType, title, description) => {
    const config = editingConfig[configType];
    
    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-medium text-white mb-1">{title}</h3>
          <p className="text-sm text-gray-400">{description}</p>
        </div>

        {/* Reminder Intervals */}
        <div>
          <Label className="text-gray-300 mb-2 block">Reminder Intervals (days before due)</Label>
          <div className="flex flex-wrap gap-2 mb-3">
            {config.reminder_intervals.map((interval) => (
              <Badge key={interval} className="bg-emerald-500/20 text-emerald-500 border-emerald-500/30">
                {interval} {interval === 1 ? 'day' : 'days'}
                <X 
                  className="w-3 h-3 ml-2 cursor-pointer hover:text-emerald-300" 
                  onClick={() => removeInterval(configType, interval)} 
                />
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              type="number"
              min="1"
              max="90"
              value={newInterval}
              onChange={(e) => setNewInterval(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addInterval(configType)}
              placeholder="Days (1-90)"
              className="bg-[#1a2128] border-[#2d3748] text-white w-32"
            />
            <Button 
              onClick={() => addInterval(configType)}
              variant="outline"
              size="sm"
              className="border-emerald-500/30 text-emerald-500"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>
        </div>

        {/* Notification Options */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-gray-300">Send overdue alerts</Label>
            <Switch
              checked={config.send_overdue_alerts}
              onCheckedChange={(checked) => setEditingConfig({
                ...editingConfig,
                [configType]: { ...config, send_overdue_alerts: checked }
              })}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-gray-300">Notify property managers (email)</Label>
            <Switch
              checked={config.notify_property_managers}
              onCheckedChange={(checked) => setEditingConfig({
                ...editingConfig,
                [configType]: { ...config, notify_property_managers: checked }
              })}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-gray-300">Notify assigned staff (in-app)</Label>
            <Switch
              checked={config.notify_assigned_staff}
              onCheckedChange={(checked) => setEditingConfig({
                ...editingConfig,
                [configType]: { ...config, notify_assigned_staff: checked }
              })}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-gray-300">Active</Label>
            <Switch
              checked={config.is_active}
              onCheckedChange={(checked) => setEditingConfig({
                ...editingConfig,
                [configType]: { ...config, is_active: checked }
              })}
            />
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4">
          <Button 
            onClick={() => handleSave(configType)}
            disabled={saveMutation.isPending}
            className="bg-emerald-500 hover:bg-emerald-600 w-full"
          >
            {saveMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Configuration
              </>
            )}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <CardTitle className="text-white flex items-center gap-2">
          <Bell className="w-5 h-5 text-emerald-500" />
          Reminder Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <Alert className="bg-blue-500/10 border-blue-500/30">
          <AlertCircle className="w-4 h-4 text-blue-500" />
          <AlertDescription className="text-blue-200 text-sm">
            Configure when reminders are sent before scheduled maintenance. Changes apply to future notifications only.
          </AlertDescription>
        </Alert>

        {/* Work Orders Configuration */}
        <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
          {renderConfigSection(
            'work_orders',
            'Work Order Reminders',
            'Automated reminders for scheduled work orders'
          )}
        </div>

        {/* Inspections Configuration */}
        <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
          {renderConfigSection(
            'inspections',
            'Inspection Reminders',
            'Automated reminders for scheduled inspections'
          )}
        </div>
      </CardContent>
    </Card>
  );
}