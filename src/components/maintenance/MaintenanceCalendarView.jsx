import React, { useMemo } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { FileCheck2, Wrench, FileText, AlertCircle } from 'lucide-react';

const localizer = momentLocalizer(moment);

/**
 * Calendar view for maintenance activities
 * Shows inspections, work orders, and entry notices
 */
export default function MaintenanceCalendarView({ 
  inspections = [], 
  workOrders = [], 
  entryNotices = [],
  properties = [],
  staff = [],
  filters = {},
  onEventSelect 
}) {
  
  const events = useMemo(() => {
    const allEvents = [];

    // Add inspections
    inspections.forEach(inspection => {
      // Apply filters
      if (filters.propertyId && filters.propertyId !== 'all' && inspection.property_id !== filters.propertyId) return;
      if (filters.taskType && filters.taskType !== 'all' && filters.taskType !== 'inspection') return;
      const property = properties.find(p => p.id === inspection.property_id);
      if (inspection.scheduled_date) {
        allEvents.push({
          id: `inspection-${inspection.id}`,
          title: `Inspection: ${property?.name || property?.address || 'Unknown'}`,
          start: new Date(inspection.scheduled_date),
          end: new Date(inspection.scheduled_date),
          type: 'inspection',
          priority: 'medium',
          status: inspection.status,
          data: inspection,
          property,
          resource: {
            type: 'inspection',
            entityId: inspection.id,
            data: inspection,
            property
          }
        });
      }
    });

    // Add work orders
    workOrders.forEach(wo => {
      // Apply filters
      if (filters.propertyId && filters.propertyId !== 'all' && wo.property_id !== filters.propertyId) return;
      if (filters.taskType && filters.taskType !== 'all' && filters.taskType !== 'work_order') return;
      
      const property = properties.find(p => p.id === wo.property_id);
      const contractor = staff.find(s => s.id === wo.assigned_contractor_id);
      if (wo.scheduled_date) {
        const startDate = new Date(wo.scheduled_date);
        const endDate = wo.scheduled_end_date ? new Date(wo.scheduled_end_date) : new Date(wo.scheduled_date);
        
        allEvents.push({
          id: `work-order-${wo.id}`,
          title: `${wo.title} (${property?.name || 'Property'})`,
          start: startDate,
          end: endDate,
          type: 'work_order',
          priority: wo.priority,
          status: wo.status,
          data: wo,
          property,
          contractor,
          resource: {
            type: 'work_order',
            entityId: wo.id,
            data: wo,
            property,
            contractor
          }
        });
      }
    });

    // Add entry notices
    entryNotices.forEach(notice => {
      // Apply filters
      if (filters.propertyId && filters.propertyId !== 'all' && notice.property_id !== filters.propertyId) return;
      if (filters.taskType && filters.taskType !== 'all' && filters.taskType !== 'entry_notice') return;
      
      const property = properties.find(p => p.id === notice.property_id);
      if (notice.entry_datetime_utc) {
        allEvents.push({
          id: `entry-notice-${notice.id}`,
          title: `Entry: ${property?.name || 'Property'}`,
          start: new Date(notice.entry_datetime_utc),
          end: new Date(notice.entry_datetime_utc),
          type: 'entry_notice',
          priority: notice.notice_compliant === false ? 'high' : 'medium',
          status: notice.status,
          data: notice,
          property,
          resource: {
            type: 'entry_notice',
            entityId: notice.id,
            data: notice,
            property,
            complianceStatus: notice.notice_compliant
          }
        });
      }
    });

    return allEvents;
  }, [inspections, workOrders, entryNotices, properties, staff, filters]);

  const eventStyleGetter = (event) => {
    let backgroundColor = '#3b82f6'; // blue
    
    switch (event.type) {
      case 'inspection':
        backgroundColor = '#3b82f6'; // blue
        break;
      case 'work_order':
        switch (event.priority) {
          case 'critical':
            backgroundColor = '#ef4444'; // red
            break;
          case 'high':
            backgroundColor = '#f97316'; // orange
            break;
          case 'medium':
            backgroundColor = '#10b981'; // emerald
            break;
          case 'low':
            backgroundColor = '#6b7280'; // gray
            break;
          default:
            backgroundColor = '#10b981';
        }
        break;
      case 'entry_notice':
        backgroundColor = event.priority === 'high' ? '#f59e0b' : '#14b8a6'; // amber or teal
        break;
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '8px',
        opacity: event.status === 'completed' ? 0.7 : 1,
        border: event.status === 'in_progress' ? '3px solid white' : 'none',
        padding: '4px 8px',
        fontSize: '13px',
        fontWeight: '700'
      }
    };
  };

  const CustomEvent = ({ event }) => {
    const Icon = event.type === 'inspection' ? FileCheck2 : 
                 event.type === 'work_order' ? Wrench : FileText;
    
    return (
      <div className="flex items-center gap-1">
        <Icon className="w-3 h-3 shrink-0" />
        <span className="truncate text-xs">{event.title}</span>
        {event.priority === 'critical' && <AlertCircle className="w-3 h-3 shrink-0" />}
      </div>
    );
  };

  return (
    <div className="h-[700px] bg-white rounded-lg p-4">
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: '100%' }}
        onSelectEvent={(event) => onEventSelect(event.resource)}
        eventPropGetter={eventStyleGetter}
        components={{
          event: CustomEvent
        }}
        views={['month', 'week', 'day', 'agenda']}
        defaultView="month"
        popup
        showMultiDayTimes
      />
    </div>
  );
}