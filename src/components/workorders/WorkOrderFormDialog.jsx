import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import DocumentUploader from '@/components/documents/DocumentUploader';
import NotificationProgressDialog from './NotificationProgressDialog';
import { Paperclip } from 'lucide-react';

const categories = [
  { value: 'plumbing', label: '🔧 Plumbing' },
  { value: 'electrical', label: '⚡ Electrical' },
  { value: 'hvac', label: '❄️ HVAC' },
  { value: 'structural', label: '🏗️ Structural' },
  { value: 'painting', label: '🎨 Painting' },
  { value: 'flooring', label: '🪵 Flooring' },
  { value: 'roofing', label: '🏠 Roofing' },
  { value: 'landscaping', label: '🌳 Landscaping' },
  { value: 'cleaning', label: '🧹 Cleaning' },
  { value: 'appliances', label: '🔌 Appliances' },
  { value: 'security', label: '🔒 Security' },
  { value: 'accessibility', label: '♿ Accessibility' },
  { value: 'general_maintenance', label: '🛠️ General Maintenance' },
  { value: 'emergency', label: '🚨 Emergency' }
];

export default function WorkOrderFormDialog({ isOpen, onClose, properties, contractors, workOrder = null }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    property_id: '',
    category: 'general_maintenance',
    priority: 'medium',
    status: 'draft',
    assigned_contractor_id: '',
    scheduled_date: '',
    estimated_cost: '',
    budget_code: '',
    requires_tenant_notice: false,
    access_instructions: '',
    notes: '',
    document_ids: [],
    is_recurring: false,
    send_to_all_staff_emails: false,
    recurrence_pattern: {
      frequency: 'weekly',
      interval: 1,
      days_of_week: [],
      day_of_month: 1,
      end_date: '',
      occurrences: '',
      weekend_holiday_rule: 'skip'
    }
  });
  const [showDocumentUploader, setShowDocumentUploader] = useState(false);
  const [showNotificationProgress, setShowNotificationProgress] = useState(false);
  const [createdWorkOrderId, setCreatedWorkOrderId] = useState(null);

  useEffect(() => {
    if (workOrder) {
      // Convert scheduled_date to local datetime-local format
      let scheduledDateLocal = '';
      if (workOrder.scheduled_date) {
        try {
          const date = new Date(workOrder.scheduled_date);
          if (!isNaN(date.getTime())) {
            // Get local timezone offset and adjust
            const offsetMs = date.getTimezoneOffset() * 60000;
            const localDate = new Date(date.getTime() - offsetMs);
            scheduledDateLocal = localDate.toISOString().slice(0, 16);
          }
        } catch (e) {
          console.error('Invalid scheduled_date:', workOrder.scheduled_date);
        }
      }

      setFormData({
        title: workOrder.title || '',
        description: workOrder.description || '',
        property_id: workOrder.property_id || '',
        category: workOrder.category || 'general_maintenance',
        priority: workOrder.priority || 'medium',
        status: workOrder.status || 'draft',
        assigned_contractor_id: workOrder.assigned_contractor_id || '',
        scheduled_date: scheduledDateLocal,
        estimated_cost: workOrder.estimated_cost || '',
        budget_code: workOrder.budget_code || '',
        requires_tenant_notice: workOrder.requires_tenant_notice || false,
        send_to_all_staff_emails: workOrder.send_to_all_staff_emails || false,
        access_instructions: workOrder.access_instructions || '',
        notes: workOrder.notes || '',
        document_ids: workOrder.document_ids || [],
        is_recurring: false,
        recurrence_pattern: {
          frequency: 'weekly',
          interval: 1,
          days_of_week: [],
          day_of_month: 1,
          end_date: '',
          occurrences: ''
        }
      });
    } else {
      setFormData({
        title: '',
        description: '',
        property_id: '',
        category: 'general_maintenance',
        priority: 'medium',
        status: 'draft',
        assigned_contractor_id: '',
        scheduled_date: '',
        estimated_cost: '',
        budget_code: '',
        requires_tenant_notice: false,
        send_to_all_staff_emails: false,
        access_instructions: '',
        notes: '',
        document_ids: [],
        is_recurring: false,
        recurrence_pattern: {
          frequency: 'weekly',
          interval: 1,
          days_of_week: [],
          day_of_month: 1,
          end_date: '',
          occurrences: ''
        }
      });
    }
  }, [workOrder, isOpen]);

  const generateWorkOrderNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `WO-${year}-${random}`;
  };

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      // Convert scheduled_date from local datetime-local to ISO string
      let scheduledDateISO = null;
      if (data.scheduled_date) {
        try {
          const localDate = new Date(data.scheduled_date);
          if (!isNaN(localDate.getTime())) {
            scheduledDateISO = localDate.toISOString();
          }
        } catch (e) {
          console.error('Invalid scheduled_date:', data.scheduled_date);
        }
      }

      // Clean up payload
      const payload = {
        ...data,
        scheduled_date: scheduledDateISO || null,
        estimated_cost: data.estimated_cost ? parseFloat(data.estimated_cost) : null
      };

      // Only include recurrence_pattern if is_recurring is true
      if (!data.is_recurring) {
        delete payload.recurrence_pattern;
      } else if (data.recurrence_pattern) {
        // Clean up recurrence pattern fields
        payload.recurrence_pattern = {
          ...data.recurrence_pattern,
          interval: parseInt(data.recurrence_pattern.interval) || 1,
          day_of_month: data.recurrence_pattern.frequency === 'monthly' 
            ? parseInt(data.recurrence_pattern.day_of_month) || 1 
            : null,
          days_of_week: data.recurrence_pattern.frequency === 'weekly' 
            ? data.recurrence_pattern.days_of_week 
            : null,
          occurrences: data.recurrence_pattern.occurrences && data.recurrence_pattern.occurrences !== '' 
            ? parseInt(data.recurrence_pattern.occurrences) 
            : null,
          end_date: data.recurrence_pattern.end_date || null
        };
      }
      
      let result;
      if (workOrder) {
        result = await dataClient.entities.WorkOrder.update(workOrder.id, payload);
      } else if (data.is_recurring && data.scheduled_date) {
        // Handle recurring work orders
        const recurrenceData = {
          ...data.recurrence_pattern,
          occurrences: data.recurrence_pattern.occurrences ? parseInt(data.recurrence_pattern.occurrences) : null
        };
        
        const response = await dataClient.functions.invoke('createRecurringWorkOrders', {
          work_order_data: payload,
          recurrence_pattern: recurrenceData
        });
        
        result = { id: 'recurring', created_count: response.data.created_count };
      } else {
        result = await dataClient.entities.WorkOrder.create({
          ...payload,
          work_order_number: generateWorkOrderNumber()
        });
        
        // Send in-app notification if contractor assigned
        if (data.assigned_contractor_id) {
          try {
            const contractor = contractors.find(c => c.id === data.assigned_contractor_id);
            if (contractor?.user_id) {
              await dataClient.functions.invoke('createNotification', {
                user_id: contractor.user_id,
                type: 'work_order_assigned',
                title: 'New Work Order Assigned',
                message: `You have been assigned a ${data.priority} priority work order: ${data.title}`,
                related_entity_type: 'WorkOrder',
                related_entity_id: result.id,
                metadata: { category: data.category, priority: data.priority }
              });
            }
          } catch (error) {
            console.error('Failed to send notification:', error);
          }
        }
        
        // Store work order ID and show notification progress
        setCreatedWorkOrderId(result.id);
        setShowNotificationProgress(true);
        
        // Don't send notifications here - let the dialog handle it
        // This allows for real-time visual feedback

        // Auto-request quotes if status is pending_quotes
        if (data.status === 'pending_quotes') {
          try {
            await dataClient.functions.invoke('sendAutomatedQuoteRequests', {
              work_order_id: result.id,
              deadline_days: 7
            });
          } catch (error) {
            console.error('Failed to send quote requests:', error);
          }
        }

        // Generate AI summary asynchronously
        try {
          dataClient.functions.invoke('generateWorkOrderSummary', {
            work_order_id: result.id
          }).catch(err => console.error('AI summary generation failed:', err));
        } catch (error) {
          console.error('Failed to initiate summary generation:', error);
        }
      }
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['workOrders'] });
      if (result?.created_count) {
        toast.success(`${result.created_count} recurring work orders created`);
        onClose();
      } else if (workOrder) {
        toast.success('Work order updated');
        onClose();
      }
      // For new work orders, don't close yet - wait for notification progress
    },
    onError: (error) => {
      toast.error('Failed to save: ' + error.message);
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.title.trim()) {
      toast.error('Please enter a title');
      return;
    }
    if (!formData.property_id) {
      toast.error('Please select a property');
      return;
    }
    
    try {
      await saveMutation.mutateAsync(formData);
    } catch (error) {
      console.error('Work order creation failed:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {workOrder ? 'Edit Work Order' : 'Create Work Order'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div>
            <Label className="text-gray-300">Title *</Label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Brief description of work needed"
              className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              required
            />
          </div>

          <div>
            <Label className="text-gray-300">Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed description of the work required..."
              className="bg-[#1a2128] border-[#2d3748] text-white mt-1 min-h-24"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-300">Property *</Label>
              <Select
                value={formData.property_id || undefined}
                onValueChange={(value) => setFormData({ ...formData, property_id: value })}
                required
              >
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                  <SelectValue placeholder="Select property" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white max-h-[300px]">
                  {properties.filter(p => p.status === 'active').map((property) => (
                    <SelectItem key={property.id} value={property.id} className="text-white">
                      {property.address || property.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-gray-300">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value} className="text-white">
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="text-gray-300">Assign Contractor</Label>
            <Select
              value={formData.assigned_contractor_id}
              onValueChange={(value) => setFormData({ ...formData, assigned_contractor_id: value === 'none' ? '' : value })}
            >
              <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                <SelectValue placeholder="Select contractor (optional)" />
              </SelectTrigger>
              <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                <SelectItem value="none" className="text-white">None</SelectItem>
                {contractors.filter(c => c.status === 'active').map((contractor) => (
                  <SelectItem key={contractor.id} value={contractor.id} className="text-white">
                    {contractor.staff_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-300">Priority *</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                  <SelectItem value="low" className="text-white">Low</SelectItem>
                  <SelectItem value="medium" className="text-white">Medium</SelectItem>
                  <SelectItem value="high" className="text-white">High</SelectItem>
                  <SelectItem value="critical" className="text-white">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-gray-300">Estimated Cost (AUD)</Label>
              <Input
                type="number"
                value={formData.estimated_cost}
                onChange={(e) => setFormData({ ...formData, estimated_cost: e.target.value })}
                placeholder="0.00"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-gray-300">Scheduled Date & Time</Label>
              <Input
                type="datetime-local"
                value={formData.scheduled_date}
                onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>

            <div>
              <Label className="text-gray-300">Budget Code</Label>
              <Input
                value={formData.budget_code}
                onChange={(e) => setFormData({ ...formData, budget_code: e.target.value })}
                placeholder="e.g., MAINT-2024-Q1"
                className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
              />
            </div>
          </div>

          {!workOrder && (
            <div className="flex items-center justify-between p-4 bg-[#1a2128] rounded-lg">
              <div>
                <Label className="text-white">Recurring Schedule</Label>
                <p className="text-sm text-gray-400">Create multiple work orders on a schedule</p>
              </div>
              <Switch
                checked={formData.is_recurring}
                onCheckedChange={(checked) => setFormData({ ...formData, is_recurring: checked })}
              />
            </div>
          )}

          {!workOrder && formData.is_recurring && formData.scheduled_date && (
            <div className="p-4 bg-[#1a2128] rounded-lg space-y-4">
              <h3 className="font-semibold text-white">Recurrence Pattern</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-300">Frequency</Label>
                  <Select
                    value={formData.recurrence_pattern.frequency}
                    onValueChange={(value) => setFormData({
                      ...formData,
                      recurrence_pattern: { ...formData.recurrence_pattern, frequency: value }
                    })}
                  >
                    <SelectTrigger className="bg-[#151b23] border-[#2d3748] text-white mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                      <SelectItem value="daily" className="text-white">Daily</SelectItem>
                      <SelectItem value="weekly" className="text-white">Weekly</SelectItem>
                      <SelectItem value="monthly" className="text-white">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-gray-300">Every</Label>
                  <Input
                    type="number"
                    min="1"
                    value={formData.recurrence_pattern.interval}
                    onChange={(e) => setFormData({
                      ...formData,
                      recurrence_pattern: { ...formData.recurrence_pattern, interval: parseInt(e.target.value) || 1 }
                    })}
                    className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.recurrence_pattern.frequency === 'daily' && 'day(s)'}
                    {formData.recurrence_pattern.frequency === 'weekly' && 'week(s)'}
                    {formData.recurrence_pattern.frequency === 'monthly' && 'month(s)'}
                  </p>
                </div>
              </div>

              {formData.recurrence_pattern.frequency === 'weekly' && (
                <div>
                  <Label className="text-gray-300">Days of Week</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
                      <Button
                        key={index}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const days = formData.recurrence_pattern.days_of_week || [];
                          const newDays = days.includes(index)
                            ? days.filter(d => d !== index)
                            : [...days, index].sort();
                          setFormData({
                            ...formData,
                            recurrence_pattern: { ...formData.recurrence_pattern, days_of_week: newDays }
                          });
                        }}
                        className={`${
                          (formData.recurrence_pattern.days_of_week || []).includes(index)
                            ? 'bg-emerald-500/20 text-emerald-500 border-emerald-500'
                            : 'border-[#2d3748] text-gray-300'
                        }`}
                      >
                        {day}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {formData.recurrence_pattern.frequency === 'monthly' && (
                <div>
                  <Label className="text-gray-300">Day of Month</Label>
                  <Input
                    type="number"
                    min="1"
                    max="31"
                    value={formData.recurrence_pattern.day_of_month}
                    onChange={(e) => setFormData({
                      ...formData,
                      recurrence_pattern: { ...formData.recurrence_pattern, day_of_month: parseInt(e.target.value) || 1 }
                    })}
                    className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-300">End Date</Label>
                  <Input
                    type="date"
                    value={formData.recurrence_pattern.end_date}
                    onChange={(e) => setFormData({
                      ...formData,
                      recurrence_pattern: { ...formData.recurrence_pattern, end_date: e.target.value, occurrences: '' }
                    })}
                    className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                  />
                </div>

                <div>
                  <Label className="text-gray-300">Or # of Occurrences</Label>
                  <Input
                    type="number"
                    min="1"
                    max="52"
                    value={formData.recurrence_pattern.occurrences}
                    onChange={(e) => setFormData({
                      ...formData,
                      recurrence_pattern: { ...formData.recurrence_pattern, occurrences: e.target.value, end_date: '' }
                    })}
                    placeholder="Max 52 occurrences"
                    className="bg-[#151b23] border-[#2d3748] text-white mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Maximum 52 occurrences allowed</p>
                </div>
              </div>

              <div>
                <Label className="text-gray-300">Weekend Handling</Label>
                <Select
                  value={formData.recurrence_pattern.weekend_holiday_rule}
                  onValueChange={(value) => setFormData({
                    ...formData,
                    recurrence_pattern: { ...formData.recurrence_pattern, weekend_holiday_rule: value }
                  })}
                >
                  <SelectTrigger className="bg-[#151b23] border-[#2d3748] text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a2128] border-[#2d3748] text-white">
                    <SelectItem value="skip" className="text-white">Skip weekends</SelectItem>
                    <SelectItem value="next_business_day" className="text-white">Move to next business day</SelectItem>
                    <SelectItem value="previous_business_day" className="text-white">Move to previous business day</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 mt-1">How to handle work orders that fall on weekends</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between p-4 bg-[#1a2128] rounded-lg">
            <div>
              <Label className="text-white">Requires Tenant Notice</Label>
              <p className="text-sm text-gray-400">Notify tenant before work begins</p>
            </div>
            <Switch
              checked={formData.requires_tenant_notice}
              onCheckedChange={(checked) => setFormData({ ...formData, requires_tenant_notice: checked })}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-[#1a2128] rounded-lg">
            <div>
              <Label className="text-white">Send to All Staff Emails</Label>
              <p className="text-sm text-gray-400">Send notifications to all staff with valid emails (skip User account check)</p>
            </div>
            <Switch
              checked={formData.send_to_all_staff_emails}
              onCheckedChange={(checked) => setFormData({ ...formData, send_to_all_staff_emails: checked })}
            />
          </div>

          <div>
            <Label className="text-gray-300">Access Instructions</Label>
            <Textarea
              value={formData.access_instructions}
              onChange={(e) => setFormData({ ...formData, access_instructions: e.target.value })}
              placeholder="Key location, access codes, parking info..."
              className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
            />
          </div>

          <div>
            <Label className="text-gray-300">Notes</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Any additional notes..."
              className="bg-[#1a2128] border-[#2d3748] text-white mt-1"
            />
          </div>

          {/* Document Attachments */}
          <div>
            <Label className="text-gray-300">Attachments</Label>
            <div className="mt-2">
              {formData.document_ids.length > 0 && (
                <div className="mb-3 text-sm text-gray-400">
                  {formData.document_ids.length} document(s) attached
                </div>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowDocumentUploader(true)}
                className="border-[#2d3748] text-gray-300"
              >
                <Paperclip className="w-4 h-4 mr-2" />
                {formData.document_ids.length > 0 ? 'Manage Attachments' : 'Attach Documents'}
              </Button>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="border-[#2d3748] text-gray-300">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              {saveMutation.isPending ? 'Saving...' : workOrder ? 'Update' : 'Create Work Order'}
            </Button>
          </div>
        </form>
      </DialogContent>

      {showDocumentUploader && (
        <Dialog open={showDocumentUploader} onOpenChange={setShowDocumentUploader}>
          <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-2xl">
            <DialogHeader>
              <DialogTitle>Attach Documents</DialogTitle>
            </DialogHeader>
            <DocumentUploader
              relatedEntityType="WorkOrder"
              relatedEntityId={workOrder?.id || 'pending'}
              onUploadComplete={(documentId) => {
                setFormData(prev => ({
                  ...prev,
                  document_ids: [...(prev.document_ids || []), documentId]
                }));
                toast.success('Document attached');
              }}
            />
          </DialogContent>
        </Dialog>
      )}

      <NotificationProgressDialog
        isOpen={showNotificationProgress}
        onClose={() => {
          setShowNotificationProgress(false);
          onClose();
        }}
        workOrderId={createdWorkOrderId}
        onComplete={(notificationStatus) => {
          queryClient.invalidateQueries({ queryKey: ['workOrders'] });
          if (notificationStatus.all_sent) {
            toast.success('Work order created and all notifications sent');
          } else {
            toast.warning('Work order created with partial notifications');
          }
        }}
      />
    </Dialog>
  );
}