import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  ArrowLeft,
  Wrench,
  MapPin,
  Calendar,
  DollarSign,
  FileText,
  Camera,
  CheckCircle2,
  Upload,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useMobileDetect } from '@/components/mobile/useMobileDetect';
import { MobileInput, MobileTextarea } from '@/components/mobile/MobileInput';

export default function ContractorWorkOrder() {
  const urlParams = new URLSearchParams(window.location.search);
  const workOrderId = urlParams.get('id');
  const queryClient = useQueryClient();

  const { user } = useAuth();
  const [contractorProfile, setContractorProfile] = useState(null);
  const { isMobile } = useMobileDetect();
  const [completionNotes, setCompletionNotes] = useState('');
  const [actualCost, setActualCost] = useState('');
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  const loadContractorProfile = useCallback(async () => {
    if (!user) return;
    try {
      const staffList = await dataClient.entities.Staff.filter({ 
        user_id: user.id,
        emp_basis: 'contractor'
      });
      if (staffList.length > 0) {
        setContractorProfile(staffList[0]);
      }
    } catch (error) {
      console.error('Failed to load contractor profile:', error);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadContractorProfile();
    }
  }, [user, loadContractorProfile]);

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
      }
      return dataClient.entities.WorkOrder.update(workOrderId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workOrder', workOrderId] });
      toast.success('Status updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update: ' + error.message);
    }
  });

  const handlePhotoUpload = async (e, type) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadingPhotos(true);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const { file_url } = await dataClient.integrations.Core.UploadFile({ file });
        uploadedUrls.push(file_url);
      }

      const currentPhotos = type === 'before' 
        ? (workOrder.photos_before || [])
        : (workOrder.photos_after || []);

      await updateStatusMutation.mutateAsync({
        [type === 'before' ? 'photos_before' : 'photos_after']: [...currentPhotos, ...uploadedUrls]
      });

      toast.success(`${type === 'before' ? 'Before' : 'After'} photos uploaded`);
    } catch (error) {
      toast.error('Failed to upload photos: ' + error.message);
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleComplete = async () => {
    if (!actualCost || parseFloat(actualCost) <= 0) {
      toast.error('Please enter actual cost');
      return;
    }

    try {
      await updateStatusMutation.mutateAsync({
        status: 'completed',
        actual_completion: new Date().toISOString(),
        completion_notes: completionNotes,
        actual_cost: parseFloat(actualCost)
      });
      
      // Send notification to property manager/admins
      try {
        // Get all admin users
        const users = await dataClient.entities.User.list();
        const admins = users.filter(u => u.role === 'admin');
        
        for (const admin of admins) {
          await dataClient.functions.invoke('createNotification', {
            user_id: admin.id,
            type: 'work_completed',
            title: 'Work Order Completed',
            message: `${contractorProfile.staff_name} has completed work order: ${workOrder.title}`,
            related_entity_type: 'WorkOrder',
            related_entity_id: workOrderId,
            metadata: { 
              contractor: contractorProfile.staff_name,
              actual_cost: parseFloat(actualCost)
            }
          });
        }
      } catch (error) {
        console.error('Failed to send completion notifications:', error);
      }
      
      toast.success('Work order marked as complete');
    } catch (error) {
      toast.error('Failed to complete work order: ' + error.message);
    }
  };

  // Security check: ensure contractor is assigned to this work order
  if (workOrder && contractorProfile && workOrder.assigned_contractor_id !== contractorProfile.id) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-5xl mx-auto text-center py-12">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl text-white mb-2">Access Denied</h2>
          <p className="text-gray-400 mb-6">You are not assigned to this work order.</p>
          <Link to={createPageUrl('ContractorPortal')}>
            <Button variant="outline" className="border-[#2d3748] text-gray-300">
              Back to Portal
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!workOrder) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-5xl mx-auto text-center py-12">
          <Wrench className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl text-white mb-2">Work Order Not Found</h2>
          <Link to={createPageUrl('ContractorPortal')}>
            <Button variant="outline" className="border-[#2d3748] text-gray-300">
              Back to Portal
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const statusConfig = {
    approved: { color: 'bg-emerald-500/20 text-emerald-400', label: 'Approved - Ready to Start' },
    scheduled: { color: 'bg-cyan-500/20 text-cyan-400', label: 'Scheduled' },
    in_progress: { color: 'bg-amber-500/20 text-amber-400', label: 'In Progress' },
    completed: { color: 'bg-green-500/20 text-green-400', label: 'Completed' }
  };

  const status = statusConfig[workOrder.status] || { color: 'bg-gray-500/20 text-gray-400', label: workOrder.status };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link to={createPageUrl('ContractorPortal')}>
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm text-gray-500 font-mono">{workOrder.work_order_number}</span>
              <Badge className={status.color}>{status.label}</Badge>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">{workOrder.title}</h1>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Description */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-500" />
                  Work Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300">{workOrder.description || 'No description provided.'}</p>
              </CardContent>
            </Card>

            {/* Status Updates */}
            {workOrder.status !== 'completed' && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader>
                  <CardTitle className="text-white">Update Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {workOrder.status === 'approved' && (
                      <Button
                        onClick={() => updateStatusMutation.mutate({ 
                          status: 'in_progress',
                          statusNote: 'Work started by contractor'
                        })}
                        disabled={updateStatusMutation.isPending}
                        className="bg-amber-500 hover:bg-amber-600"
                      >
                        <Wrench className="w-4 h-4 mr-2" />
                        Start Work
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Photo Upload */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Camera className="w-5 h-5 text-emerald-500" />
                  Work Photos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Before Photos */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-white">Before Photos</h4>
                    {workOrder.status !== 'completed' && (
                      <label>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => handlePhotoUpload(e, 'before')}
                          className="hidden"
                          disabled={uploadingPhotos}
                        />
                        <Button size="sm" disabled={uploadingPhotos} className="bg-blue-500 hover:bg-blue-600">
                          <Upload className="w-3 h-3 mr-1" />
                          Upload
                        </Button>
                      </label>
                    )}
                  </div>
                  {workOrder.photos_before?.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {workOrder.photos_before.map((photo, idx) => (
                        <img
                          key={idx}
                          src={photo}
                          alt={`Before ${idx + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-[#2d3748]"
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No before photos uploaded</p>
                  )}
                </div>

                {/* After Photos */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-white">After Photos</h4>
                    {workOrder.status !== 'completed' && (
                      <label>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => handlePhotoUpload(e, 'after')}
                          className="hidden"
                          disabled={uploadingPhotos}
                        />
                        <Button size="sm" disabled={uploadingPhotos} className="bg-emerald-500 hover:bg-emerald-600">
                          <Upload className="w-3 h-3 mr-1" />
                          Upload
                        </Button>
                      </label>
                    )}
                  </div>
                  {workOrder.photos_after?.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {workOrder.photos_after.map((photo, idx) => (
                        <img
                          key={idx}
                          src={photo}
                          alt={`After ${idx + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-[#2d3748]"
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No after photos uploaded</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Completion Form */}
            {workOrder.status === 'in_progress' && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    Complete Work Order
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Completion Notes</label>
                    <Textarea
                      value={completionNotes}
                      onChange={(e) => setCompletionNotes(e.target.value)}
                      placeholder="Describe the work completed, any issues encountered, recommendations..."
                      className="bg-[#1a2128] border-[#2d3748] text-white min-h-32"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Actual Cost ($)</label>
                    <Input
                      type="number"
                      value={actualCost}
                      onChange={(e) => setActualCost(e.target.value)}
                      placeholder="0.00"
                      className="bg-[#1a2128] border-[#2d3748] text-white"
                    />
                  </div>
                  <Button
                    onClick={handleComplete}
                    disabled={updateStatusMutation.isPending}
                    className="w-full bg-green-500 hover:bg-green-600"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Mark as Complete
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Completion Summary (if completed) */}
            {workOrder.status === 'completed' && (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardHeader>
                  <CardTitle className="text-white">Completion Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {workOrder.completion_notes && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Notes</p>
                      <p className="text-sm text-gray-300">{workOrder.completion_notes}</p>
                    </div>
                  )}
                  {workOrder.actual_cost && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Final Cost</p>
                      <p className="text-lg font-bold text-emerald-500">${workOrder.actual_cost.toLocaleString()}</p>
                    </div>
                  )}
                  {workOrder.actual_completion && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Completed On</p>
                      <p className="text-sm text-gray-300">{format(new Date(workOrder.actual_completion), 'MMMM d, yyyy • h:mm a')}</p>
                    </div>
                  )}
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
                    <MapPin className="w-4 h-4 text-emerald-500" />
                    Property
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-300 text-sm mb-2">{property.address}</p>
                  {workOrder.access_instructions && (
                    <div className="mt-3 pt-3 border-t border-[#2d3748]">
                      <p className="text-xs text-gray-500 mb-1">Access Instructions</p>
                      <p className="text-sm text-gray-400">{workOrder.access_instructions}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Timeline */}
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="pb-2">
                <CardTitle className="text-white text-sm">Timeline</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {workOrder.scheduled_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Scheduled</span>
                    <span className="text-gray-300">{format(new Date(workOrder.scheduled_date), 'MMM d')}</span>
                  </div>
                )}
                {workOrder.estimated_completion && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Due Date</span>
                    <span className="text-gray-300">{format(new Date(workOrder.estimated_completion), 'MMM d')}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Cost */}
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
                  <div className="flex justify-between pt-3 border-t border-[#2d3748]">
                    <span className="text-gray-400">Actual</span>
                    <span className="text-emerald-400 font-bold">${workOrder.actual_cost.toLocaleString()}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
