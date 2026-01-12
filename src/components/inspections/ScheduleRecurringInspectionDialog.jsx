import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Calendar, Repeat } from 'lucide-react';
import { toast } from 'sonner';

export default function ScheduleRecurringInspectionDialog({ isOpen, onClose }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    property_id: '',
    template_id: '',
    inspector_email: '',
    inspection_type: 'routine',
    scheduled_date: '',
    scheduled_time: '09:00',
    estimated_duration_hours: 2,
    frequency: 'monthly',
    interval: 1,
    days_of_week: [],
    day_of_month: 1,
    end_type: 'occurrences',
    end_date: '',
    occurrences: 12,
    weekend_holiday_rule: 'skip'
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const { data: templates = [] } = useQuery({
    queryKey: ['templates'],
    queryFn: () => dataClient.entities.InspectionTemplate.list(),
    initialData: []
  });

  const { data: inspectors = [] } = useQuery({
    queryKey: ['inspectors'],
    queryFn: async () => {
      const staff = await dataClient.entities.Staff.list();
      return staff.filter(s => s.is_inspector && s.status === 'active');
    },
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const scheduledDateTime = new Date(`${data.scheduled_date}T${data.scheduled_time}`);
      
      const recurrence_pattern = {
        frequency: data.frequency,
        interval: data.interval,
        weekend_holiday_rule: data.weekend_holiday_rule
      };

      if (data.frequency === 'weekly') {
        recurrence_pattern.days_of_week = data.days_of_week;
      } else if (data.frequency === 'monthly') {
        recurrence_pattern.day_of_month = data.day_of_month;
      }

      if (data.end_type === 'date') {
        recurrence_pattern.end_date = data.end_date;
      } else {
        recurrence_pattern.occurrences = data.occurrences;
      }

      const inspection_data = {
        property_id: data.property_id,
        template_id: data.template_id,
        inspector_email: data.inspector_email,
        inspection_type: data.inspection_type,
        scheduled_date: scheduledDateTime.toISOString(),
        estimated_duration_hours: data.estimated_duration_hours
      };

      const result = await dataClient.functions.invoke('createRecurringInspections', {
        inspection_data,
        recurrence_pattern
      });

      return result.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['inspections'] });
      toast.success(`Created ${data.created_count} recurring inspections`);
      onClose();
      resetForm();
    },
    onError: (error) => {
      toast.error('Failed to create recurring inspections: ' + error.message);
    }
  });

  const resetForm = () => {
    setFormData({
      property_id: '',
      template_id: '',
      inspector_email: '',
      inspection_type: 'routine',
      scheduled_date: '',
      scheduled_time: '09:00',
      estimated_duration_hours: 2,
      frequency: 'monthly',
      interval: 1,
      days_of_week: [],
      day_of_month: 1,
      end_type: 'occurrences',
      end_date: '',
      occurrences: 12,
      weekend_holiday_rule: 'skip'
    });
  };

  const handleDayToggle = (day) => {
    const days = formData.days_of_week.includes(day)
      ? formData.days_of_week.filter(d => d !== day)
      : [...formData.days_of_week, day];
    setFormData({ ...formData, days_of_week: days });
  };

  const weekDays = [
    { value: 0, label: 'Sun' },
    { value: 1, label: 'Mon' },
    { value: 2, label: 'Tue' },
    { value: 3, label: 'Wed' },
    { value: 4, label: 'Thu' },
    { value: 5, label: 'Fri' },
    { value: 6, label: 'Sat' }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Repeat className="w-5 h-5 text-emerald-500" />
            Schedule Recurring Inspection
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(formData); }} className="space-y-4">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-300">Property</Label>
              <Select value={formData.property_id} onValueChange={(v) => setFormData({ ...formData, property_id: v })}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  {properties.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name || p.address}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-gray-300">Template</Label>
              <Select value={formData.template_id} onValueChange={(v) => setFormData({ ...formData, template_id: v })}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                  <SelectValue placeholder="Select template" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  {templates.map(t => (
                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-300">Type</Label>
              <Select value={formData.inspection_type} onValueChange={(v) => setFormData({ ...formData, inspection_type: v })}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  <SelectItem value="routine">Routine</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="entry">Entry</SelectItem>
                  <SelectItem value="exit">Exit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-gray-300">Inspector</Label>
              <Select value={formData.inspector_email} onValueChange={(v) => setFormData({ ...formData, inspector_email: v })}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                  <SelectValue placeholder="Select inspector" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  {inspectors.map(i => (
                    <SelectItem key={i.id} value={i.email}>{i.staff_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Start Date & Time */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Label className="text-gray-300">Start Date</Label>
              <Input
                type="date"
                value={formData.scheduled_date}
                onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                required
              />
            </div>
            <div>
              <Label className="text-gray-300">Time</Label>
              <Input
                type="time"
                value={formData.scheduled_time}
                onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                required
              />
            </div>
          </div>

          {/* Recurrence Pattern */}
          <div className="border-t border-[#2d3748] pt-4">
            <h3 className="text-white font-medium mb-3 flex items-center gap-2">
              <Repeat className="w-4 h-4 text-emerald-500" />
              Recurrence Pattern
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Frequency</Label>
                <Select value={formData.frequency} onValueChange={(v) => setFormData({ ...formData, frequency: v })}>
                  <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-gray-300">Every</Label>
                <Input
                  type="number"
                  min="1"
                  value={formData.interval}
                  onChange={(e) => setFormData({ ...formData, interval: parseInt(e.target.value) })}
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>
            </div>

            {formData.frequency === 'weekly' && (
              <div className="mt-3">
                <Label className="text-gray-300 block mb-2">Days of Week</Label>
                <div className="flex gap-2">
                  {weekDays.map(day => (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => handleDayToggle(day.value)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        formData.days_of_week.includes(day.value)
                          ? 'bg-emerald-500 text-white'
                          : 'bg-[#1a2128] text-gray-400 hover:bg-[#2d3748]'
                      }`}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {formData.frequency === 'monthly' && (
              <div className="mt-3">
                <Label className="text-gray-300">Day of Month</Label>
                <Input
                  type="number"
                  min="1"
                  max="31"
                  value={formData.day_of_month}
                  onChange={(e) => setFormData({ ...formData, day_of_month: parseInt(e.target.value) })}
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mt-3">
              <div>
                <Label className="text-gray-300">End</Label>
                <Select value={formData.end_type} onValueChange={(v) => setFormData({ ...formData, end_type: v })}>
                  <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                    <SelectItem value="occurrences">After # of times</SelectItem>
                    <SelectItem value="date">On date</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.end_type === 'occurrences' ? (
                <div>
                  <Label className="text-gray-300">Occurrences</Label>
                  <Input
                    type="number"
                    min="1"
                    value={formData.occurrences}
                    onChange={(e) => setFormData({ ...formData, occurrences: parseInt(e.target.value) })}
                    className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                  />
                </div>
              ) : (
                <div>
                  <Label className="text-gray-300">End Date</Label>
                  <Input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
                  />
                </div>
              )}
            </div>

            <div className="mt-3">
              <Label className="text-gray-300">Weekend Rule</Label>
              <Select value={formData.weekend_holiday_rule} onValueChange={(v) => setFormData({ ...formData, weekend_holiday_rule: v })}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  <SelectItem value="skip">Skip weekends</SelectItem>
                  <SelectItem value="next_business_day">Move to next business day</SelectItem>
                  <SelectItem value="previous_business_day">Move to previous business day</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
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
              disabled={createMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Create Recurring Inspections
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}