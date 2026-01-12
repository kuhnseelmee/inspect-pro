import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Play, Settings } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Phase 3: Manual controls for testing event-driven enrichment
 */
export default function EventTriggerControls({ entityType, entityId }) {
  const triggerEventMutation = useMutation({
    mutationFn: async () => {
      const result = await dataClient.functions.invoke('eventDrivenEnrichment', {
        entity_type: entityType,
        entity_id: entityId,
        change_type: 'updated',
        changed_fields: ['manual_trigger']
      });
      return result.data;
    },
    onSuccess: (data) => {
      if (data.modules_triggered > 0) {
        toast.success(`${data.modules_triggered} enrichment modules triggered`);
        if (data.results) {
          const successful = data.results.filter(r => r.success).length;
          const failed = data.results.filter(r => !r.success).length;
          if (failed > 0) {
            toast.warning(`${successful} succeeded, ${failed} failed`);
          }
        }
      } else {
        toast.info('No enrichment modules triggered for this update');
      }
    },
    onError: (error) => {
      toast.error('Event trigger failed: ' + error.message);
    }
  });

  const consistencyCheckMutation = useMutation({
    mutationFn: async () => {
      const result = await dataClient.functions.invoke('crossEntityConsistencyChecker', {
        participant_id: entityId
      });
      return result.data;
    },
    onSuccess: (data) => {
      if (data.inconsistencies_found > 0) {
        toast.warning(`Found ${data.inconsistencies_found} inconsistencies. ${data.auto_corrected > 0 ? `Auto-corrected ${data.auto_corrected}.` : ''} ${data.tasks_created > 0 ? `Created ${data.tasks_created} review tasks.` : ''}`);
      } else {
        toast.success(`All data consistent. Quality score: ${Math.round(data.overall_consistency_score * 100)}%`);
      }
    },
    onError: (error) => {
      toast.error('Consistency check failed: ' + error.message);
    }
  });

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <CardTitle className="text-white text-sm flex items-center gap-2">
          <Zap className="w-4 h-4 text-indigo-500" />
          Real-Time Enrichment
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-2">
        <Button
          size="sm"
          onClick={() => triggerEventMutation.mutate()}
          disabled={triggerEventMutation.isPending}
          className="w-full bg-indigo-500 hover:bg-indigo-600"
        >
          <Play className="w-3 h-3 mr-2" />
          Trigger Event Enrichment
        </Button>
        
        {entityType === 'Participant' && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => consistencyCheckMutation.mutate()}
            disabled={consistencyCheckMutation.isPending}
            className="w-full border-[#2d3748] text-gray-300"
          >
            <Settings className="w-3 h-3 mr-2" />
            Check Consistency
          </Button>
        )}
      </CardContent>
    </Card>
  );
}