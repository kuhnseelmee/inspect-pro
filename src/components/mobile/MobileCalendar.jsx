import React, { useState, useMemo } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ChevronLeft, 
  ChevronRight,
  Calendar as CalendarIcon,
  MapPin,
  Clock,
  User,
  Wrench,
  FileCheck2
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function MobileCalendar({ 
  selectedContractor = 'all',
  selectedProperty = 'all',
  showWorkOrders = true,
  showInspections = true
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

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

  // Get events for display
  const events = useMemo(() => {
    const events = [];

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

        events.push({
          id: wo.id,
          type: 'work_order',
          title: wo.title,
          date: new Date(wo.scheduled_date),
          data: wo,
          contractor,
          property,
          priority: wo.priority,
          status: wo.contractor_acceptance_status,
          isRecurring: wo.is_recurring
        });
      });
    }

    if (showInspections) {
      const filteredInsp = inspections.filter(i => {
        if (!i.scheduled_date) return false;
        if (['completed', 'reviewed', 'approved'].includes(i.status)) return false;
        if (selectedProperty !== 'all' && i.property_id !== selectedProperty) return false;
        return true;
      });

      filteredInsp.forEach(inspection => {
        const property = properties.find(p => p.id === inspection.property_id);

        events.push({
          id: inspection.id,
          type: 'inspection',
          title: `${inspection.inspection_type} Inspection`,
          date: new Date(inspection.scheduled_date),
          data: inspection,
          property,
          inspector: inspection.inspector_email,
          isRecurring: inspection.is_recurring
        });
      });
    }

    return events;
  }, [workOrders, inspections, properties, contractors, selectedContractor, selectedProperty, showWorkOrders, showInspections]);

  // Get days in current month
  const monthDays = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });

  // Get events for a specific day
  const getEventsForDay = (day) => {
    return events.filter(event => isSameDay(event.date, day));
  };

  // Get events for selected date
  const selectedDateEvents = selectedDate ? getEventsForDay(selectedDate) : [];

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handleToday = () => {
    setCurrentMonth(new Date());
    setSelectedDate(new Date());
  };

  // Swipe gesture handling
  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      handleNextMonth();
    } else if (isRightSwipe) {
      handlePrevMonth();
    }
  };

  return (
    <div className="space-y-4">
      {/* Month Navigation */}
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrevMonth}
              className="text-gray-400 hover:text-white h-9 w-9"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            
            <div className="text-center">
              <h2 className="text-lg font-semibold text-white">
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleNextMonth}
              className="text-gray-400 hover:text-white h-9 w-9"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleToday}
            className="w-full mt-2 border-[#2d3748] text-gray-300"
          >
            Today
          </Button>
        </CardHeader>

        {/* Calendar Grid */}
        <CardContent 
          className="px-2 pb-4"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
              <div key={idx} className="text-center text-xs text-gray-500 font-medium py-2">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {monthDays.map((day) => {
              const dayEvents = getEventsForDay(day);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const isCurrentDay = isToday(day);
              
              return (
                <button
                  key={day.toString()}
                  onClick={() => setSelectedDate(day)}
                  className={`
                    aspect-square rounded-lg p-1 text-sm relative transition-colors
                    ${isSelected 
                      ? 'bg-emerald-500 text-white' 
                      : isCurrentDay
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'text-gray-300 hover:bg-[#1a2128]'
                    }
                  `}
                >
                  <span className="block">{format(day, 'd')}</span>
                  {dayEvents.length > 0 && (
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                      {dayEvents.slice(0, 3).map((_, idx) => (
                        <div 
                          key={idx} 
                          className={`w-1 h-1 rounded-full ${
                            isSelected ? 'bg-white' : 'bg-emerald-500'
                          }`} 
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected Day Events */}
      {selectedDate && (
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="pb-3">
            <CardTitle className="text-white text-base flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-emerald-500" />
              {format(selectedDate, 'EEEE, MMMM d')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {selectedDateEvents.length === 0 ? (
              <p className="text-center text-gray-500 py-8 text-sm">No events scheduled</p>
            ) : (
              selectedDateEvents.map((event) => (
                <Link
                  key={event.id}
                  to={createPageUrl(
                    event.type === 'work_order'
                      ? `WorkOrderDetails?id=${event.id}`
                      : `InspectionReport?id=${event.id}`
                  )}
                >
                  <div className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748] active:bg-[#20262f] transition-colors">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${
                        event.type === 'inspection' 
                          ? 'bg-purple-500/10' 
                          : event.priority === 'critical'
                          ? 'bg-red-500/10'
                          : event.priority === 'high'
                          ? 'bg-orange-500/10'
                          : 'bg-blue-500/10'
                      }`}>
                        {event.type === 'inspection' ? (
                          <FileCheck2 className="w-4 h-4 text-purple-500" />
                        ) : (
                          <Wrench className="w-4 h-4 text-blue-500" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className="font-medium text-white text-sm truncate">{event.title}</h4>
                          {event.isRecurring && (
                            <Badge className="bg-cyan-500/20 text-cyan-500 text-xs shrink-0">
                              Recurring
                            </Badge>
                          )}
                        </div>
                        
                        <div className="space-y-1 text-xs text-gray-400">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{format(event.date, 'h:mm a')}</span>
                          </div>
                          {event.property && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span className="truncate">{event.property.address}</span>
                            </div>
                          )}
                          {event.type === 'work_order' && event.contractor && (
                            <div className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              <span className="truncate">{event.contractor.staff_name}</span>
                            </div>
                          )}
                        </div>

                        {event.type === 'work_order' && (
                          <div className="flex gap-2 mt-2">
                            <Badge className={
                              event.priority === 'critical' ? 'bg-red-500/20 text-red-500 text-xs' :
                              event.priority === 'high' ? 'bg-orange-500/20 text-orange-500 text-xs' :
                              'bg-blue-500/20 text-blue-500 text-xs'
                            }>
                              {event.priority}
                            </Badge>
                            {event.status && (
                              <Badge className={
                                event.status === 'accepted' ? 'bg-green-500/20 text-green-500 text-xs' :
                                event.status === 'declined' ? 'bg-red-500/20 text-red-500 text-xs' :
                                'bg-amber-500/20 text-amber-500 text-xs'
                              }>
                                {event.status}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}