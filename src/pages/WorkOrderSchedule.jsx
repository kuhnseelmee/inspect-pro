import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { isAdmin } from '@/components/utils/permissions';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { AlertCircle, Plus, Filter, Loader2 } from 'lucide-react';
import MaintenanceCalendar from '@/components/maintenance/MaintenanceCalendar';
import MobileCalendar from '@/components/mobile/MobileCalendar';
import { useMobileDetect } from '@/components/mobile/useMobileDetect';

export default function WorkOrderSchedule() {
  const queryClient = useQueryClient();
  const { user, loading } = useAuth();
  const [selectedContractor, setSelectedContractor] = useState('all');
  const [selectedProperty, setSelectedProperty] = useState('all');
  const [showWorkOrders, setShowWorkOrders] = useState(true);
  const [showInspections, setShowInspections] = useState(true);
  const { isMobile } = useMobileDetect();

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

  const { data: contractors = [] } = useQuery({
    queryKey: ['contractors'],
    queryFn: () => dataClient.entities.Staff.filter({ emp_basis: 'contractor' }),
    initialData: []
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  const unscheduledWorkOrders = workOrders.filter(wo =>
    ['approved', 'scheduled'].includes(wo.status) &&
    (!wo.scheduled_date || !wo.assigned_contractor_id)
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-4">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  if (!isAdmin(user)) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-4">
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Access Denied</h2>
            <p className="text-gray-400">Admin access required</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Maintenance Schedule</h1>
            <p className="text-gray-400">Visual calendar for work orders and inspections</p>
          </div>
          <div className="flex gap-2">
            <Select value={selectedContractor} onValueChange={setSelectedContractor}>
              <SelectTrigger className="w-48 bg-[#151b23] border-[#2d3748] text-white">
                <SelectValue placeholder="All Contractors" />
              </SelectTrigger>
              <SelectContent className="bg-[#151b23] border-[#2d3748]">
                <SelectItem value="all">All Contractors</SelectItem>
                {contractors.filter(c => c.status === 'active').map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.staff_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedProperty} onValueChange={setSelectedProperty}>
              <SelectTrigger className="w-48 bg-[#151b23] border-[#2d3748] text-white">
                <SelectValue placeholder="All Properties" />
              </SelectTrigger>
              <SelectContent className="bg-[#151b23] border-[#2d3748]">
                <SelectItem value="all">All Properties</SelectItem>
                {properties.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.name || p.address}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Filters & Legend */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="show-work-orders"
                    checked={showWorkOrders}
                    onCheckedChange={setShowWorkOrders}
                  />
                  <label htmlFor="show-work-orders" className="text-sm text-gray-300 cursor-pointer">
                    Work Orders
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="show-inspections"
                    checked={showInspections}
                    onCheckedChange={setShowInspections}
                  />
                  <label htmlFor="show-inspections" className="text-sm text-gray-300 cursor-pointer">
                    Inspections
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded" />
                  <span className="text-gray-300">Inspection</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded" />
                  <span className="text-gray-300">Critical</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded" />
                  <span className="text-gray-300">Accepted</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-amber-500 rounded" />
                  <span className="text-gray-300">Pending</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 border-2 border-cyan-500 border-dashed rounded" />
                  <span className="text-gray-300">Recurring</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2">
            {isMobile ? (
              <MobileCalendar
                selectedContractor={selectedContractor}
                selectedProperty={selectedProperty}
                showWorkOrders={showWorkOrders}
                showInspections={showInspections}
              />
            ) : (
              <MaintenanceCalendar
                selectedContractor={selectedContractor}
                selectedProperty={selectedProperty}
                showWorkOrders={showWorkOrders}
                showInspections={showInspections}
              />
            )}
          </div>

          {/* Unscheduled Work Orders */}
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Unscheduled ({unscheduledWorkOrders.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="max-h-[700px] overflow-y-auto space-y-2">
              {unscheduledWorkOrders.map(wo => {
                const property = properties.find(p => p.id === wo.property_id);
                return (
                  <div key={wo.id} className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                    <h4 className="font-medium text-white text-sm mb-1">{wo.title}</h4>
                    <p className="text-xs text-gray-400 mb-2">{property?.address}</p>
                    <Badge className={
                      wo.priority === 'critical' ? 'bg-red-500/20 text-red-500' :
                        wo.priority === 'high' ? 'bg-orange-500/20 text-orange-500' :
                          'bg-blue-500/20 text-blue-500'
                    }>
                      {wo.priority}
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}