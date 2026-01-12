import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Clock, XCircle, Loader2 } from 'lucide-react';

export default function EventProcessingStats() {
  const { data: events = [] } = useQuery({
    queryKey: ['entity-change-events'],
    queryFn: () => dataClient.entities.EntityChangeEvent.list('-created_date', 50),
    refetchInterval: 30000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const stats = {
    pending: events.filter(e => e.processing_status === 'pending').length,
    processing: events.filter(e => e.processing_status === 'processing').length,
    completed: events.filter(e => e.processing_status === 'completed').length,
    skipped: events.filter(e => e.processing_status === 'skipped').length
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-3">
        <div className="p-3 bg-[#1a2128] rounded-lg text-center">
          <p className="text-xs text-gray-400 mb-1">Pending</p>
          <p className="text-2xl font-bold text-amber-400">{stats.pending}</p>
        </div>
        <div className="p-3 bg-[#1a2128] rounded-lg text-center">
          <p className="text-xs text-gray-400 mb-1">Processing</p>
          <p className="text-2xl font-bold text-blue-400">{stats.processing}</p>
        </div>
        <div className="p-3 bg-[#1a2128] rounded-lg text-center">
          <p className="text-xs text-gray-400 mb-1">Completed</p>
          <p className="text-2xl font-bold text-emerald-400">{stats.completed}</p>
        </div>
        <div className="p-3 bg-[#1a2128] rounded-lg text-center">
          <p className="text-xs text-gray-400 mb-1">Skipped</p>
          <p className="text-2xl font-bold text-gray-400">{stats.skipped}</p>
        </div>
      </div>

      <div className="space-y-1">
        {events.slice(0, 5).map(event => (
          <div key={event.id} className="flex items-center justify-between p-2 bg-[#1a2128] rounded text-xs">
            <div className="flex items-center gap-2">
              {event.processing_status === 'completed' && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
              {event.processing_status === 'pending' && <Clock className="w-3 h-3 text-amber-500" />}
              {event.processing_status === 'skipped' && <XCircle className="w-3 h-3 text-gray-500" />}
              <span className="text-gray-300">{event.entity_type}</span>
              <Badge variant="outline" className="border-[#2d3748] text-gray-500 text-xs">
                {event.change_type}
              </Badge>
            </div>
            <span className="text-gray-500">
              {event.triggered_modules?.length || 0} modules
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}