import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { isAdmin, isInspector, canScheduleInspections } from '@/components/utils/permissions';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  FileCheck2,
  Plus,
  Search,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Play,
  Edit,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import ScheduleInspectionDialog from '@/components/inspections/ScheduleInspectionDialog';
import ScheduleRecurringInspectionDialog from '@/components/inspections/ScheduleRecurringInspectionDialog';
import MobileListWrapper from '@/components/mobile/MobileListWrapper';
import { useMobileDetect } from '@/components/mobile/useMobileDetect';

export default function Inspections() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isRecurringDialogOpen, setIsRecurringDialogOpen] = useState(false);
  const [editingInspection, setEditingInspection] = useState(null);
  const queryClient = useQueryClient();
  const { isMobile } = useMobileDetect();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: inspections = [], isLoading, error, isError } = useQuery({
    queryKey: ['inspections'],
    queryFn: () => dataClient.entities.Inspection.list('-scheduled_date'),
    initialData: [],
    retry: 2,
    retryDelay: 1000,
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: [],
    retry: 2,
  });

  const filteredInspections = inspections.filter(inspection => {
    const property = properties.find(p => p.id === inspection.property_id);
    const matchesSearch = property?.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inspection.inspection_type?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inspection.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusConfig = {
    scheduled: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
    in_progress: { icon: AlertCircle, color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
    completed: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/30' },
    reviewed: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
    approved: { icon: CheckCircle2, color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/30' }
  };

  const typeColors = {
    entry: 'bg-emerald-500/10 text-emerald-500',
    exit: 'bg-blue-500/10 text-blue-500',
    routine: 'bg-purple-500/10 text-purple-500',
    incident: 'bg-red-500/10 text-red-500',
    compliance: 'bg-amber-500/10 text-amber-500'
  };

  const deleteMutation = useMutation({
    mutationFn: async (inspectionId) => {
      await dataClient.entities.Inspection.delete(inspectionId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspections'] });
      toast.success('Inspection deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete inspection: ' + error.message);
    }
  });

  const handleDelete = (inspection) => {
    if (window.confirm(`Are you sure you want to delete this ${inspection.inspection_type} inspection? This action cannot be undone.`)) {
      deleteMutation.mutate(inspection.id);
    }
  };

  const handleEdit = (inspection) => {
    setEditingInspection(inspection);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingInspection(null);
  };

  const handleRefresh = async () => {
    if (!isMobile) return;
    setIsRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['inspections'] });
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Inspections</h1>
            <p className="text-gray-400">Schedule and manage property inspections</p>
          </div>
          {canScheduleInspections(user) && (
            <div className="flex gap-2">
              <Button
                onClick={() => setIsDialogOpen(true)}
                className="bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Schedule Inspection
              </Button>
              <Button
                onClick={() => setIsRecurringDialogOpen(true)}
                variant="outline"
                className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Recurring
              </Button>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
            <Input
              placeholder="Search inspections..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[#151b23] border-[#2d3748] text-white placeholder:text-gray-500 focus:border-emerald-500"
            />
          </div>
          <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full md:w-auto">
            <TabsList className="bg-[#151b23] border border-[#2d3748] w-full md:w-auto">
              <TabsTrigger value="all" className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-500">All</TabsTrigger>
              <TabsTrigger value="scheduled" className="data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-500">Scheduled</TabsTrigger>
              <TabsTrigger value="in_progress" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-500">In Progress</TabsTrigger>
              <TabsTrigger value="completed" className="data-[state=active]:bg-green-500/20 data-[state=active]:text-green-500">Completed</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Inspections List */}
        <MobileListWrapper onRefresh={isMobile ? handleRefresh : null} isRefreshing={isRefreshing}>
          {isError ? (
            <Card className="bg-[#151b23] border-red-500/30">
              <CardContent className="p-12 text-center">
                <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">Failed to Load Inspections</h3>
                <p className="text-gray-400 mb-6">{error?.message || 'An error occurred while loading inspections'}</p>
                <Button
                  onClick={() => queryClient.invalidateQueries({ queryKey: ['inspections'] })}
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  Try Again
                </Button>
              </CardContent>
            </Card>
          ) : isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Card key={i} className="bg-[#151b23] border-[#2d3748] animate-pulse">
                  <CardContent className="p-6 space-y-3">
                    <div className="h-4 bg-[#1a2128] rounded w-3/4" />
                    <div className="h-3 bg-[#1a2128] rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredInspections.length === 0 ? (
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardContent className="p-12 text-center">
                <FileCheck2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">
                  {searchTerm || statusFilter !== 'all' ? 'No inspections found' : 'No inspections yet'}
                </h3>
                <p className="text-gray-400 mb-6">
                  {searchTerm || statusFilter !== 'all'
                    ? 'Try adjusting your filters'
                    : 'Schedule your first inspection to get started'
                  }
                </p>
                {!searchTerm && statusFilter === 'all' && canScheduleInspections(user) && (
                  <Button
                    onClick={() => setIsDialogOpen(true)}
                    className="bg-emerald-500 hover:bg-emerald-600"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Schedule Inspection
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className={isMobile ? "space-y-4" : "space-y-3"}>
              {filteredInspections.map((inspection) => {
                const property = properties.find(p => p.id === inspection.property_id);
                const config = statusConfig[inspection.status] || statusConfig.scheduled;
                const StatusIcon = config.icon;

                return (
                  <Card
                    key={inspection.id}
                    className="bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all group active:bg-[#1a2128]"
                  >
                    <CardContent className={isMobile ? "p-5" : "p-4 md:p-6"}>
                      <div className="flex flex-col md:flex-row md:items-center gap-4">
                        {/* Status Icon */}
                        <div className={`${isMobile ? 'p-4' : 'p-3'} rounded-xl ${config.bg} shrink-0`}>
                          <StatusIcon className={`${isMobile ? 'w-7 h-7' : 'w-6 h-6'} ${config.color}`} />
                        </div>

                        {/* Main Info */}
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex flex-wrap items-start gap-2">
                            <Badge className={`${typeColors[inspection.inspection_type]} text-xs`}>
                              {inspection.inspection_type}
                            </Badge>
                            <Badge className={`${config.bg} ${config.color} ${config.border} text-xs`}>
                              {inspection.status.replace('_', ' ')}
                            </Badge>
                          </div>

                          <h3 className="font-semibold text-white text-lg">
                            {property?.address || 'Unknown Property'}
                          </h3>

                          <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span>{format(new Date(inspection.scheduled_date), 'MMM d, yyyy')}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{format(new Date(inspection.scheduled_date), 'h:mm a')}</span>
                            </div>
                            {inspection.inspector_email && (
                              <div className="flex items-center gap-1">
                                <span className="text-gray-600">Inspector:</span>
                                <span>{inspection.inspector_email}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className={`flex gap-2 shrink-0 ${isMobile ? 'flex-col w-full mt-4' : ''}`}>
                          {(inspection.status === 'scheduled' || inspection.status === 'in_progress') &&
                            canScheduleInspections(user) && (
                              <Link to={createPageUrl(`InspectionPerform?id=${inspection.id}`)} className={isMobile ? 'w-full' : ''}>
                                <Button className={`bg-emerald-500 hover:bg-emerald-600 text-white ${isMobile ? 'w-full h-12' : ''}`}>
                                  <Play className={`${isMobile ? 'w-5 h-5' : 'w-4 h-4'} mr-2`} />
                                  {inspection.status === 'in_progress' ? 'Continue' : 'Start'}
                                </Button>
                              </Link>
                            )}
                          {(inspection.status === 'completed' || inspection.status === 'reviewed' || inspection.status === 'approved') && (
                            <Link to={createPageUrl(`InspectionReport?id=${inspection.id}`)} className={isMobile ? 'w-full' : ''}>
                              <Button variant="outline" className={`border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10 ${isMobile ? 'w-full h-12' : ''}`}>
                                <Eye className={`${isMobile ? 'w-5 h-5' : 'w-4 h-4'} mr-2`} />
                                View Report
                              </Button>
                            </Link>
                          )}
                          {canScheduleInspections(user) && !isMobile && (
                            <>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleEdit(inspection)}
                                className="border-[#2d3748] text-gray-300 hover:text-white hover:bg-[#1a2128]"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              {isAdmin(user) && (
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => handleDelete(inspection)}
                                  disabled={deleteMutation.isPending}
                                  className="border-red-500/30 text-red-500 hover:bg-red-500/10"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </MobileListWrapper>
      </div>

      <ScheduleInspectionDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        inspection={editingInspection}
      />

      <ScheduleRecurringInspectionDialog
        isOpen={isRecurringDialogOpen}
        onClose={() => setIsRecurringDialogOpen(false)}
      />
    </div>
  );
}
