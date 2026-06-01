import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { format } from 'date-fns';
import MobileDialog from '@/components/mobile/MobileDialog';
import TemplateAISuggestion from './TemplateAISuggestion';
import MobileSelect from '@/components/mobile/MobileSelect';
import { MobileDateTimePicker } from '@/components/mobile/MobileDateTimePicker';

export default function ScheduleInspectionDialog({ isOpen, onClose, inspection = null }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    property_id: '',
    template_id: '',
    scheduled_date: '',
    inspector_email: '',
    inspection_type: 'routine',
    status: 'scheduled'
  });

  useEffect(() => {
    if (inspection && isOpen) {
      setFormData({
        property_id: inspection.property_id || '',
        template_id: inspection.template_id || '',
        scheduled_date: inspection.scheduled_date ? new Date(inspection.scheduled_date).toISOString().slice(0, 16) : '',
        inspector_email: inspection.inspector_email || '',
        inspection_type: inspection.inspection_type || 'routine',
        status: inspection.status || 'scheduled'
      });
    } else if (!isOpen) {
      setFormData({
        property_id: '',
        template_id: '',
        scheduled_date: '',
        inspector_email: '',
        inspection_type: 'routine',
        status: 'scheduled'
      });
    }
  }, [inspection, isOpen]);

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    enabled: isOpen,
    initialData: [],
  });

  const { data: templates = [] } = useQuery({
    queryKey: ['templates'],
    queryFn: () => dataClient.entities.InspectionTemplate.filter({ is_active: true }),
    enabled: isOpen,
    initialData: [],
  });

  const { data: staff = [] } = useQuery({
    queryKey: ['staff-inspectors'],
    queryFn: () => dataClient.entities.Staff.filter({ is_inspector: true }),
    enabled: isOpen,
    initialData: [],
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      let result;
      if (inspection) {
        result = await dataClient.entities.Inspection.update(inspection.id, data);
      } else {
        result = await dataClient.entities.Inspection.create(data);
      }
      
      // Send notification to inspector (only on create or if inspector changed)
      if (data.inspector_email && (!inspection || inspection.inspector_email !== data.inspector_email)) {
        try {
          const users = await dataClient.entities.User.list();
          const inspector = users.find(u => u.email === data.inspector_email);
          
          if (inspector) {
            const property = properties.find(p => p.id === data.property_id);
            await dataClient.functions.invoke('createNotification', {
              user_id: inspector.id,
              type: 'inspection_scheduled',
              title: 'New Inspection Scheduled',
              message: `You have been assigned to conduct a ${data.inspection_type} inspection at ${property?.address || 'a property'} on ${format(new Date(data.scheduled_date), 'MMM d, yyyy • h:mm a')}`,
              related_entity_type: 'Inspection',
              related_entity_id: result.id,
              metadata: { 
                property_address: property?.address,
                inspection_type: data.inspection_type 
              }
            });
          }
        } catch (error) {
          console.error('Failed to send inspection notification:', error);
        }
      }
      
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspections'] });
      toast.success(inspection ? 'Inspection updated successfully' : 'Inspection scheduled successfully');
      onClose();
    },
    onError: (error) => {
      toast.error(`Failed to ${inspection ? 'update' : 'schedule'} inspection: ` + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.property_id) {
      toast.error('Please select a property');
      return;
    }
    if (!formData.template_id) {
      toast.error('Please select a template');
      return;
    }
    if (!formData.scheduled_date) {
      toast.error('Please select a date and time');
      return;
    }
    
    saveMutation.mutate(formData);
  };

  const filteredTemplates = formData.inspection_type
    ? templates.filter(t => t.inspection_type === formData.inspection_type)
    : templates;

  return (
    <MobileDialog 
      isOpen={isOpen} 
      onClose={onClose}
      title={inspection ? 'Edit Inspection' : 'Schedule Inspection'}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <MobileSelect
              label="Property"
              value={formData.property_id}
              onChange={(value) => setFormData({ ...formData, property_id: value })}
              options={properties.filter(p => p.status === 'active').map(p => ({
                value: p.id,
                label: p.address
              }))}
              placeholder="Select property"
              required
            />

            <MobileSelect
              label="Inspection Type"
              value={formData.inspection_type}
              onChange={(value) => setFormData({ ...formData, inspection_type: value, template_id: '' })}
              options={[
                { value: 'entry', label: 'Entry Inspection' },
                { value: 'exit', label: 'Exit Inspection' },
                { value: 'routine', label: 'Routine Inspection' },
                { value: 'incident', label: 'Incident Report' },
                { value: 'compliance', label: 'Compliance Check' }
              ]}
              required
            />
          </div>

          <MobileSelect
            label="Template"
            value={formData.template_id}
            onChange={(value) => setFormData({ ...formData, template_id: value })}
            options={filteredTemplates.map(t => ({
              value: t.id,
              label: t.name
            }))}
            placeholder="Select template"
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <MobileDateTimePicker
              label="Date & Time"
              value={formData.scheduled_date}
              onChange={(value) => setFormData({ ...formData, scheduled_date: value })}
              required
            />

            <MobileSelect
              label="Assign Inspector"
              value={formData.inspector_email}
              onChange={(value) => setFormData({ ...formData, inspector_email: value })}
              options={staff.map(s => ({
                value: s.email,
                label: `${s.staff_name} (${s.email})`
              }))}
              placeholder="Select inspector"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="border-[#2d3748] text-gray-300 h-12">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={saveMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600 text-white h-12"
            >
              {saveMutation.isPending 
                ? (inspection ? 'Updating...' : 'Scheduling...') 
                : (inspection ? 'Update Inspection' : 'Schedule Inspection')}
            </Button>
          </div>
        </form>
    </MobileDialog>
  );
}