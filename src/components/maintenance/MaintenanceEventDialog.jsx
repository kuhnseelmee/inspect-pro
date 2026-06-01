import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MapPin, 
  Calendar, 
  User, 
  Clock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Bell,
  ExternalLink,
  DollarSign,
  FileText
} from 'lucide-react';
import { format } from 'date-fns';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function MaintenanceEventDialog({ isOpen, onClose, event, onSetReminder }) {
  if (!event) return null;

  const statusConfig = {
    scheduled: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    in_progress: { icon: AlertCircle, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    completed: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
    approved: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    pending: { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    reported: { icon: AlertCircle, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  };

  const config = statusConfig[event.status] || statusConfig.scheduled;
  const StatusIcon = config.icon;

  const priorityColors = {
    critical: 'bg-red-500/20 text-red-500',
    high: 'bg-amber-500/20 text-amber-500',
    medium: 'bg-emerald-500/20 text-emerald-500',
    low: 'bg-gray-500/20 text-gray-500'
  };

  const getViewLink = () => {
    switch (event.type) {
      case 'inspection':
        return event.status === 'completed' || event.status === 'reviewed' || event.status === 'approved'
          ? createPageUrl(`InspectionReport?id=${event.data.id}`)
          : createPageUrl(`InspectionPerform?id=${event.data.id}`);
      case 'work_order':
        return createPageUrl(`WorkOrderDetails?id=${event.data.id}`);
      default:
        return null;
    }
  };

  const viewLink = getViewLink();

  return (
    <MobileDialog
      isOpen={isOpen}
      onClose={onClose}
      title={event.type === 'inspection' ? 'Inspection Details' : 
             event.type === 'work_order' ? 'Work Order Details' :
             event.type === 'maintenance' ? 'Maintenance Log' : 'Repair Report'}
    >
      <div className="space-y-6">
        {/* Status and Priority */}
        <div className="flex flex-wrap gap-2">
          <Badge className={`${config.bg} ${config.color}`}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {event.status ? String(event.status).replace('_', ' ') : 'Unknown'}
          </Badge>
          {event.priority && (
            <Badge className={priorityColors[event.priority]}>
              {event.priority} priority
            </Badge>
          )}
          {event.isRecurring && (
            <Badge className="bg-purple-500/20 text-purple-500">
              Recurring
            </Badge>
          )}
          {event.isHistorical && (
            <Badge className="bg-gray-500/20 text-gray-500">
              Historical
            </Badge>
          )}
        </div>

        {/* Title */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-2">{event.title}</h3>
          {event.data.description && (
            <p className="text-sm text-gray-400">{event.data.description}</p>
          )}
        </div>

        {/* Details Grid */}
        <div className="space-y-3">
          {/* Property */}
          {event.property && (
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-500 mb-1">Property</p>
                <p className="text-sm text-white">{event.property.address || event.property.name}</p>
              </div>
            </div>
          )}

          {/* Date/Time */}
          {event.date && (() => {
            try {
              const startDate = new Date(event.date);
              if (isNaN(startDate.getTime())) return null;
              return (
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Scheduled</p>
                    <p className="text-sm text-white">
                      {format(startDate, 'MMMM d, yyyy • h:mm a')}
                    </p>
                  </div>
                </div>
              );
            } catch (e) {
              return null;
            }
          })()}

          {/* Assignee */}
          {(event.data.inspector_email || event.contractor) && (
            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-purple-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-500 mb-1">Assigned To</p>
                <p className="text-sm text-white">
                  {event.data.inspector_email || event.contractor?.staff_name || event.contractor?.email}
                </p>
              </div>
            </div>
          )}

          {/* Cost (for work orders and maintenance) */}
          {(event.data.estimated_cost || event.data.cost) && (
            <div className="flex items-start gap-3">
              <DollarSign className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-500 mb-1">Cost</p>
                <p className="text-sm text-white">
                  ${(event.data.estimated_cost || event.data.cost).toLocaleString()}
                  {event.data.estimated_cost && ' (estimated)'}
                </p>
              </div>
            </div>
          )}

          {/* Additional Info for Maintenance Logs */}
          {event.type === 'maintenance' && event.data.action_type && (
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-500 mb-1">Action Type</p>
                <p className="text-sm text-white">{event.data.action_type.replace('_', ' ')}</p>
                {event.data.performed_by && (
                  <p className="text-xs text-gray-400 mt-1">By: {event.data.performed_by}</p>
                )}
              </div>
            </div>
          )}

          {/* Additional Info for Repair Reports */}
          {event.type === 'repair' && event.data.reported_to && (
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-pink-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-gray-500 mb-1">Reported To</p>
                <p className="text-sm text-white">{event.data.reported_to}</p>
                {event.data.method_of_report && (
                  <p className="text-xs text-gray-400 mt-1">Via: {event.data.method_of_report}</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Notes */}
        {(event.data.notes || event.data.inspector_notes) && (
          <div className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
            <p className="text-xs text-gray-500 mb-2">Notes</p>
            <p className="text-sm text-gray-300">{event.data.notes || event.data.inspector_notes}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-4">
          {!event.isHistorical && (
            <Button
              onClick={() => onSetReminder(event)}
              variant="outline"
              className="flex-1 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
            >
              <Bell className="w-4 h-4 mr-2" />
              Set Reminder
            </Button>
          )}
          {viewLink && (
            <Link to={viewLink} className="flex-1">
              <Button className="w-full bg-emerald-500 hover:bg-emerald-600">
                <ExternalLink className="w-4 h-4 mr-2" />
                View Details
              </Button>
            </Link>
          )}
        </div>
      </div>
    </MobileDialog>
  );
}