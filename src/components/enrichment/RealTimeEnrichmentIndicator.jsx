import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Badge } from '@/components/ui/badge';
import { Activity, Loader2, Clock } from 'lucide-react';

export default function RealTimeEnrichmentIndicator() {
  const { data: activePipelines = [] } = useQuery({
    queryKey: ['active-pipelines'],
    queryFn: async () => {
      const pipelines = await dataClient.entities.EnrichmentPipeline.filter({});
      return pipelines.filter(p => !['completed', 'failed'].includes(p.status));
    },
    refetchInterval: 30000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  if (activePipelines.length === 0) {
    return null;
  }

  const status = activePipelines[0].status;
  const count = activePipelines.length;

  const getStatusConfig = () => {
    switch (status) {
      case 'queued':
        return { icon: Clock, color: 'bg-gray-500/20 text-gray-400', label: 'Queued' };
      case 'extracting':
      case 'linking':
      case 'enriching':
        return { icon: Loader2, color: 'bg-blue-500/20 text-blue-400', label: 'Processing', spin: true };
      default:
        return { icon: Activity, color: 'bg-purple-500/20 text-purple-400', label: 'Active' };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div className="fixed bottom-4 right-4 z-50 md:bottom-auto md:top-4 md:right-4">
      <Badge className={`${config.color} flex items-center gap-2 px-3 py-2 shadow-lg`}>
        <Icon className={`w-4 h-4 ${config.spin ? 'animate-spin' : ''}`} />
        <span className="text-sm font-medium">
          {count} {count === 1 ? 'document' : 'documents'} {config.label.toLowerCase()}
        </span>
      </Badge>
    </div>
  );
}