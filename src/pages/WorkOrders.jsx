import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { isContractor, isAdmin } from '../components/utils/permissions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import {
  Wrench,
  Plus,
  Search,
  Calendar,
  MapPin,
  Clock,
  DollarSign,
  User,
  AlertTriangle,
  CheckCircle2,
  FileText,
  ChevronRight,
  Filter,
  Mail,
  MailCheck,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import WorkOrderFormDialog from '../components/workorders/WorkOrderFormDialog';
import MobileListWrapper from '../components/mobile/MobileListWrapper';
import { useMobileDetect } from '../components/mobile/useMobileDetect';

export default function WorkOrders() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [propertyFilter, setPropertyFilter] = useState('all');
  const [contractorFilter, setContractorFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('-created_date');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedWorkOrders, setSelectedWorkOrders] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [showBulkActions, setShowBulkActions] = useState(false);
  const queryClient = useQueryClient();
  const { isMobile } = useMobileDetect();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    // Redirect contractors to their portal
    if (user && isContractor(user)) {
      window.location.href = createPageUrl('ContractorPortal');
    }
  }, [user]);

  const { data: workOrders = [], isLoading } = useQuery({
    queryKey: ['workOrders'],
    queryFn: () => dataClient.entities.WorkOrder.list('-created_date'),
    initialData: [],
    enabled: !isContractor(user),
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: [],
  });

  const { data: contractors = [] } = useQuery({
    queryKey: ['contractors'],
    queryFn: () => dataClient.entities.Staff.filter({ emp_basis: 'contractor' }),
    initialData: [],
  });

  const filteredWorkOrders = workOrders.filter(wo => {
    const property = properties.find(p => p.id === wo.property_id);
    const matchesSearch = 
      wo.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wo.work_order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property?.address?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || wo.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || wo.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'all' || wo.category === categoryFilter;
    const matchesProperty = propertyFilter === 'all' || wo.property_id === propertyFilter;
    const matchesContractor = contractorFilter === 'all' || wo.assigned_contractor_id === contractorFilter;
    
    let matchesDate = true;
    if (dateFrom && dateTo) {
      const woDate = new Date(wo.created_date);
      matchesDate = woDate >= new Date(dateFrom) && woDate <= new Date(dateTo);
    }
    
    return matchesSearch && matchesStatus && matchesPriority && matchesCategory && 
           matchesProperty && matchesContractor && matchesDate;
  }).sort((a, b) => {
    if (sortBy === '-created_date') return new Date(b.created_date) - new Date(a.created_date);
    if (sortBy === 'created_date') return new Date(a.created_date) - new Date(b.created_date);
    if (sortBy === 'priority') {
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    if (sortBy === 'cost') return (b.estimated_cost || 0) - (a.estimated_cost || 0);
    return 0;
  });

  const bulkUpdateMutation = useMutation({
    mutationFn: async ({ ids, status }) => {
      await Promise.all(
        ids.map(id => dataClient.entities.WorkOrder.update(id, { status }))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workOrders'] });
      setSelectedWorkOrders([]);
      setShowBulkActions(false);
      toast.success('Work orders updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update work orders: ' + error.message);
    }
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids) => {
      await Promise.all(
        ids.map(id => dataClient.entities.WorkOrder.delete(id))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workOrders'] });
      setSelectedWorkOrders([]);
      toast.success('Work orders deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete work orders: ' + error.message);
    }
  });

  const handleBulkUpdate = () => {
    if (!bulkStatus || selectedWorkOrders.length === 0) return;
    bulkUpdateMutation.mutate({ ids: selectedWorkOrders, status: bulkStatus });
  };

  const handleRefresh = async () => {
    if (!isMobile) return;
    setIsRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['workOrders'] });
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const toggleSelectAll = () => {
    if (selectedWorkOrders.length === filteredWorkOrders.length) {
      setSelectedWorkOrders([]);
    } else {
      setSelectedWorkOrders(filteredWorkOrders.map(wo => wo.id));
    }
  };

  const statusConfig = {
    draft: { color: 'bg-gray-500/20 text-gray-400', label: 'Draft' },
    pending_quotes: { color: 'bg-blue-500/20 text-blue-400', label: 'Pending Quotes' },
    quotes_received: { color: 'bg-purple-500/20 text-purple-400', label: 'Quotes Received' },
    approved: { color: 'bg-emerald-500/20 text-emerald-400', label: 'Approved' },
    scheduled: { color: 'bg-cyan-500/20 text-cyan-400', label: 'Scheduled' },
    in_progress: { color: 'bg-amber-500/20 text-amber-400', label: 'In Progress' },
    completed: { color: 'bg-green-500/20 text-green-400', label: 'Completed' },
    cancelled: { color: 'bg-red-500/20 text-red-400', label: 'Cancelled' },
    on_hold: { color: 'bg-orange-500/20 text-orange-400', label: 'On Hold' }
  };

  const priorityConfig = {
    low: { color: 'bg-blue-500/20 text-blue-400', icon: null },
    medium: { color: 'bg-amber-500/20 text-amber-400', icon: null },
    high: { color: 'bg-orange-500/20 text-orange-400', icon: AlertTriangle },
    critical: { color: 'bg-red-500/20 text-red-400', icon: AlertTriangle }
  };

  const categoryIcons = {
    plumbing: '🔧',
    electrical: '⚡',
    hvac: '❄️',
    structural: '🏗️',
    painting: '🎨',
    flooring: '🪵',
    roofing: '🏠',
    landscaping: '🌳',
    cleaning: '🧹',
    appliances: '🔌',
    security: '🔒',
    accessibility: '♿',
    general_maintenance: '🛠️',
    emergency: '🚨'
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Work Orders</h1>
            <p className="text-gray-400">Manage repairs, maintenance, and contractor assignments</p>
          </div>
          {user?.role === 'admin' && (
            <Button
              onClick={() => setIsDialogOpen(true)}
              className="bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Work Order
            </Button>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Open', count: workOrders.filter(w => ['draft', 'pending_quotes', 'quotes_received', 'approved'].includes(w.status)).length, color: 'text-blue-500' },
            { label: 'In Progress', count: workOrders.filter(w => ['scheduled', 'in_progress'].includes(w.status)).length, color: 'text-amber-500' },
            { label: 'Completed', count: workOrders.filter(w => w.status === 'completed').length, color: 'text-green-500' },
            { label: 'Critical', count: workOrders.filter(w => w.priority === 'critical' && w.status !== 'completed').length, color: 'text-red-500' }
          ].map((stat, idx) => (
            <Card key={idx} className="bg-[#151b23] border-[#2d3748]">
              <CardContent className="p-4">
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.count}</div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search and Quick Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
            <Input
              placeholder="Search work orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[#151b23] border-[#2d3748] text-white placeholder:text-gray-500"
            />
          </div>
          <Tabs value={statusFilter} onValueChange={setStatusFilter}>
            <TabsList className="bg-[#151b23] border border-[#2d3748]">
              <TabsTrigger value="all" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-500">All</TabsTrigger>
              <TabsTrigger value="pending_quotes" className="data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-500">Quotes</TabsTrigger>
              <TabsTrigger value="in_progress" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-500">Active</TabsTrigger>
              <TabsTrigger value="completed" className="data-[state=active]:bg-green-500/20 data-[state=active]:text-green-500">Done</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Advanced Filters */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-4 h-4 text-emerald-500" />
              <h3 className="font-semibold text-white">Advanced Filters</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="plumbing">Plumbing</SelectItem>
                  <SelectItem value="electrical">Electrical</SelectItem>
                  <SelectItem value="hvac">HVAC</SelectItem>
                  <SelectItem value="structural">Structural</SelectItem>
                  <SelectItem value="painting">Painting</SelectItem>
                  <SelectItem value="general_maintenance">General</SelectItem>
                </SelectContent>
              </Select>

              <Select value={propertyFilter} onValueChange={setPropertyFilter}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white">
                  <SelectValue placeholder="Property" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  <SelectItem value="all">All Properties</SelectItem>
                  {properties.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.address}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={contractorFilter} onValueChange={setContractorFilter}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white">
                  <SelectValue placeholder="Contractor" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  <SelectItem value="all">All Contractors</SelectItem>
                  {contractors.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.staff_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="bg-[#1a2128] border-[#2d3748] text-white">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                  <SelectItem value="-created_date">Newest First</SelectItem>
                  <SelectItem value="created_date">Oldest First</SelectItem>
                  <SelectItem value="priority">Priority</SelectItem>
                  <SelectItem value="cost">Cost (High to Low)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Date From</label>
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Date To</label>
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bulk Actions */}
        {user?.role === 'admin' && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-white">
                  <input
                    type="checkbox"
                    checked={selectedWorkOrders.length === filteredWorkOrders.length && filteredWorkOrders.length > 0}
                    onChange={toggleSelectAll}
                    className="w-4 h-4 rounded border-[#2d3748] bg-[#1a2128]"
                  />
                  Select All ({selectedWorkOrders.length} selected)
                </label>

                {selectedWorkOrders.length > 0 && (
                  <>
                    <Select value={bulkStatus} onValueChange={setBulkStatus}>
                      <SelectTrigger className="w-48 bg-[#1a2128] border-[#2d3748] text-white">
                        <SelectValue placeholder="Change status to..." />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1a2128] border-[#2d3748]">
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="pending_quotes">Pending Quotes</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="on_hold">On Hold</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button
                      onClick={handleBulkUpdate}
                      disabled={!bulkStatus || bulkUpdateMutation.isPending}
                      className="bg-emerald-500 hover:bg-emerald-600"
                    >
                      {bulkUpdateMutation.isPending ? 'Updating...' : 'Update Status'}
                    </Button>

                    <Button
                      onClick={() => {
                        if (confirm(`Delete ${selectedWorkOrders.length} work order(s)? This cannot be undone.`)) {
                          bulkDeleteMutation.mutate(selectedWorkOrders);
                        }
                      }}
                      disabled={bulkDeleteMutation.isPending}
                      variant="outline"
                      className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      {bulkDeleteMutation.isPending ? 'Deleting...' : 'Delete Selected'}
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Work Orders List */}
        <MobileListWrapper onRefresh={isMobile ? handleRefresh : null} isRefreshing={isRefreshing}>
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="bg-[#151b23] border-[#2d3748] animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-[#1a2128] rounded w-3/4 mb-2" />
                  <div className="h-3 bg-[#1a2128] rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredWorkOrders.length === 0 ? (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <Wrench className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No work orders found</h3>
              <p className="text-gray-400 mb-6">Create your first work order to get started</p>
              {user?.role === 'admin' && (
                <Button onClick={() => setIsDialogOpen(true)} className="bg-emerald-500 hover:bg-emerald-600">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Work Order
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className={isMobile ? "space-y-4" : "space-y-3"}>
            {filteredWorkOrders.map((wo) => {
              const property = properties.find(p => p.id === wo.property_id);
              const contractor = contractors.find(c => c.id === wo.assigned_contractor_id);
              const status = statusConfig[wo.status] || statusConfig.draft;
              const priority = priorityConfig[wo.priority] || priorityConfig.medium;
              const isSelected = selectedWorkOrders.includes(wo.id);

              return (
                <Card key={wo.id} className={`bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all active:bg-[#1a2128] ${isSelected ? 'border-emerald-500' : ''}`}>
                  <CardContent className={isMobile ? "p-5" : "p-4 md:p-6"}>
                    <div className="flex items-center gap-4">
                      {/* Checkbox */}
                      {user?.role === 'admin' && (
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            e.stopPropagation();
                            if (isSelected) {
                              setSelectedWorkOrders(selectedWorkOrders.filter(id => id !== wo.id));
                            } else {
                              setSelectedWorkOrders([...selectedWorkOrders, wo.id]);
                            }
                          }}
                          className="w-4 h-4 rounded border-[#2d3748] bg-[#1a2128]"
                          onClick={(e) => e.stopPropagation()}
                        />
                      )}

                      <Link to={createPageUrl(`WorkOrderDetails?id=${wo.id}`)} className="flex-1 flex flex-col md:flex-row md:items-center gap-4">
                        {/* Category Icon */}
                        <div className="hidden md:flex items-center justify-center w-12 h-12 rounded-xl bg-[#1a2128] text-2xl">
                          {categoryIcons[wo.category] || '🔧'}
                        </div>

                        {/* Main Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-xs text-gray-500 font-mono">{wo.work_order_number}</span>
                            <Badge className={status.color}>{status.label}</Badge>
                            <Badge className={priority.color}>
                              {priority.icon && <AlertTriangle className="w-3 h-3 mr-1" />}
                              {wo.priority}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-white text-lg mb-2">{wo.title}</h3>
                          {wo.ai_summary && (
                            <p className="text-sm text-gray-400 mb-2 line-clamp-2">{wo.ai_summary}</p>
                          )}
                          <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                            {property && (
                              <div className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                <span className="truncate max-w-[200px]">{property.address}</span>
                              </div>
                            )}
                            {wo.scheduled_date && (
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                <span>{format(new Date(wo.scheduled_date), 'MMM d, yyyy')}</span>
                              </div>
                            )}
                            {contractor && (
                              <div className="flex items-center gap-1">
                                <User className="w-4 h-4" />
                                <span>{contractor.staff_name}</span>
                              </div>
                            )}
                            {wo.estimated_cost && (
                              <div className="flex items-center gap-1">
                                <DollarSign className="w-4 h-4" />
                                <span>${wo.estimated_cost.toLocaleString()}</span>
                              </div>
                            )}
                            {wo.notification_status?.all_sent && (
                              <div className="flex items-center gap-1 text-green-500">
                                <MailCheck className="w-4 h-4" />
                                <span className="text-xs">All notified</span>
                              </div>
                            )}
                            {wo.notification_status && !wo.notification_status.all_sent && wo.notification_status.timestamp && (
                              <div className="flex items-center gap-1 text-amber-500">
                                <Mail className="w-4 h-4" />
                                <span className="text-xs">Partial notifications</span>
                              </div>
                            )}
                            </div>
                            </div>

                            {/* Arrow */}
                            <ChevronRight className="w-5 h-5 text-gray-500" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
        </MobileListWrapper>
      </div>

      <WorkOrderFormDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        properties={properties}
        contractors={contractors}
      />
    </div>
  );
}