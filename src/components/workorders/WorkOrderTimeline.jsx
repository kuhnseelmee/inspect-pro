import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function WorkOrderTimeline({ workOrder }) {
  const statusHistory = workOrder.status_history || [];

  const statusConfig = {
    draft: { color: 'text-gray-500', bg: 'bg-gray-500/10', label: 'Draft Created' },
    pending_quotes: { color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Quotes Requested' },
    quotes_received: { color: 'text-purple-500', bg: 'bg-purple-500/10', label: 'Quotes Received' },
    approved: { color: 'text-emerald-500', bg: 'bg-emerald-500/10', label: 'Approved' },
    scheduled: { color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Scheduled' },
    in_progress: { color: 'text-amber-500', bg: 'bg-amber-500/10', label: 'In Progress' },
    completed: { color: 'text-green-500', bg: 'bg-green-500/10', label: 'Completed' },
    cancelled: { color: 'text-red-500', bg: 'bg-red-500/10', label: 'Cancelled' }
  };

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <CardTitle className="text-lg text-white">Status Timeline</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {statusHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No status changes recorded</p>
          </div>
        ) : (
          <div className="space-y-4">
            {statusHistory.map((entry, idx) => {
              const config = statusConfig[entry.status] || statusConfig.draft;
              return (
                <div key={idx} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`p-2 rounded-full ${config.bg}`}>
                      <CheckCircle2 className={`w-4 h-4 ${config.color}`} />
                    </div>
                    {idx < statusHistory.length - 1 && (
                      <div className="w-0.5 h-8 bg-[#2d3748]" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={`${config.bg} ${config.color} text-xs`}>
                        {config.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500">
                      {format(new Date(entry.changed_at), 'MMM d, yyyy • h:mm a')}
                    </p>
                    {entry.changed_by && (
                      <p className="text-xs text-gray-400 mt-1">by {entry.changed_by}</p>
                    )}
                    {entry.note && (
                      <p className="text-sm text-gray-300 mt-2">{entry.note}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}