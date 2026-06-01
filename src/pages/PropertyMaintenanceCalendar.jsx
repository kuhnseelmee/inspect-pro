import React, { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar as CalendarIcon,
  Filter,
  Kanban,
  Wrench,
  FileCheck2,
  FileText,
  X,
  Clock,
  MapPin,
  User,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import MaintenanceEventDialog from '@/components/maintenance/MaintenanceEventDialog';
import ReminderSetupDialog from '@/components/maintenance/ReminderSetupDialog';
import MobileSelect from '@/components/mobile/MobileSelect';
import MaintenanceCalendarView from '@/components/maintenance/MaintenanceCalendarView';

export default function PropertyMaintenanceCalendar() {
  const { user } = useAuth();
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'calendar'
  const [filters, setFilters] = useState({
    propertyId: 'all',
    taskType: 'all',
    assignee: 'all',
    showHistorical: false
  });
  const [showFilters, setShowFilters] = useState(false);
  const queryClient = useQueryClient();

  const { data: properties = [] } = useQuery({
    queryKey: ['properties', 'calendar'],
    queryFn: () => dataClient.entities.Property.list(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    initialData: [],
  });

  const { data: inspections = [] } = useQuery({
    queryKey: ['inspections', 'calendar'],
    queryFn: () => dataClient.entities.Inspection.list('-scheduled_date'),
    staleTime: 5 * 60 * 1000,
    initialData: [],
  });

  const { data: workOrders = [] } = useQuery({
    queryKey: ['work-orders', 'calendar'],
    queryFn: () => dataClient.entities.WorkOrder.list('-scheduled_date'),
    staleTime: 5 * 60 * 1000,
    initialData: [],
  });

  const { data: maintenanceLogs = [] } = useQuery({
    queryKey: ['maintenance-logs', 'calendar'],
    queryFn: () => dataClient.entities.ProviderMaintenanceLog.list('-date_of_action'),
    staleTime: 5 * 60 * 1000,
    initialData: [],
    enabled: filters.showHistorical,
  });

  const { data: repairLogs = [] } = useQuery({
    queryKey: ['repair-logs', 'calendar'],
    queryFn: () => dataClient.entities.LessorRepairRegister.list('-date_reported'),
    staleTime: 5 * 60 * 1000,
    initialData: [],
    enabled: filters.showHistorical,
  });

  const { data: staff = [] } = useQuery({
    queryKey: ['staff', 'calendar'],
    queryFn: () => dataClient.entities.Staff.list(),
    staleTime: 5 * 60 * 1000,
    initialData: [],
  });

  const { data: entryNotices = [] } = useQuery({
    queryKey: ['entry-notices', 'calendar'],
    queryFn: () => dataClient.entities.EntryNotice.list('-entry_datetime_utc'),
    staleTime: 5 * 60 * 1000,
    initialData: [],
  });

  // Organize items into kanban columns
  const kanbanColumns = useMemo(() => {
    const columns = {
      pending: { id: 'pending', title: 'Pending', items: [], color: 'gray' },
      scheduled: { id: 'scheduled', title: 'Scheduled', items: [], color: 'blue' },
      in_progress: { id: 'in_progress', title: 'In Progress', items: [], color: 'amber' },
      completed: { id: 'completed', title: 'Completed', items: [], color: 'emerald' }
    };

    // Add inspections
    inspections.forEach(inspection => {
      if (filters.taskType === 'all' || filters.taskType === 'inspection') {
        if (filters.propertyId === 'all' || filters.propertyId === inspection.property_id) {
          const property = properties.find(p => p.id === inspection.property_id);
          const item = {
            id: `inspection-${inspection.id}`,
            entityId: inspection.id,
            title: property?.address || property?.name || 'Unknown Property',
            type: 'inspection',
            status: inspection.status,
            priority: 'medium',
            date: inspection.scheduled_date,
            assignee: inspection.inspector_email,
            data: inspection,
            property
          };
          
          if (inspection.status === 'completed') columns.completed.items.push(item);
          else if (inspection.status === 'in_progress') columns.in_progress.items.push(item);
          else if (inspection.scheduled_date) columns.scheduled.items.push(item);
          else columns.pending.items.push(item);
        }
      }
    });

    // Add work orders
    workOrders.forEach(wo => {
      if (filters.taskType === 'all' || filters.taskType === 'work_order') {
        if (filters.propertyId === 'all' || filters.propertyId === wo.property_id) {
          const property = properties.find(p => p.id === wo.property_id);
          const contractor = staff.find(s => s.id === wo.assigned_contractor_id);
          const item = {
            id: `work-order-${wo.id}`,
            entityId: wo.id,
            title: wo.title,
            type: 'work_order',
            status: wo.status,
            priority: wo.priority,
            date: wo.scheduled_date,
            assignee: contractor?.email,
            data: wo,
            property,
            contractor
          };
          
          if (wo.status === 'completed') columns.completed.items.push(item);
          else if (wo.status === 'in_progress') columns.in_progress.items.push(item);
          else if (wo.scheduled_date) columns.scheduled.items.push(item);
          else columns.pending.items.push(item);
        }
      }
    });

    // Add entry notices
    entryNotices.forEach(notice => {
      if (filters.taskType === 'all' || filters.taskType === 'entry_notice') {
        if (filters.propertyId === 'all' || filters.propertyId === notice.property_id) {
          const property = properties.find(p => p.id === notice.property_id);
          const item = {
            id: `entry-notice-${notice.id}`,
            entityId: notice.id,
            title: `Entry: ${property?.name || 'Property'}`,
            type: 'entry_notice',
            status: notice.status,
            priority: notice.notice_compliant === false ? 'high' : 'medium',
            date: notice.entry_datetime_utc,
            data: notice,
            property,
            complianceStatus: notice.notice_compliant
          };
          
          if (notice.status === 'completed') columns.completed.items.push(item);
          else columns.scheduled.items.push(item);
        }
      }
    });

    return columns;
  }, [inspections, workOrders, entryNotices, properties, staff, filters]);

  // Handle drag and drop
  const updateStatusMutation = useMutation({
    mutationFn: async ({ item, newStatus }) => {
      if (item.type === 'inspection') {
        return await dataClient.entities.Inspection.update(item.entityId, { status: newStatus });
      } else if (item.type === 'work_order') {
        return await dataClient.entities.WorkOrder.update(item.entityId, { status: newStatus });
      } else if (item.type === 'entry_notice') {
        return await dataClient.entities.EntryNotice.update(item.entityId, { status: newStatus });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspections', 'calendar'] });
      queryClient.invalidateQueries({ queryKey: ['work-orders', 'calendar'] });
      queryClient.invalidateQueries({ queryKey: ['entry-notices', 'calendar'] });
      toast.success('Status updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update status: ' + error.message);
    }
  });

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const sourceColumn = result.source.droppableId;
    const destColumn = result.destination.droppableId;
    
    if (sourceColumn === destColumn) return;

    const draggedItemId = result.draggableId;
    const item = Object.values(kanbanColumns)
      .flatMap(col => col.items)
      .find(i => i.id === draggedItemId);

    if (!item) return;

    // Map column to status
    const statusMap = {
      pending: 'pending',
      scheduled: 'scheduled',
      in_progress: 'in_progress',
      completed: 'completed'
    };

    updateStatusMutation.mutate({ item, newStatus: statusMap[destColumn] });
  };

  // Get unique assignees for filter
  const assignees = useMemo(() => {
    const emails = new Set();
    inspections.forEach(i => i.inspector_email && emails.add(i.inspector_email));
    workOrders.forEach(wo => {
      const contractor = staff.find(s => s.id === wo.assigned_contractor_id);
      contractor?.email && emails.add(contractor.email);
    });
    return Array.from(emails);
  }, [inspections, workOrders, staff]);

  const handleSelectItem = (item) => {
    setSelectedEvent(item);
    setIsEventDialogOpen(true);
  };

  const handleSetReminder = (item) => {
    setSelectedEvent(item);
    setIsReminderDialogOpen(true);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'low': return 'bg-gray-100 text-gray-800 border-gray-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'inspection': return FileCheck2;
      case 'work_order': return Wrench;
      case 'entry_notice': return FileText;
      default: return Clock;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'inspection': return 'text-blue-400';
      case 'work_order': return 'text-emerald-400';
      case 'entry_notice': return 'text-teal-400';
      default: return 'text-gray-400';
    }
  };

  const clearFilters = () => {
    setFilters({
      propertyId: 'all',
      taskType: 'all',
      assignee: 'all',
      showHistorical: false
    });
  };

  const activeFilterCount = Object.entries(filters).filter(([key, value]) => 
    (key !== 'showHistorical' && value !== 'all') || (key === 'showHistorical' && value === true)
  ).length;

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <Kanban className="w-8 h-8 text-emerald-500" />
              Property Maintenance Calendar
            </h1>
            <p className="text-gray-400">Centralized view of all maintenance activities and schedules</p>
          </div>
          <div className="flex gap-2">
            <div className="flex bg-[#151b23] border-2 border-[#2d3748] rounded-lg p-1">
              <Button
                variant={viewMode === 'kanban' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('kanban')}
                className={viewMode === 'kanban' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'text-gray-400 hover:bg-[#1a2128] hover:text-white'}
              >
                <Kanban className="w-4 h-4 mr-2" />
                Kanban
              </Button>
              <Button
                variant={viewMode === 'calendar' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('calendar')}
                className={viewMode === 'calendar' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'text-gray-400 hover:bg-[#1a2128] hover:text-white'}
              >
                <CalendarIcon className="w-4 h-4 mr-2" />
                Calendar
              </Button>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="border-2 border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/10 font-semibold"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {activeFilterCount > 0 && (
                <Badge className="ml-2 bg-emerald-600 text-white">{activeFilterCount}</Badge>
              )}
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-2 border-blue-500/30 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-semibold mb-1">Inspections</p>
                  <p className="text-2xl font-bold text-blue-400">
                    {kanbanColumns.pending.items.filter(i => i.type === 'inspection').length +
                     kanbanColumns.scheduled.items.filter(i => i.type === 'inspection').length +
                     kanbanColumns.in_progress.items.filter(i => i.type === 'inspection').length}
                  </p>
                </div>
                <FileCheck2 className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-2 border-emerald-500/30 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-semibold mb-1">Work Orders</p>
                  <p className="text-2xl font-bold text-emerald-400">
                    {kanbanColumns.pending.items.filter(i => i.type === 'work_order').length +
                     kanbanColumns.scheduled.items.filter(i => i.type === 'work_order').length +
                     kanbanColumns.in_progress.items.filter(i => i.type === 'work_order').length}
                  </p>
                </div>
                <Wrench className="w-8 h-8 text-emerald-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-2 border-red-500/30 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-semibold mb-1">Critical</p>
                  <p className="text-2xl font-bold text-red-400">
                    {Object.values(kanbanColumns).flatMap(col => col.items).filter(i => i.priority === 'critical').length}
                  </p>
                </div>
                <AlertCircle className="w-8 h-8 text-red-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-2 border-teal-500/30 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-semibold mb-1">Entry Notices</p>
                  <p className="text-2xl font-bold text-teal-400">
                    {Object.values(kanbanColumns).flatMap(col => col.items).filter(i => i.type === 'entry_notice').length}
                  </p>
                </div>
                <FileText className="w-8 h-8 text-teal-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <Card className="bg-[#151b23] border-2 border-emerald-500/30 shadow-lg">
            <CardHeader className="border-b-2 border-[#2d3748]">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg text-white font-bold">Filters</CardTitle>
                {activeFilterCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="text-gray-400 hover:text-white hover:bg-[#1a2128] font-semibold"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Clear All
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-300 mb-2 block">Property</label>
                  <select
                    value={filters.propertyId}
                    onChange={(e) => setFilters({ ...filters, propertyId: e.target.value })}
                    className="w-full px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="all">All Properties</option>
                    {properties.map(p => (
                      <option key={p.id} value={p.id}>{p.address || p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-300 mb-2 block">Task Type</label>
                  <select
                    value={filters.taskType}
                    onChange={(e) => setFilters({ ...filters, taskType: e.target.value })}
                    className="w-full px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="all">All Types</option>
                    <option value="inspection">Inspections</option>
                    <option value="work_order">Work Orders</option>
                    <option value="entry_notice">Entry Notices</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-300 mb-2 block">Assignee</label>
                  <select
                    value={filters.assignee}
                    onChange={(e) => setFilters({ ...filters, assignee: e.target.value })}
                    className="w-full px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="all">All Assignees</option>
                    {assignees.map(email => (
                      <option key={email} value={email}>{email}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-gray-300">Options</p>
                  <div className="flex items-center gap-2 h-10 px-3 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg">
                    <input
                      type="checkbox"
                      checked={filters.showHistorical}
                      onChange={(e) => setFilters({ ...filters, showHistorical: e.target.checked })}
                      className="w-4 h-4 text-emerald-500 bg-[#0a0e14] border-2 border-[#2d3748] rounded focus:ring-emerald-500"
                    />
                    <span className="text-sm text-white font-medium">Show Historical</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Kanban Board */}
        {viewMode === 'kanban' && (
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {Object.values(kanbanColumns).map(column => (
                <Card key={column.id} className="bg-[#151b23] border-2 border-[#2d3748] shadow-lg">
                  <CardHeader className="border-b-2 border-[#2d3748]">
                    <CardTitle className="text-lg font-bold text-white flex items-center justify-between">
                      <span>{column.title}</span>
                      <Badge className="bg-emerald-600 text-white font-bold text-base px-3 py-1">
                        {column.items.length}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <Droppable droppableId={column.id}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`p-3 min-h-[600px] ${
                          snapshot.isDraggingOver ? 'bg-emerald-500/10' : 'bg-[#0a0e14]'
                        } transition-colors`}
                      >
                        <div className="space-y-3">
                          {column.items.map((item, index) => {
                            const TypeIcon = getTypeIcon(item.type);
                            return (
                              <Draggable key={item.id} draggableId={item.id} index={index}>
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    onClick={() => handleSelectItem(item)}
                                    className={`p-4 bg-[#1a2128] border-2 rounded-lg cursor-pointer transition-all hover:shadow-lg ${
                                      snapshot.isDragging ? 'shadow-2xl border-emerald-500 scale-105' : 'border-[#2d3748] hover:border-emerald-500/50'
                                    }`}
                                  >
                                    <div className="flex items-start justify-between mb-2">
                                      <div className="flex items-center gap-2">
                                        <TypeIcon className={`w-5 h-5 ${getTypeColor(item.type).replace('600', '400')}`} />
                                        <Badge className={`${getPriorityColor(item.priority).replace('100', '500/20').replace('800', '400')} border font-bold text-xs`}>
                                          {item.priority}
                                        </Badge>
                                      </div>
                                    </div>
                                    <h4 className="font-bold text-white mb-2 line-clamp-2">{item.title}</h4>
                                    {item.property && (
                                      <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                                        <MapPin className="w-3 h-3" />
                                        <span className="truncate font-medium">{item.property.name || item.property.address}</span>
                                      </div>
                                    )}
                                    {item.date && (() => {
                                      try {
                                        const date = new Date(item.date);
                                        if (isNaN(date.getTime())) return null;
                                        return (
                                          <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                                            <Clock className="w-3 h-3" />
                                            <span className="font-medium">{format(date, 'MMM d, h:mm a')}</span>
                                          </div>
                                        );
                                      } catch (e) {
                                        return null;
                                      }
                                    })()}
                                    {item.assignee && (
                                      <div className="flex items-center gap-2 text-xs text-gray-400">
                                        <User className="w-3 h-3" />
                                        <span className="truncate font-medium">{item.assignee}</span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </Draggable>
                            );
                          })}
                          {provided.placeholder}
                        </div>
                      </div>
                    )}
                  </Droppable>
                </Card>
              ))}
            </div>
          </DragDropContext>
        )}

        {/* Calendar View */}
        {viewMode === 'calendar' && (
          <MaintenanceCalendarView
            inspections={inspections}
            workOrders={workOrders}
            entryNotices={entryNotices}
            properties={properties}
            staff={staff}
            filters={filters}
            onEventSelect={handleSelectItem}
          />
        )}
      </div>

      <MaintenanceEventDialog
        isOpen={isEventDialogOpen}
        onClose={() => setIsEventDialogOpen(false)}
        event={selectedEvent}
        onSetReminder={handleSetReminder}
      />

      <ReminderSetupDialog
        isOpen={isReminderDialogOpen}
        onClose={() => setIsReminderDialogOpen(false)}
        event={selectedEvent}
      />
    </div>
  );
}