import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { isAdmin } from '@/components/utils/permissions';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Calendar,
  Plus,
  Search,
  Clock,
  MapPin,
  User,
  Repeat,
  Edit,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Play,
  Pause
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import WorkOrderFormDialog from '@/components/workorders/WorkOrderFormDialog';

export default function MaintenanceSchedules() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const queryClient = useQueryClient();

  // Fetch recurring work order templates
  const { data: schedules = [], isLoading } = useQuery({
    queryKey: ['maintenance-schedules'],
    queryFn: async () => {
      const allWorkOrders = await dataClient.entities.WorkOrder.list('-created_date');
      // Filter for recurring templates (parent records)
      return allWorkOrders.filter(wo => wo.is_recurring && !wo.parent_recurring_id);
    },
    initialData: [],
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

  const deleteMutation = useMutation({
    mutationFn: (scheduleId) => dataClient.entities.WorkOrder.delete(scheduleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-schedules'] });
      toast.success('Maintenance schedule deleted');
    },
    onError: (error) => {
      toast.error('Failed to delete: ' + error.message);
    }
  });

  const toggleScheduleMutation = useMutation({
    mutationFn: ({ id, status }) =>
      dataClient.entities.WorkOrder.update(id, { status: status === 'on_hold' ? 'scheduled' : 'on_hold' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-schedules'] });
      toast.success('Schedule status updated');
    },
    onError: (error) => {
      toast.error('Failed to update: ' + error.message);
    }
  });

  const filteredSchedules = schedules.filter(schedule => {
    const property = properties.find(p => p.id === schedule.property_id);
    return (
      schedule.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property?.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      schedule.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const getFrequencyLabel = (pattern) => {
    if (!pattern) return 'Unknown';
    const interval = pattern.interval > 1 ? `${pattern.interval} ` : '';
    return `Every ${interval}${pattern.frequency}`;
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
    pest_control: '🐛',
    general_maintenance: '🛠️',
    inspection: '🔍'
  };

  if (!isAdmin(user)) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Admin Access Required</h3>
              <p className="text-gray-400">Only administrators can manage maintenance schedules.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Maintenance Schedules</h1>
            <p className="text-gray-400">Manage recurring maintenance tasks and automated work orders</p>
          </div>
          <Button
            onClick={() => {
              setSelectedSchedule(null);
              setIsDialogOpen(true);
            }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Schedule
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Schedules', count: schedules.length, color: 'text-emerald-500' },
            { label: 'Active', count: schedules.filter(s => s.status !== 'on_hold' && s.status !== 'cancelled').length, color: 'text-blue-500' },
            { label: 'Paused', count: schedules.filter(s => s.status === 'on_hold').length, color: 'text-amber-500' },
            { label: 'Properties', count: new Set(schedules.map(s => s.property_id)).size, color: 'text-purple-500' }
          ].map((stat, idx) => (
            <Card key={idx} className="bg-[#151b23] border-[#2d3748]">
              <CardContent className="p-4">
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.count}</div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            placeholder="Search schedules by title, property, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-[#151b23] border-[#2d3748] text-white"
          />
        </div>

        {/* Schedules List */}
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
        ) : filteredSchedules.length === 0 ? (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No schedules yet</h3>
              <p className="text-gray-400 mb-6">Create your first recurring maintenance schedule</p>
              <Button
                onClick={() => setIsDialogOpen(true)}
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Schedule
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredSchedules.map((schedule) => {
              const property = properties.find(p => p.id === schedule.property_id);
              const contractor = contractors.find(c => c.id === schedule.assigned_contractor_id);
              const isActive = schedule.status !== 'on_hold' && schedule.status !== 'cancelled';

              return (
                <Card
                  key={schedule.id}
                  className={`bg-[#151b23] border-[#2d3748] hover:border-emerald-500/30 transition-all ${!isActive ? 'opacity-60' : ''}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      {/* Main Info */}
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">
                            {categoryIcons[schedule.category] || '🛠️'}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-white text-lg">{schedule.title}</h3>
                              {isActive ? (
                                <Badge className="bg-emerald-500/20 text-emerald-500">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Active
                                </Badge>
                              ) : (
                                <Badge className="bg-amber-500/20 text-amber-500">
                                  <Pause className="w-3 h-3 mr-1" />
                                  Paused
                                </Badge>
                              )}
                              <Badge className="bg-purple-500/20 text-purple-500">
                                <Repeat className="w-3 h-3 mr-1" />
                                {getFrequencyLabel(schedule.recurrence_pattern)}
                              </Badge>
                            </div>
                            {schedule.description && (
                              <p className="text-sm text-gray-400 line-clamp-2">{schedule.description}</p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          {property && (
                            <div className="flex items-center gap-2 text-gray-400">
                              <MapPin className="w-4 h-4" />
                              <span className="truncate">{property.name || property.address}</span>
                            </div>
                          )}
                          {contractor && (
                            <div className="flex items-center gap-2 text-gray-400">
                              <User className="w-4 h-4" />
                              <span>{contractor.staff_name}</span>
                            </div>
                          )}
                          {schedule.scheduled_date && (
                            <div className="flex items-center gap-2 text-gray-400">
                              <Clock className="w-4 h-4" />
                              <span>Next: {format(new Date(schedule.scheduled_date), 'MMM d, yyyy')}</span>
                            </div>
                          )}
                        </div>

                        {/* Recurrence Details */}
                        <div className="flex flex-wrap gap-2 text-xs">
                          {schedule.recurrence_pattern?.end_date && (
                            <Badge variant="outline" className="border-[#2d3748] text-gray-400">
                              Until: {format(new Date(schedule.recurrence_pattern.end_date), 'MMM d, yyyy')}
                            </Badge>
                          )}
                          {schedule.recurrence_pattern?.occurrences && (
                            <Badge variant="outline" className="border-[#2d3748] text-gray-400">
                              {schedule.recurrence_pattern.occurrences} occurrences
                            </Badge>
                          )}
                          {schedule.recurrence_pattern?.days_of_week?.length > 0 && (
                            <Badge variant="outline" className="border-[#2d3748] text-gray-400">
                              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
                                .filter((_, i) => schedule.recurrence_pattern.days_of_week.includes(i))
                                .join(', ')}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleScheduleMutation.mutate({
                            id: schedule.id,
                            status: schedule.status
                          })}
                          className="border-[#2d3748] text-gray-300"
                        >
                          {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedSchedule(schedule);
                            setIsDialogOpen(true);
                          }}
                          className="border-blue-500/30 text-blue-400"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (confirm('Delete this maintenance schedule? This will not affect already created work orders.')) {
                              deleteMutation.mutate(schedule.id);
                            }
                          }}
                          className="border-red-500/30 text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <WorkOrderFormDialog
        isOpen={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false);
          setSelectedSchedule(null);
        }}
        properties={properties}
        contractors={contractors}
        workOrder={selectedSchedule}
      />
    </div>
  );
}