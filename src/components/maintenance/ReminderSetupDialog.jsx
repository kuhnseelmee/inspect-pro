import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import MobileDialog from '@/components/mobile/MobileDialog';
import MobileSelect from '@/components/mobile/MobileSelect';
import { Bell, Check } from 'lucide-react';
import { data as dataClient } from '@/api/dataClient';

export default function ReminderSetupDialog({ isOpen, onClose, event }) {
  const queryClient = useQueryClient();
  const [selectedIntervals, setSelectedIntervals] = useState([]);
  const { user } = useAuth();

  const reminderOptions = [
    { value: '1', label: '1 day before', hours: 24 },
    { value: '3', label: '3 days before', hours: 72 },
    { value: '7', label: '7 days before', hours: 168 },
    { value: '14', label: '14 days before', hours: 336 },
  ];

  const createReminderMutation = useMutation({
    mutationFn: async (reminderData) => {
      if (!user) {
        throw new Error('User not available');
      }
      const notifications = [];
      
      for (const interval of selectedIntervals) {
        const option = reminderOptions.find(o => o.value === interval);
        const reminderDate = new Date(eventDate.getTime() - option.hours * 60 * 60 * 1000);
        
        // Only create reminders for future dates
        if (reminderDate > new Date()) {
          const notification = await dataClient.entities.Notification.create({
            user_id: user.id,
            type: event.type === 'inspection' ? 'inspection_scheduled' : 'work_order_assigned',
            title: `Reminder: ${event.type === 'inspection' ? 'Inspection' : 'Work Order'} in ${option.label.split(' ')[0]} day(s)`,
            message: `${event.title} is scheduled for ${eventDate.toLocaleDateString()}. Make sure you're prepared!`,
            related_entity_type: event.type === 'inspection' ? 'Inspection' : 'WorkOrder',
            related_entity_id: event.data.id,
            metadata: {
              reminder_interval: option.value,
              scheduled_date: eventDate.toISOString(),
              property_address: event.property?.address || event.property?.name
            }
          });
          
          notifications.push(notification);
        }
      }
      
      return notifications;
    },
    onSuccess: (notifications) => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success(`${notifications.length} reminder(s) set successfully`);
      onClose();
      setSelectedIntervals([]);
    },
    onError: (error) => {
      toast.error('Failed to set reminders: ' + error.message);
    }
  });

  const handleSubmit = () => {
    if (selectedIntervals.length === 0) {
      toast.error('Please select at least one reminder interval');
      return;
    }
    createReminderMutation.mutate();
  };

  const toggleInterval = (value) => {
    setSelectedIntervals(prev => 
      prev.includes(value) 
        ? prev.filter(v => v !== value)
        : [...prev, value]
    );
  };

  if (!event || !user) return null;

  // Get event date safely
  const eventDate = (() => {
    try {
      if (event.date) return new Date(event.date);
      if (event.start) return new Date(event.start);
      return null;
    } catch (e) {
      return null;
    }
  })();

  if (!eventDate || isNaN(eventDate.getTime())) {
    return null;
  }

  return (
    <MobileDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Set Reminders"
    >
      <div className="space-y-6">
        {/* Event Info */}
        <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
          <h4 className="font-semibold text-white mb-2">{event.title}</h4>
          <p className="text-sm text-gray-400">
            Scheduled: {eventDate.toLocaleDateString()} at {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
          {event.property && (
            <p className="text-xs text-gray-500 mt-1">{event.property.address || event.property.name}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <p className="text-sm text-gray-300 mb-4">
            Select when you'd like to be reminded about this event. You can choose multiple reminder times.
          </p>
        </div>

        {/* Reminder Options */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-300 mb-2">
            Reminder Intervals
          </p>
          <div className="grid grid-cols-2 gap-2">
            {reminderOptions.map((option) => {
              const isSelected = selectedIntervals.includes(option.value);
              const reminderDate = new Date(eventDate.getTime() - option.hours * 60 * 60 * 1000);
              const isPast = reminderDate <= new Date();

              return (
                <button
                  key={option.value}
                  onClick={() => !isPast && toggleInterval(option.value)}
                  disabled={isPast}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500'
                      : isPast
                      ? 'bg-[#1a2128] border-[#2d3748] text-gray-600 cursor-not-allowed'
                      : 'bg-[#1a2128] border-[#2d3748] text-gray-300 hover:border-emerald-500/30'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">{option.label}</span>
                    {isSelected && <Check className="w-4 h-4" />}
                  </div>
                  <p className="text-xs opacity-70">
                    {isPast ? 'Too late for this reminder' : reminderDate.toLocaleDateString()}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Count */}
        {selectedIntervals.length > 0 && (
          <div className="p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
            <p className="text-sm text-emerald-500">
              <Bell className="w-4 h-4 inline mr-1" />
              {selectedIntervals.length} reminder{selectedIntervals.length > 1 ? 's' : ''} selected
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-4">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 border-[#2d3748] text-gray-300"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createReminderMutation.isPending || selectedIntervals.length === 0}
            className="flex-1 bg-emerald-500 hover:bg-emerald-600"
          >
            {createReminderMutation.isPending ? 'Setting...' : 'Set Reminders'}
          </Button>
        </div>
      </div>
    </MobileDialog>
  );
}
