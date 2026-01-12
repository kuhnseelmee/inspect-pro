import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { isContractor, isAdmin } from '../components/utils/permissions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  ArrowLeft,
  Wrench,
  MapPin,
  Calendar,
  User,
  DollarSign,
  Clock,
  FileText,
  Camera,
  CheckCircle2,
  XCircle,
  Send,
  Plus,
  AlertTriangle,
  Building2,
  Phone,
  Mail,
  Star,
  Edit,
  MailCheck,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import RequestQuotesDialog from '../components/workorders/RequestQuotesDialog';
import QuoteCard from '../components/workorders/QuoteCard';
import WorkOrderFormDialog from '../components/workorders/WorkOrderFormDialog';
import WorkOrderNotes from '../components/workorders/WorkOrderNotes';
import WorkOrderTimeline from '../components/workorders/WorkOrderTimeline';
import DocumentList from '../components/documents/DocumentList';
import WorkOrderReviewDialog from '../components/workorders/WorkOrderReviewDialog';

export default function WorkOrderDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const workOrderId = urlParams.get('id');
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [showQuoteDialog, setShowQuoteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const navigate = useNavigate();

  const { data: workOrder, isLoading } = useQuery({
    queryKey: ['workOrder', workOrderId],
    queryFn: async () => {
      const orders = await dataClient.entities.WorkOrder.filter({ id: workOrderId });
      return orders[0];
    },
    enabled: !!workOrderId,
  });

  const { data: property } = useQuery({
    queryKey: ['property', workOrder?.property_id],
    queryFn: async () => {
      const props = await dataClient.entities.Property.filter({ id: workOrder.property_id });
      return props[0];
    },
    enabled: !!workOrder?.property_id,
  });

  const { data: quotes = [] } = useQuery({
    queryKey: ['quotes', workOrderId],
    queryFn: () => dataClient.entities.Quote.filter({ work_order_id: workOrderId }),
    enabled: !!workOrderId,
    initialData: [],
  });

  const { data: contractors = [] } = useQuery({
    queryKey: ['contractors'],
    queryFn: () => dataClient.entities.Staff.filter({ emp_basis: 'contractor' }),
    initialData: [],
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: [],
  });

  const assignedContractor = contractors.find(c => c.id === workOrder?.assigned_contractor_id);

  const updateStatusMutation = useMutation({
    mutationFn: async (data) => {
      const statusHistory = workOrder.status_history || [];
      if (data.status) {
        statusHistory.push({
          status: data.status,
          changed_by: user?.email,
          changed_at: new Date().toISOString(),
          note: data.statusNote || ''
        });
        data.status_history = statusHistory;
        
        // Send notification to contractor about status change
        if (workOrder.assigned_contractor_id) {
          try {
            const contractor = contractors.find(c => c.id === workOrder.assigned_contractor_id);
            if (contractor?.user_id) {
              await dataClient.functions.invoke('createNotification', {
                user_id: contractor.user_id,
                type: 'work_order_status_updated',
                title: 'Work Order Status Updated',
                message: `Work order "${workOrder.title}" status changed to: ${data.status.replace('_', ' ')}`,
                related_entity_type: 'WorkOrder',
                related_entity_id: workOrderId,
                metadata: { old_status: workOrder.status, new_status: data.status }
              });
            }
          } catch (error) {
            console.error('Failed to send notification:', error);
          }
        }

        // Auto-request quotes if status changed to pending_quotes
        if (data.status === 'pending_quotes' && workOrder.status !== 'pending_quotes') {
          try {
            await dataClient.functions.invoke('sendAutomatedQuoteRequests', {
              work_order_id: workOrderId,
              deadline_days: 7
            });
          } catch (error) {
            console.error('Failed to send quote requests:', error);
          }
        }
      }
      return dataClient.entities.WorkOrder.update(workOrderId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workOrder', workOrderId] });
      queryClient.invalidateQueries({ queryKey: ['workOrders'] });
      toast.success('Work order updated');
    },
    onError: (error) => {
      toast.error('Failed to update: ' + error.message);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await dataClient.entities.WorkOrder.delete(workOrderId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workOrders'] });
      toast.success('Work order deleted');
      navigate(createPageUrl('WorkOrders'));
    },
    onError: (error) => {
      toast.error('Failed to delete: ' + error.message);
    }
  });

  const acceptQuoteMutation = useMutation({
    mutationFn: async (quoteId) => {
      const quote = quotes.find(q => q.id === quoteId);
      // Update the quote status
      await dataClient.entities.Quote.update(quoteId, {
        status: 'accepted',
        reviewed_by: user?.email,
        reviewed_date: new Date().toISOString()
      });
      // Reject other quotes
      for (const q of quotes.filter(q => q.id !== quoteId)) {
        await dataClient.entities.Quote.update(q.id, {
          status: 'rejected',
          rejection_reason: 'Another quote was accepted'
        });
      }
      // Update work order
      await dataClient.entities.WorkOrder.update(workOrderId, {
        status: 'approved',
        assigned_contractor_id: quote.contractor_id,
        estimated_cost: quote.amount,
        approved_by: user?.email,
        approved_date: new Date().toISOString()
      });
      
      // Send notification to contractor
      try {
        const contractor = contractors.find(c => c.id === quote.contractor_id);
        if (contractor?.user_id) {
          await dataClient.functions.invoke('createNotification', {
            user_id: contractor.user_id,
            type: 'quote_accepted',
            title: 'Your Quote Was Accepted!',
            message: `Your quote of $${quote.amount.toLocaleString()} for "${workOrder.title}" has been accepted. The work is now approved.`,
            related_entity_type: 'WorkOrder',
            related_entity_id: workOrderId,
            metadata: { quote_amount: quote.amount }
          });
        }
      } catch (error) {
        console.error('Failed to send notification:', error);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workOrder', workOrderId] });
      queryClient.invalidateQueries({ queryKey: ['quotes', workOrderId] });
      queryClient.invalidateQueries({ queryKey: ['workOrders'] });
      toast.success('Quote accepted and contractor assigned');
    },
    onError: (error) => {
      toast.error('Failed to accept quote: ' + error.message);
    }
  });

  const statusConfig = {
    draft: { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', label: 'Draft' },
    pending_quotes: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', label: 'Pending Quotes' },
    quotes_received: { color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', label: 'Quotes Received' },
    approved: { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', label: 'Approved' },
    scheduled: { color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30', label: 'Scheduled' },
    in_progress: { color: 'bg-amber-500/20 text-amber-400 border-amber-500/30', label: 'In Progress' },
    completed: { color: 'bg-green-500/20 text-green-400 border-green-500/30', label: 'Completed' },
    cancelled: { color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'Cancelled' },
    on_hold: { color: 'bg-orange-500/20 text-orange-400 border-orange-500/30', label: 'On Hold' }
  };

  const priorityConfig = {
    low: { color: 'bg-blue-500/20 text-blue-400', label: 'Low Priority' },
    medium: { color: 'bg-amber-500/20 text-amber-400', label: 'Medium Priority' },
    high: { color: 'bg-orange-500/20 text-orange-400', label: 'High Priority' },
    critical: { color: 'bg-red-500/20 text-red-400', label: 'Critical' }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-[#151b23] rounded w-1/4" />
            <div className="h-48 bg-[#151b23] rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!workOrder) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-5xl mx-auto text-center py-12">
          <Wrench className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl text-white mb-2">Work Order Not Found</h2>
          <Link to={createPageUrl(isContractor(user) ? 'ContractorPortal' : 'WorkOrders')}>
            <Button variant="outline" className="border-[#2d3748] text-gray-300">
              Back to {isContractor(user) ? 'My Jobs' : 'Work Orders'}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Access control for contractors - can only view their assigned work orders
  if (isContractor(user) && workOrder.assigned_contractor_id !== assignedContractor?.id) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-5xl mx-auto text-center py-12">
          <Wrench className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl text-white mb-2">Access Denied</h2>
          <p className="text-gray-400 mb-4">You can only view work orders assigned to you.</p>
          <Link to={createPageUrl('ContractorPortal')}>
            <Button variant="outline" className="border-[#2d3748] text-gray-300">
              Back to My Jobs
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const status = statusConfig[workOrder.status] || statusConfig.draft;
  const priority = priorityConfig[workOrder.priority] || priorityConfig.medium;

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link to={createPageUrl(isContractor(user) ? 'ContractorPortal' : 'WorkOrders')}>
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm text-gray-500 font-mono">{workOrder.work_order_number}</span>
              <Badge className={status.color}>{status.label}</Badge>
              <Badge className={priority.color}>
                {workOrder.priority === 'critical' && <AlertTriangle className="w-3 h-3 mr-1" />}
                {priority.label}
              </Badge>
              {workOrder.contractor_acceptance_status && workOrder.contractor_acceptance_status !== 'pending' && (
                <Badge className={
                  workOrder.contractor_acceptance_status === 'accepted' 
                    ? 'bg-green-500/20 text-green-500 border-green-500/30' 
                    : 'bg-red-500/20 text-red-500 border-red-500/30'
                }>
                  {workOrder.contractor_acceptance_status === 'accepted' ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Contractor Accepted
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3 h-3 mr-1" />
                      Contractor Declined
                    </>
                  )}
                </Badge>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">{workOrder.title}</h1>
          </div>
          {isAdmin(user) && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowEditDialog(true)}
                className="border-[#2d3748] text-gray-300"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(true)}
                className="border-red-500/30 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Description */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-500" />
                  Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300">
                  {workOrder.description || 'No description provided.'}
                </p>
              </CardContent>
            </Card>

            {/* Quotes Section */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-emerald-500" />
                    Quotes ({quotes.length})
                  </CardTitle>
                  {isAdmin(user) && ['draft', 'pending_quotes', 'quotes_received'].includes(workOrder.status) && (
                    <Button
                      onClick={() => setShowQuoteDialog(true)}
                      size="sm"
                      className="bg-emerald-500 hover:bg-emerald-600"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Request Quotes
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {quotes.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <DollarSign className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No quotes received yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {quotes.map((quote) => (
                      <QuoteCard
                        key={quote.id}
                        quote={quote}
                        contractor={contractors.find(c => c.id === quote.contractor_id)}
                        onAccept={() => acceptQuoteMutation.mutate(quote.id)}
                        canAccept={user?.role === 'admin' && ['pending_quotes', 'quotes_received'].includes(workOrder.status)}
                        isAccepting={acceptQuoteMutation.isPending}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Status Actions */}
            {isAdmin(user) && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader>
                  <CardTitle className="text-white">Update Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {workOrder.status === 'approved' && (
                      <Button
                        onClick={() => updateStatusMutation.mutate({ status: 'scheduled' })}
                        className="bg-cyan-500 hover:bg-cyan-600"
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        Mark as Scheduled
                      </Button>
                    )}
                    {workOrder.status === 'scheduled' && (
                      <Button
                        onClick={() => updateStatusMutation.mutate({ status: 'in_progress' })}
                        className="bg-amber-500 hover:bg-amber-600"
                      >
                        <Wrench className="w-4 h-4 mr-2" />
                        Start Work
                      </Button>
                    )}
                    {workOrder.status === 'in_progress' && (
                      <Button
                        onClick={() => updateStatusMutation.mutate({
                          status: 'completed',
                          actual_completion: new Date().toISOString()
                        })}
                        className="bg-green-500 hover:bg-green-600"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Mark Complete
                        </Button>
                        )}
                        {workOrder.status === 'completed' && !workOrder.review_status && (
                        <Button
                        onClick={() => setShowReviewDialog(true)}
                        className="bg-emerald-500 hover:bg-emerald-600"
                        >
                        <Star className="w-4 h-4 mr-2" />
                        Review & Rate Work
                        </Button>
                        )}
                        {!['completed', 'cancelled'].includes(workOrder.status) && (
                        <Button
                        variant="outline"
                        onClick={() => updateStatusMutation.mutate({ status: 'on_hold' })}
                        className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10"
                        >
                        Put On Hold
                        </Button>
                        )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Property Info */}
            {property && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-sm flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-emerald-500" />
                    Property
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-300 text-sm">{property.address}</p>
                  {property.contact_phone && (
                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-400">
                      <Phone className="w-4 h-4" />
                      {property.contact_phone}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Assigned Contractor */}
            {assignedContractor && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-sm flex items-center gap-2">
                    <User className="w-4 h-4 text-emerald-500" />
                    Assigned Contractor
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-gray-300 font-medium">{assignedContractor.staff_name}</p>
                  {assignedContractor.email && (
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Mail className="w-4 h-4" />
                      {assignedContractor.email}
                    </div>
                  )}
                  {assignedContractor.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Phone className="w-4 h-4" />
                      {assignedContractor.phone}
                    </div>
                  )}
                  {assignedContractor.contractor_rating?.overall_rating && (
                    <div className="flex items-center gap-1 text-sm text-amber-400">
                      <Star className="w-4 h-4 fill-current" />
                      {assignedContractor.contractor_rating.overall_rating.toFixed(1)}
                    </div>
                  )}
                  {workOrder.contractor_acceptance_status === 'accepted' && workOrder.contractor_response_date && (
                    <div className="mt-2 pt-2 border-t border-[#2d3748]">
                      <p className="text-xs text-green-500">
                        ✓ Accepted on {format(new Date(workOrder.contractor_response_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                  )}
                  {workOrder.contractor_acceptance_status === 'declined' && (
                    <div className="mt-2 pt-2 border-t border-[#2d3748]">
                      <p className="text-xs text-red-500 mb-1">✗ Declined</p>
                      {workOrder.declined_reason && (
                        <p className="text-xs text-gray-400">{workOrder.declined_reason}</p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Notification Status */}
            {workOrder.notification_status?.timestamp && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-sm flex items-center gap-2">
                    <MailCheck className="w-4 h-4 text-emerald-500" />
                    Notifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Contractor</span>
                    {workOrder.notification_status.contractor_notified ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Property Manager</span>
                    {workOrder.notification_status.property_manager_notified ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Case Managers</span>
                    {workOrder.notification_status.case_managers_notified ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Operations Manager</span>
                    {workOrder.notification_status.operations_manager_notified ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  {workOrder.notification_status.all_sent && (
                    <div className="pt-2 border-t border-[#2d3748]">
                      <span className="text-green-500 text-xs flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        All notifications sent successfully
                      </span>
                    </div>
                  )}
                  {workOrder.notification_status.errors?.length > 0 && (
                    <div className="pt-2 border-t border-[#2d3748]">
                      <p className="text-xs text-red-500 mb-1">Errors:</p>
                      {workOrder.notification_status.errors.map((err, idx) => (
                        <p key={idx} className="text-xs text-gray-400">• {err}</p>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Timeline */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="pb-2">
                <CardTitle className="text-white text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-500" />
                  Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Created</span>
                  <span className="text-gray-300">
                    {format(new Date(workOrder.created_date), 'MMM d, yyyy')}
                  </span>
                </div>
                {workOrder.approved_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Approved</span>
                    <span className="text-gray-300">
                      {format(new Date(workOrder.approved_date), 'MMM d, yyyy')}
                    </span>
                  </div>
                )}
                {workOrder.scheduled_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Scheduled</span>
                    <span className="text-gray-300">
                      {format(new Date(workOrder.scheduled_date), 'MMM d, yyyy')}
                    </span>
                  </div>
                )}
                {workOrder.actual_completion && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Completed</span>
                    <span className="text-green-400">
                      {format(new Date(workOrder.actual_completion), 'MMM d, yyyy')}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Cost Summary */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="pb-2">
                <CardTitle className="text-white text-sm flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-500" />
                  Cost
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {workOrder.estimated_cost && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Estimated</span>
                    <span className="text-gray-300">${workOrder.estimated_cost.toLocaleString()}</span>
                  </div>
                )}
                {workOrder.actual_cost && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Actual</span>
                    <span className="text-emerald-400">${workOrder.actual_cost.toLocaleString()}</span>
                  </div>
                )}
                {workOrder.budget_code && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Budget Code</span>
                    <span className="text-gray-300 font-mono text-xs">{workOrder.budget_code}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Status Timeline */}
            <WorkOrderTimeline workOrder={workOrder} />

            {/* Documents */}
            <DocumentList
              relatedEntityType="WorkOrder"
              relatedEntityId={workOrderId}
              user={user}
              title="Work Order Documents"
            />

            {/* Notes & Comments */}
            <WorkOrderNotes workOrder={workOrder} />
          </div>
        </div>
      </div>

      <RequestQuotesDialog
        isOpen={showQuoteDialog}
        onClose={() => setShowQuoteDialog(false)}
        workOrder={workOrder}
        contractors={contractors}
      />

      <WorkOrderFormDialog
        isOpen={showEditDialog}
        onClose={() => setShowEditDialog(false)}
        workOrder={workOrder}
        properties={properties}
        contractors={contractors}
      />

      <WorkOrderReviewDialog
        isOpen={showReviewDialog}
        onClose={() => setShowReviewDialog(false)}
        workOrder={workOrder}
        contractor={assignedContractor}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="bg-[#151b23] border-[#2d3748] text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-400">
              <AlertTriangle className="w-5 h-5" />
              Delete Work Order
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-300">
              Are you sure you want to delete this work order? This action cannot be undone.
            </p>
            <div className="bg-[#1a2128] p-4 rounded-lg border border-[#2d3748]">
              <p className="text-sm text-gray-400 mb-1">Work Order #{workOrder?.work_order_number}</p>
              <p className="text-white font-medium">{workOrder?.title}</p>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleteMutation.isPending}
                className="border-[#2d3748] text-gray-300"
              >
                Cancel
              </Button>
              <Button
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                className="bg-red-500 hover:bg-red-600 text-white"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}