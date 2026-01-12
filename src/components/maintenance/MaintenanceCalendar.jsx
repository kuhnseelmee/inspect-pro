import React, { useState, useMemo, useCallback } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Calendar, momentLocalizer, Views } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  User, 
  Clock, 
  MapPin, 
  AlertCircle, 
  CheckCircle2,
  Wrench,
  FileCheck2,
  ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

const localizer = momentLocalizer(moment);

export default function MaintenanceCalendar({ 
  selectedContractor = 'all',
  selectedProperty = 'all',
  showWorkOrders = true,
  showInspections = true,
  onEventClick
}) {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: moment().subtract(1, 'month').toDate(),
    end: moment().add(3, 'months').toDate()
  });

  const { data: workOrders = [] } = useQuery({
    queryKey: ['workOrders'],
    queryFn: () => dataClient.entities.WorkOrder.list('-created_date'),
    initialData: []
  });

  const { data: inspections = [] } = useQuery({
    queryKey: ['inspections'],
    queryFn: () => dataClient.entities.Inspection.list('-scheduled_date'),
    initialData: []
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const { data: contractors = [] } = useQuery({
    queryKey: ['contractors'],
    queryFn: () => dataClient.entities.Staff.filter({ emp_basis: 'contractor' }),
    initialData: []
  });

  // Convert work orders and inspections to calendar events
  const events = useMemo(() => {
    const events = [];

    // Work Order Events
    if (showWorkOrders) {
      const filteredWO = workOrders.filter(wo => {
        if (!wo.scheduled_date) return false;
        if (!wo.assigned_contractor_id) return false;
        if (selectedContractor !== 'all' && wo.assigned_contractor_id !== selectedContractor) return false;
        if (selectedProperty !== 'all' && wo.property_id !== selectedProperty) return false;
        return true;
      });

      filteredWO.forEach(wo => {
        const contractor = contractors.find(c => c.id === wo.assigned_contractor_id);
        const property = properties.find(p => p.id === wo.property_id);
        const endDate = wo.scheduled_end_date 
          ? new Date(wo.scheduled_end_date)
          : new Date(new Date(wo.scheduled_date).getTime() + (wo.estimated_duration_hours || 2) * 60 * 60 * 1000);

        events.push({
          id: wo.id,
          title: wo.title,
          start: new Date(wo.scheduled_date),
          end: endDate,
          resource: {
            type: 'work_order',
            data: wo,
            contractor,
            property,
            status: wo.contractor_acceptance_status,
            priority: wo.priority,
            isRecurring: wo.is_recurring
          }
        });
      });
    }

    // Inspection Events
    if (showInspections) {
      const filteredInsp = inspections.filter(i => {
        if (!i.scheduled_date) return false;
        if (['completed', 'reviewed', 'approved'].includes(i.status)) return false;
        if (selectedProperty !== 'all' && i.property_id !== selectedProperty) return false;
        return true;
      });

      filteredInsp.forEach(inspection => {
        const property = properties.find(p => p.id === inspection.property_id);
        const endDate = new Date(new Date(inspection.scheduled_date).getTime() + (inspection.estimated_duration_hours || 2) * 60 * 60 * 1000);

        events.push({
          id: inspection.id,
          title: `${inspection.inspection_type} Inspection`,
          start: new Date(inspection.scheduled_date),
          end: endDate,
          resource: {
            type: 'inspection',
            data: inspection,
            property,
            inspector: inspection.inspector_email,
            isRecurring: inspection.is_recurring
          }
        });
      });
    }

    return events;
  }, [workOrders, inspections, properties, contractors, selectedContractor, selectedProperty, showWorkOrders, showInspections]);

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setShowDialog(true);
    if (onEventClick) {
      onEventClick(event);
    }
  };

  const eventStyleGetter = useCallback((event) => {
    let backgroundColor = '#3b82f6';
    let borderColor = '#2563eb';

    if (event.resource.type === 'inspection') {
      backgroundColor = '#8b5cf6';
      borderColor = '#7c3aed';
    } else {
      // Work order coloring by acceptance status
      const status = event.resource.status;
      const priority = event.resource.priority;

      if (priority === 'critical') {
        backgroundColor = '#dc2626';
        borderColor = '#b91c1c';
      } else if (priority === 'high') {
        backgroundColor = '#ea580c';
        borderColor = '#c2410c';
      } else if (status === 'accepted') {
        backgroundColor = '#10b981';
        borderColor = '#059669';
      } else if (status === 'declined') {
        backgroundColor = '#ef4444';
        borderColor = '#dc2626';
      } else if (status === 'pending') {
        backgroundColor = '#f59e0b';
        borderColor = '#d97706';
      }
    }

    return {
      style: {
        backgroundColor,
        borderColor,
        borderWidth: '2px',
        borderStyle: event.resource.isRecurring ? 'dashed' : 'solid',
        borderRadius: '4px',
        opacity: 0.9,
        color: 'white',
        fontSize: '13px',
        padding: '2px 4px'
      }
    };
  }, []);

  const handleRangeChange = (range) => {
    if (Array.isArray(range)) {
      setDateRange({
        start: range[0],
        end: range[range.length - 1]
      });
    } else if (range.start && range.end) {
      setDateRange(range);
    }
  };

  return (
    <>
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardContent className="p-6">
          <div style={{ height: '700px' }}>
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              onSelectEvent={handleSelectEvent}
              onRangeChange={handleRangeChange}
              defaultView={Views.MONTH}
              views={[Views.MONTH, Views.WEEK, Views.DAY, Views.AGENDA]}
              eventPropGetter={eventStyleGetter}
              style={{ 
                height: '100%',
                backgroundColor: '#0a0e14',
                color: '#fff'
              }}
              popup
            />
          </div>
        </CardContent>
      </Card>

      {/* Event Details Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="bg-[#151b23] border-[#2d3748] text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedEvent?.resource.type === 'work_order' ? (
                <Wrench className="w-5 h-5 text-emerald-500" />
              ) : (
                <FileCheck2 className="w-5 h-5 text-purple-500" />
              )}
              {selectedEvent?.resource.type === 'work_order' ? 'Work Order' : 'Inspection'}
            </DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg mb-2">{selectedEvent.title}</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedEvent.resource.type === 'inspection' ? (
                    <Badge className="bg-purple-500/20 text-purple-500">
                      {selectedEvent.resource.data.inspection_type} Inspection
                    </Badge>
                  ) : (
                    <>
                      <Badge className={
                        selectedEvent.resource.status === 'accepted' ? 'bg-green-500/20 text-green-500' :
                        selectedEvent.resource.status === 'declined' ? 'bg-red-500/20 text-red-500' :
                        'bg-amber-500/20 text-amber-500'
                      }>
                        {selectedEvent.resource.status === 'accepted' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                        {selectedEvent.resource.status === 'declined' && <AlertCircle className="w-3 h-3 mr-1" />}
                        {selectedEvent.resource.status}
                      </Badge>
                      <Badge className={
                        selectedEvent.resource.priority === 'critical' ? 'bg-red-500/20 text-red-500' :
                        selectedEvent.resource.priority === 'high' ? 'bg-orange-500/20 text-orange-500' :
                        'bg-blue-500/20 text-blue-500'
                      }>
                        {selectedEvent.resource.priority}
                      </Badge>
                    </>
                  )}
                  {selectedEvent.resource.isRecurring && (
                    <Badge className="bg-cyan-500/20 text-cyan-500 border-cyan-500/30 border-dashed">
                      Recurring
                    </Badge>
                  )}
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-300">
                {selectedEvent.resource.type === 'work_order' && selectedEvent.resource.contractor && (
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-emerald-500" />
                    <span>{selectedEvent.resource.contractor.staff_name}</span>
                  </div>
                )}
                {selectedEvent.resource.type === 'inspection' && (
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-purple-500" />
                    <span>Inspector: {selectedEvent.resource.inspector}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-500" />
                  <span>{selectedEvent.resource.property?.address || 'Unknown property'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>
                    {moment(selectedEvent.start).format('MMM D, YYYY h:mm A')} - {moment(selectedEvent.end).format('h:mm A')}
                  </span>
                </div>
              </div>

              <Link 
                to={createPageUrl(
                  selectedEvent.resource.type === 'work_order'
                    ? `WorkOrderDetails?id=${selectedEvent.id}`
                    : `InspectionReport?id=${selectedEvent.id}`
                )}
                onClick={() => setShowDialog(false)}
              >
                <Button className="w-full bg-emerald-500 hover:bg-emerald-600">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Full Details
                </Button>
              </Link>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}