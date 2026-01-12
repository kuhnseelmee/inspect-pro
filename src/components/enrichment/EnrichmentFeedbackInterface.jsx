import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, XCircle, Edit3 } from 'lucide-react';
import { data as dataClient } from '@/api/dataClient';

/**
 * Component for providing feedback on AI suggestions
 * Feeds the learning loop for continuous improvement
 */
export default function EnrichmentFeedbackInterface({ 
  suggestion, 
  entityType, 
  entityId,
  onFeedbackProvided 
}) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [isModifying, setIsModifying] = React.useState(false);
  const [modifiedValue, setModifiedValue] = React.useState(suggestion.suggested_value);
  const [feedbackReason, setFeedbackReason] = React.useState('');

  const feedbackMutation = useMutation({
    mutationFn: async ({ feedbackType, finalValue }) => {
      if (!user) {
        throw new Error('User not available');
      }
      // Log feedback
      await dataClient.entities.AIEnrichmentFeedback.create({
        entity_type: entityType,
        entity_id: entityId,
        field_name: suggestion.field,
        suggested_value: suggestion.suggested_value,
        confidence: suggestion.confidence,
        reasoning: suggestion.reasoning,
        source: suggestion.source,
        feedback_type: feedbackType,
        modified_value: finalValue !== suggestion.suggested_value ? finalValue : null,
        feedback_reason: feedbackReason,
        module_name: 'enrichEntity', // or track which module made this
        prompt_version: '1.0',
        reviewed_by: user.email,
        reviewed_at: new Date().toISOString(),
        was_helpful: feedbackType !== 'rejected'
      });

      // If accepted/modified, update the entity
      if (feedbackType === 'accepted' || feedbackType === 'modified') {
        const updateData = {};
        updateData[suggestion.field] = finalValue;
        await dataClient.entities[entityType].update(entityId, updateData);
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['enrichment-feedback'] });
      toast.success(`Suggestion ${variables.feedbackType}`);
      if (onFeedbackProvided) {
        onFeedbackProvided(variables.feedbackType);
      }
    },
    onError: (error) => {
      toast.error('Failed to submit feedback: ' + error.message);
    }
  });

  const handleAccept = () => {
    feedbackMutation.mutate({ 
      feedbackType: 'accepted', 
      finalValue: suggestion.suggested_value 
    });
  };

  const handleReject = () => {
    feedbackMutation.mutate({ 
      feedbackType: 'rejected', 
      finalValue: null 
    });
  };

  const handleModify = () => {
    feedbackMutation.mutate({ 
      feedbackType: 'modified', 
      finalValue: modifiedValue 
    });
  };

  if (isModifying) {
    return (
      <div className="space-y-2">
        <Input
          value={modifiedValue}
          onChange={(e) => setModifiedValue(e.target.value)}
          className="bg-[#1a2128] border-[#2d3748] text-white"
          placeholder="Modified value"
        />
        <Textarea
          value={feedbackReason}
          onChange={(e) => setFeedbackReason(e.target.value)}
          className="bg-[#1a2128] border-[#2d3748] text-white h-20"
          placeholder="Why did you modify this? (helps AI learn)"
        />
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={handleModify}
            disabled={feedbackMutation.isPending}
            className="bg-blue-500 hover:bg-blue-600"
          >
            Save Modified
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsModifying(false)}
            className="border-[#2d3748] text-gray-300"
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        onClick={handleAccept}
        disabled={feedbackMutation.isPending}
        className="bg-emerald-500 hover:bg-emerald-600"
      >
        <CheckCircle2 className="w-3 h-3 mr-1" />
        Accept
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => setIsModifying(true)}
        className="border-[#2d3748] text-gray-300"
      >
        <Edit3 className="w-3 h-3 mr-1" />
        Modify
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={handleReject}
        disabled={feedbackMutation.isPending}
        className="border-red-500/30 text-red-400 hover:bg-red-500/10"
      >
        <XCircle className="w-3 h-3 mr-1" />
        Reject
      </Button>
    </div>
  );
}
