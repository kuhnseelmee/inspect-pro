import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Wrench,
  Search,
  Clock,
  CheckCircle2,
  DollarSign,
  AlertCircle,
  MapPin,
  Calendar,
  TrendingUp,
  Eye,
  Package,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  RefreshCw,
  Camera,
  Send,
  X,
  Image as ImageIcon
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useMobileDetect } from '@/components/mobile/useMobileDetect';

export default function ContractorPortal() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [contractorProfile, setContractorProfile] = useState(null);
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState(null);
  const [declinedReason, setDeclinedReason] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showQuoteDialog, setShowQuoteDialog] = useState(null);
  const [quoteAmount, setQuoteAmount] = useState('');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [showCompleteDialog, setShowCompleteDialog] = useState(null);
  const [completionNotes, setCompletionNotes] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const { isMobile } = useMobileDetect();

  const loadContractorProfile = useCallback(async () => {
    if (!user) return;
    
    try {
      // Try to find contractor by user_id first
      let staffList = await dataClient.entities.Staff.filter({ 
        user_id: user.id,
        emp_basis: 'contractor'
      });
      
      // Fallback: find by email if user_id doesn't match
      if (staffList.length === 0) {
        staffList = await dataClient.entities.Staff.filter({ 
          email: user.email,
          emp_basis: 'contractor'
        });
      }
      
      // Final fallback: set a default empty contractor profile to prevent infinite loading
      if (staffList.length === 0) {
        setContractorProfile({ staff_name: user.user_metadata?.full_name || 'Contractor' });
        toast.info('No contractor profile found. Please contact admin.');
        return;
      }
      
      setContractorProfile(staffList[0]);
    } catch (error) {
      console.error('Failed to load contractor profile:', error);
      // Set a fallback profile to prevent infinite spinner
      setContractorProfile({ staff_name: user?.user_metadata?.full_name || 'Contractor' });
      toast.error('Failed to load profile');
    }
  }, [user]);

  useEffect(() => {
    loadContractorProfile();
  }, [loadContractorProfile]);

  const { data: assignedWorkOrders = [], isLoading } = useQuery({
    queryKey: ['contractor-workorders', contractorProfile?.id],
    queryFn: async () => {
      const allWorkOrders = await dataClient.entities.WorkOrder.list('-created_date');
      return allWorkOrders.filter(w => w.assigned_contractor_id === contractorProfile?.id);
    },
    enabled: !!contractorProfile?.id,
    refetchInterval: autoRefresh ? 30000 : false,
    refetchOnWindowFocus: true,
    initialData: [],
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: [],
  });

  const { data: myQuotes = [] } = useQuery({
    queryKey: ['contractor-quotes', contractorProfile?.id],
    queryFn: async () => {
      const allQuotes = await dataClient.entities.Quote.list('-submitted_date');
      return allQuotes.filter(q => q.contractor_id === contractorProfile?.id);
    },
    enabled: !!contractorProfile?.id,
    initialData: [],
  });

  const respondMutation = useMutation({
    mutationFn: async ({ workOrderId, response, reason }) => {
      const result = await dataClient.functions.invoke('handleContractorResponse', {
        work_order_id: workOrderId,
        response,
        declined_reason: reason
      });
      return result.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['contractor-workorders'] });
      toast.success(data.message);
      setShowDeclineDialog(false);
      setSelectedWorkOrder(null);
      setDeclinedReason('');
    },
    onError: (error) => {
      toast.error('Failed: ' + error.message);
    }
  });

  const statusUpdateMutation = useMutation({
    mutationFn: async ({ workOrderId, newStatus }) => {
      await dataClient.entities.WorkOrder.update(workOrderId, { status: newStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-workorders'] });
      toast.success('Status updated');
    },
    onError: (error) => {
      toast.error('Failed: ' + error.message);
    }
  });

  const quoteSubmitMutation = useMutation({
    mutationFn: async ({ workOrderId, amount, notes }) => {
      await dataClient.entities.Quote.create({
        work_order_id: workOrderId,
        contractor_id: contractorProfile.id,
        amount: parseFloat(amount),
        notes,
        status: 'submitted',
        submitted_date: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-workorders'] });
      queryClient.invalidateQueries({ queryKey: ['contractor-quotes'] });
      toast.success('Quote submitted');
      setShowQuoteDialog(null);
      setQuoteAmount('');
      setQuoteNotes('');
    },
    onError: (error) => {
      toast.error('Failed to submit quote: ' + error.message);
    }
  });

  const completionMutation = useMutation({
    mutationFn: async ({ workOrderId, notes, photos }) => {
      await dataClient.entities.WorkOrder.update(workOrderId, {
        status: 'completed',
        completion_notes: notes,
        photos_after: photos,
        actual_completion: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-workorders'] });
      toast.success('Job marked as completed');
      setShowCompleteDialog(null);
      setCompletionNotes('');
      setUploadedPhotos([]);
    },
    onError: (error) => {
      toast.error('Failed: ' + error.message);
    }
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    try {
      const { file_url } = await dataClient.integrations.Core.UploadFile({ file });
      setUploadedPhotos([...uploadedPhotos, file_url]);
      toast.success('Photo uploaded');
    } catch (error) {
      toast.error('Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  if (!user || !contractorProfile) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-emerald-500 mx-auto mb-4 animate-spin" />
          <p className="text-gray-400">Loading contractor profile...</p>
        </div>
      </div>
    );
  }

  const pendingAcceptance = assignedWorkOrders.filter(wo => 
    wo.contractor_acceptance_status === 'pending' && wo.status === 'scheduled'
  );

  const filteredWorkOrders = assignedWorkOrders.filter(wo => {
    const property = properties.find(p => p.id === wo.property_id);
    const matchesSearch = property?.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wo.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wo.work_order_number?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'active') {
      return matchesSearch && !['completed', 'cancelled'].includes(wo.status);
    } else if (statusFilter === 'completed') {
      return matchesSearch && wo.status === 'completed';
    }
    return matchesSearch;
  });

  const stats = {
    active: assignedWorkOrders.filter(w => !['completed', 'cancelled'].includes(w.status)).length,
    completed: assignedWorkOrders.filter(w => w.status === 'completed').length,
    pending: pendingAcceptance.length,
    needsQuote: assignedWorkOrders.filter(wo => wo.status === 'pending_quotes').length,
    totalEarnings: assignedWorkOrders
      .filter(w => w.status === 'completed' && w.actual_cost)
      .reduce((sum, w) => sum + (w.actual_cost || 0), 0)
  };

  const priorityConfig = {
    low: { color: 'bg-blue-500/20 text-blue-400', label: 'Low' },
    medium: { color: 'bg-amber-500/20 text-amber-400', label: 'Medium' },
    high: { color: 'bg-orange-500/20 text-orange-400', label: 'High' },
    critical: { color: 'bg-red-500/20 text-red-400', label: 'Critical' }
  };

  const statusConfig = {
    draft: { color: 'bg-gray-500/20 text-gray-400', label: 'Draft' },
    pending_quotes: { color: 'bg-purple-500/20 text-purple-400', label: 'Quote Requested' },
    quotes_received: { color: 'bg-purple-500/20 text-purple-400', label: 'Quote Submitted' },
    approved: { color: 'bg-emerald-500/20 text-emerald-400', label: 'Approved' },
    scheduled: { color: 'bg-cyan-500/20 text-cyan-400', label: 'Scheduled' },
    in_progress: { color: 'bg-amber-500/20 text-amber-400', label: 'In Progress' },
    completed: { color: 'bg-green-500/20 text-green-400', label: 'Completed' }
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8 pb-24">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
              Welcome, {contractorProfile.staff_name}
            </h1>
            <p className="text-gray-400 text-sm md:text-base">Contractor Portal</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                queryClient.invalidateQueries({ queryKey: ['contractor-workorders'] });
                toast.success('Refreshed');
              }}
              className="border-[#2d3748] text-gray-300"
            >
              <RefreshCw className="w-4 h-4 md:mr-2" />
              <span className="hidden md:inline">Refresh</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={autoRefresh ? 'border-emerald-500/30 text-emerald-400' : 'border-[#2d3748] text-gray-400'}
            >
              {autoRefresh ? '🔄 Auto ON' : 'Auto OFF'}
            </Button>
            {contractorProfile.contractor_rating?.overall_rating && (
              <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-[#151b23] border border-[#2d3748] rounded-lg">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                <div>
                  <p className="text-xs text-gray-500">Rating</p>
                  <p className="text-sm font-bold text-amber-500">
                    ⭐ {contractorProfile.contractor_rating.overall_rating.toFixed(1)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
          <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">Pending</p>
                  <p className="text-2xl md:text-3xl font-bold text-amber-400">{stats.pending}</p>
                </div>
                <Clock className="w-6 md:w-8 h-6 md:h-8 text-amber-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">Quotes</p>
                  <p className="text-2xl md:text-3xl font-bold text-purple-400">{stats.needsQuote}</p>
                </div>
                <DollarSign className="w-6 md:w-8 h-6 md:h-8 text-purple-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">Active</p>
                  <p className="text-2xl md:text-3xl font-bold text-blue-400">{stats.active}</p>
                </div>
                <Wrench className="w-6 md:w-8 h-6 md:h-8 text-blue-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">Done</p>
                  <p className="text-2xl md:text-3xl font-bold text-green-400">{stats.completed}</p>
                </div>
                <CheckCircle2 className="w-6 md:w-8 h-6 md:h-8 text-green-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">Earned</p>
                  <p className="text-xl md:text-2xl font-bold text-emerald-400">${stats.totalEarnings.toLocaleString()}</p>
                </div>
                <TrendingUp className="w-6 md:w-8 h-6 md:h-8 text-emerald-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
            <Input
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[#151b23] border-[#2d3748] text-white"
            />
          </div>
          <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full md:w-auto">
            <TabsList className="bg-[#151b23] border border-[#2d3748] w-full grid grid-cols-2">
              <TabsTrigger value="active" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-500">
                Active
              </TabsTrigger>
              <TabsTrigger value="completed" className="data-[state=active]:bg-green-500/20 data-[state=active]:text-green-500">
                Completed
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Pending Acceptance - Priority Section */}
        {pendingAcceptance.length > 0 && (
          <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/5 border-orange-500/30">
            <CardHeader className="border-b border-orange-500/20">
              <CardTitle className="text-white flex items-center gap-2 text-lg">
                <AlertCircle className="w-5 h-5 text-orange-500 animate-pulse" />
                Needs Your Response ({pendingAcceptance.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 md:p-6 space-y-3">
              {pendingAcceptance.map(wo => {
                const property = properties.find(p => p.id === wo.property_id);
                return (
                  <div key={wo.id} className="p-4 bg-[#1a2128] rounded-lg border border-orange-500/40">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-white text-lg mb-1">{wo.title}</h3>
                        <p className="text-sm text-gray-400">{wo.work_order_number}</p>
                      </div>
                      <Badge className="bg-orange-500/20 text-orange-400 self-start">Action Required</Badge>
                    </div>
                    
                    <div className="flex flex-wrap gap-3 text-sm text-gray-400 mb-4">
                      {property && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          <span className="text-xs md:text-sm">{property.address || property.name}</span>
                        </div>
                      )}
                      {wo.scheduled_date && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span className="text-xs md:text-sm">{format(new Date(wo.scheduled_date), 'MMM d, h:mm a')}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        onClick={() => respondMutation.mutate({ 
                          workOrderId: wo.id, 
                          response: 'accepted' 
                        })}
                        disabled={respondMutation.isPending}
                        className="bg-green-500 hover:bg-green-600 h-12"
                      >
                        {respondMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <ThumbsUp className="w-4 h-4 mr-2" />
                            Accept Job
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={() => {
                          setSelectedWorkOrder(wo);
                          setShowDeclineDialog(true);
                        }}
                        disabled={respondMutation.isPending}
                        variant="outline"
                        className="border-red-500/40 text-red-400 hover:bg-red-500/10 h-12"
                      >
                        <ThumbsDown className="w-4 h-4 mr-2" />
                        Decline
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Work Orders List */}
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="bg-[#151b23] border-[#2d3748] animate-pulse">
                <CardContent className="p-6 space-y-3">
                  <div className="h-4 bg-[#1a2128] rounded w-3/4" />
                  <div className="h-3 bg-[#1a2128] rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredWorkOrders.length === 0 ? (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <Wrench className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Work Orders</h3>
              <p className="text-gray-400">
                {searchTerm ? 'No matching work orders found' : 'You have no assigned work orders'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredWorkOrders.map((wo) => {
              const property = properties.find(p => p.id === wo.property_id);
              const priority = priorityConfig[wo.priority] || priorityConfig.medium;
              const status = statusConfig[wo.status] || statusConfig.draft;
              const needsQuote = wo.status === 'pending_quotes';
              const canStart = wo.status === 'scheduled' || wo.status === 'approved';
              const inProgress = wo.status === 'in_progress';

              return (
                <Card 
                  key={wo.id} 
                  className={`border transition-all ${
                    needsQuote
                      ? 'bg-purple-500/5 border-purple-500/30'
                      : 'bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30'
                  }`}
                >
                  <CardContent className="p-4 md:p-6">
                    <div className="space-y-3">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex flex-wrap gap-2 mb-2">
                            <Badge className={`${priority.color} text-xs`}>
                              {priority.label}
                            </Badge>
                            <Badge className={`${status.color} text-xs`}>
                              {status.label}
                            </Badge>
                            <Badge className="bg-gray-500/20 text-gray-400 text-xs">
                              {wo.category}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-white text-base md:text-lg mb-1">{wo.title}</h3>
                          <p className="text-xs text-gray-500">{wo.work_order_number}</p>
                        </div>
                      </div>

                      {/* Details */}
                      {wo.description && (
                        <p className="text-sm text-gray-400 line-clamp-2">{wo.description}</p>
                      )}

                      <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                        {property && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span className="text-xs md:text-sm">{property.address || property.name}</span>
                          </div>
                        )}
                        {wo.scheduled_date && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span className="text-xs md:text-sm">{format(new Date(wo.scheduled_date), 'MMM d, h:mm a')}</span>
                          </div>
                        )}
                        {wo.estimated_cost && (
                          <div className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            <span className="text-xs md:text-sm">${wo.estimated_cost.toLocaleString()}</span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        {needsQuote ? (
                          <>
                            <Button
                              size="sm"
                              onClick={() => {
                                setShowQuoteDialog(wo);
                                setQuoteAmount('');
                                setQuoteNotes('');
                              }}
                              className="flex-1 md:flex-none bg-purple-500 hover:bg-purple-600 h-10 md:h-9"
                            >
                              <DollarSign className="w-4 h-4 mr-2" />
                              Submit Quote
                            </Button>
                            <Link to={createPageUrl(`ContractorWorkOrder?id=${wo.id}`)} className="flex-1 md:flex-none">
                              <Button variant="outline" size="sm" className="w-full border-[#2d3748] text-gray-300 h-10 md:h-9">
                                <Eye className="w-4 h-4 mr-2" />
                                Details
                              </Button>
                            </Link>
                          </>
                        ) : canStart ? (
                          <>
                            <Button
                              size="sm"
                              onClick={() => statusUpdateMutation.mutate({ 
                                workOrderId: wo.id, 
                                newStatus: 'in_progress' 
                              })}
                              disabled={statusUpdateMutation.isPending}
                              className="flex-1 md:flex-none bg-blue-500 hover:bg-blue-600 h-10 md:h-9"
                            >
                              <Wrench className="w-4 h-4 mr-2" />
                              Start Job
                            </Button>
                            <Link to={createPageUrl(`ContractorWorkOrder?id=${wo.id}`)} className="flex-1 md:flex-none">
                              <Button variant="outline" size="sm" className="w-full border-[#2d3748] text-gray-300 h-10 md:h-9">
                                <Eye className="w-4 h-4 mr-2" />
                                Details
                              </Button>
                            </Link>
                          </>
                        ) : inProgress ? (
                          <>
                            <Button
                              size="sm"
                              onClick={() => {
                                setShowCompleteDialog(wo);
                                setCompletionNotes('');
                                setUploadedPhotos([]);
                              }}
                              className="flex-1 md:flex-none bg-emerald-500 hover:bg-emerald-600 h-10 md:h-9"
                            >
                              <Camera className="w-4 h-4 mr-2" />
                              Complete Job
                            </Button>
                            <Link to={createPageUrl(`ContractorWorkOrder?id=${wo.id}`)} className="flex-1 md:flex-none">
                              <Button variant="outline" size="sm" className="w-full border-[#2d3748] text-gray-300 h-10 md:h-9">
                                <Eye className="w-4 h-4 mr-2" />
                                Details
                              </Button>
                            </Link>
                          </>
                        ) : (
                          <Link to={createPageUrl(`ContractorWorkOrder?id=${wo.id}`)} className="w-full">
                            <Button variant="outline" size="sm" className="w-full border-emerald-500/30 text-emerald-400 h-10 md:h-9">
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Decline Dialog */}
      {showDeclineDialog && selectedWorkOrder && (
        <div className="fixed inset-0 bg-black/80 flex items-end md:items-center justify-center p-0 md:p-4 z-50">
          <Card className="bg-[#151b23] border-[#2d3748] w-full md:max-w-md md:rounded-lg rounded-t-2xl">
            <CardHeader className="border-b border-[#2d3748]">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Decline Job</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowDeclineDialog(false);
                    setDeclinedReason('');
                  }}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-sm text-gray-400">
                Please provide a reason for declining this job:
              </p>
              <Textarea
                value={declinedReason}
                onChange={(e) => setDeclinedReason(e.target.value)}
                placeholder="e.g., Schedule conflict, outside specialization..."
                className="bg-[#1a2128] border-[#2d3748] text-white min-h-32"
                autoFocus
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowDeclineDialog(false);
                    setDeclinedReason('');
                  }}
                  className="flex-1 border-[#2d3748] text-gray-300"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => respondMutation.mutate({
                    workOrderId: selectedWorkOrder.id,
                    response: 'declined',
                    reason: declinedReason
                  })}
                  disabled={respondMutation.isPending || !declinedReason.trim()}
                  className="flex-1 bg-red-500 hover:bg-red-600"
                >
                  {respondMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Decline Job
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Quote Dialog */}
      {showQuoteDialog && (
        <div className="fixed inset-0 bg-black/80 flex items-end md:items-center justify-center p-0 md:p-4 z-50">
          <Card className="bg-[#151b23] border-[#2d3748] w-full md:max-w-md md:rounded-lg rounded-t-2xl">
            <CardHeader className="border-b border-[#2d3748]">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Submit Quote</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowQuoteDialog(null);
                    setQuoteAmount('');
                    setQuoteNotes('');
                  }}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-sm text-gray-400 mb-1">Job</p>
                <p className="text-white font-medium">{showQuoteDialog.title}</p>
              </div>
              <div>
                <Label className="text-gray-300">Quote Amount ($) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={quoteAmount}
                  onChange={(e) => setQuoteAmount(e.target.value)}
                  placeholder="0.00"
                  className="bg-[#1a2128] border-[#2d3748] text-white text-lg mt-1 h-12"
                  autoFocus
                />
              </div>
              <div>
                <Label className="text-gray-300">Notes (Optional)</Label>
                <Textarea
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  placeholder="Materials, timeline, breakdown..."
                  className="bg-[#1a2128] border-[#2d3748] text-white min-h-24 mt-1"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowQuoteDialog(null);
                    setQuoteAmount('');
                    setQuoteNotes('');
                  }}
                  className="flex-1 border-[#2d3748] text-gray-300"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => quoteSubmitMutation.mutate({
                    workOrderId: showQuoteDialog.id,
                    amount: quoteAmount,
                    notes: quoteNotes
                  })}
                  disabled={!quoteAmount || quoteSubmitMutation.isPending}
                  className="flex-1 bg-purple-500 hover:bg-purple-600"
                >
                  {quoteSubmitMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  Submit
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Complete Job Dialog */}
      {showCompleteDialog && (
        <div className="fixed inset-0 bg-black/80 flex items-end md:items-center justify-center p-0 md:p-4 z-50 overflow-y-auto">
          <Card className="bg-[#151b23] border-[#2d3748] w-full md:max-w-lg md:rounded-lg rounded-t-2xl my-auto">
            <CardHeader className="border-b border-[#2d3748]">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Complete Job</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowCompleteDialog(null);
                    setCompletionNotes('');
                    setUploadedPhotos([]);
                  }}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-sm text-gray-400 mb-1">Job</p>
                <p className="text-white font-medium">{showCompleteDialog.title}</p>
              </div>
              
              {/* Photo Upload */}
              <div>
                <Label className="text-gray-300 mb-2 block">Photos of Completed Work</Label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {uploadedPhotos.map((photo, idx) => (
                    <div key={idx} className="relative aspect-square">
                      <img src={photo} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover rounded border border-[#2d3748]" />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setUploadedPhotos(uploadedPhotos.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 h-6 w-6 p-0 bg-black/50 hover:bg-black/70"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
                <label className="w-full">
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    disabled={uploadingPhoto}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 h-12"
                    disabled={uploadingPhoto}
                    asChild
                  >
                    <div>
                      {uploadingPhoto ? (
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      ) : (
                        <Camera className="w-5 h-5 mr-2" />
                      )}
                      {uploadingPhoto ? 'Uploading...' : 'Add Photo'}
                    </div>
                  </Button>
                </label>
              </div>

              <div>
                <Label className="text-gray-300">Completion Notes</Label>
                <Textarea
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  placeholder="Describe work completed, materials used, any issues found..."
                  className="bg-[#1a2128] border-[#2d3748] text-white min-h-32 mt-1"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowCompleteDialog(null);
                    setCompletionNotes('');
                    setUploadedPhotos([]);
                  }}
                  className="flex-1 border-[#2d3748] text-gray-300"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => completionMutation.mutate({
                    workOrderId: showCompleteDialog.id,
                    notes: completionNotes,
                    photos: uploadedPhotos
                  })}
                  disabled={completionMutation.isPending}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                >
                  {completionMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                  )}
                  Mark Complete
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
