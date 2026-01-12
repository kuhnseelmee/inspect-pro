import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import EnrichmentFeedbackInterface from './EnrichmentFeedbackInterface';
import { 
  Sparkles, 
  Loader2, 
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  FileText,
  Lightbulb,
  Flag
} from 'lucide-react';
import { toast } from 'sonner';

export default function EntityEnrichmentDialog({ isOpen, onClose, entityType, entityId, entityName, entityData }) {
  const queryClient = useQueryClient();
  const [enrichmentResult, setEnrichmentResult] = useState(null);

  const enrichMutation = useMutation({
    mutationFn: async () => {
      const result = await dataClient.functions.invoke('enrichEntity', {
        entity_type: entityType,
        entity_id: entityId,
        enrichment_options: {
          enrich_from_documents: true
        }
      });
      return result.data;
    },
    onSuccess: (result) => {
      setEnrichmentResult(result);
      queryClient.invalidateQueries({ queryKey: ['contacts-all'] });
      queryClient.invalidateQueries({ queryKey: ['participants'] });
      queryClient.invalidateQueries({ queryKey: [`${entityType.toLowerCase()}-${entityId}`] });
      toast.success('Entity enriched successfully');
    },
    onError: (error) => {
      toast.error('Enrichment failed: ' + error.message);
    }
  });

  const verificationMutation = useMutation({
    mutationFn: async (reason) => {
      const result = await dataClient.functions.invoke('requestEntityVerification', {
        entity_type: entityType,
        entity_id: entityId,
        reason
      });
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts-all'] });
      queryClient.invalidateQueries({ queryKey: ['participants'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Verification task created');
      onClose();
    },
    onError: (error) => {
      toast.error('Failed to create verification task: ' + error.message);
    }
  });

  const handleEnrich = () => {
    setEnrichmentResult(null);
    enrichMutation.mutate();
  };

  const handleRequestVerification = () => {
    const reason = enrichmentResult?.quality_score < 60 
      ? 'Low data quality score - requires manual review and verification'
      : 'Data verification requested by admin';
    verificationMutation.mutate(reason);
  };

  const getQualityColor = (score) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  const getQualityLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  const SuggestionCard = ({ field, suggestion, entityType, entityId }) => {
    const [feedbackProvided, setFeedbackProvided] = React.useState(false);

    if (feedbackProvided) {
      return (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>Feedback recorded for {field.replace(/_/g, ' ')}</span>
          </div>
        </div>
      );
    }

    return (
      <div className="p-3 bg-[#1a2128] rounded-lg border border-amber-500/30 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-white capitalize">
            {field.replace(/_/g, ' ')}
          </span>
          <Badge className={`${
            suggestion.confidence >= 0.8 ? 'bg-emerald-500/20 text-emerald-400' :
            suggestion.confidence >= 0.7 ? 'bg-blue-500/20 text-blue-400' :
            'bg-amber-500/20 text-amber-400'
          }`}>
            {Math.round(suggestion.confidence * 100)}% confidence
          </Badge>
        </div>
        <div className="text-xs text-gray-300">
          <strong>Suggested:</strong> {suggestion.suggested_value}
        </div>
        <div className="text-xs text-gray-400">
          <strong>Reasoning:</strong> {suggestion.reasoning}
        </div>
        <div className="text-xs text-gray-500">
          <strong>Source:</strong> {suggestion.source}
        </div>
        <EnrichmentFeedbackInterface
          suggestion={{ field, ...suggestion }}
          entityType={entityType}
          entityId={entityId}
          onFeedbackProvided={() => setFeedbackProvided(true)}
        />
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            Entity Enrichment
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Entity:</span>
              <span className="text-white font-medium">{entityName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Type:</span>
              <Badge className="bg-blue-500/20 text-blue-400">{entityType}</Badge>
            </div>
          </div>

          {!enrichmentResult && !enrichMutation.isPending && (
            <div className="space-y-3">
              <p className="text-sm text-gray-400">
                Enrichment will automatically:
              </p>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span>Standardize phone numbers and addresses</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span>Detect and flag potential duplicates</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span>Link related documents and entities</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span>Calculate data quality score</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span>Generate missing computed fields</span>
                </li>
              </ul>
            </div>
          )}

          {enrichMutation.isPending && (
            <div className="py-8 text-center">
              <Loader2 className="w-8 h-8 text-purple-500 mx-auto mb-3 animate-spin" />
              <p className="text-sm text-gray-400">Enriching entity data...</p>
            </div>
          )}

          {enrichmentResult && (
            <div className="space-y-4">
              {/* Quality Score */}
              <div className="p-4 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-500" />
                    <span className="font-semibold text-white">Data Quality Score</span>
                  </div>
                  <div className="text-right">
                    <p className={`text-3xl font-bold ${getQualityColor(enrichmentResult.quality_score)}`}>
                      {Math.round(enrichmentResult.quality_score)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {getQualityLabel(enrichmentResult.quality_score)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                  <p className="text-xs text-gray-400 mb-1">Fields Enriched</p>
                  <p className="text-2xl font-bold text-emerald-400">
                    {enrichmentResult.fields_enriched}
                  </p>
                </div>
                <div className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                  <p className="text-xs text-gray-400 mb-1">Actions Taken</p>
                  <p className="text-2xl font-bold text-blue-400">
                    {enrichmentResult.enrichment_log?.length || 0}
                  </p>
                </div>
              </div>

              {/* Enrichment Log */}
              {enrichmentResult.enrichment_log && enrichmentResult.enrichment_log.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-semibold text-gray-400">Enrichment Log</span>
                  </div>
                  <div className="space-y-1">
                    {enrichmentResult.enrichment_log.map((log, idx) => (
                      <div 
                        key={idx}
                        className="flex items-start gap-2 p-2 bg-[#1a2128] rounded text-xs text-gray-300"
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />
                        <span>{log}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Suggestions with Feedback Interface */}
              {enrichmentResult.ai_suggestions && Object.keys(enrichmentResult.ai_suggestions).length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <span className="text-sm font-semibold text-gray-400">AI Suggestions for Missing Fields</span>
                  </div>
                  <div className="space-y-2">
                    {Object.entries(enrichmentResult.ai_suggestions).map(([field, suggestion]) => (
                      <SuggestionCard 
                        key={field}
                        field={field}
                        suggestion={suggestion}
                        entityType={entityType}
                        entityId={entityId}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Warning for low quality */}
              {enrichmentResult.quality_score < 80 && (
                <div className="flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                  <div className="text-sm flex-1">
                    <p className="font-semibold text-amber-400">
                      {enrichmentResult.quality_score < 60 ? 'Low Data Quality' : 'Data Quality Below Target'}
                    </p>
                    <p className="text-amber-300/80">
                      This entity requires manual review to improve data completeness and accuracy.
                      {enrichmentResult.quality_score < 60 && ' Consider requesting verification.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4 border-t border-[#2d3748]">
            <Button
              variant="outline"
              onClick={onClose}
              className="border-[#2d3748] text-gray-300"
            >
              Close
            </Button>
            {enrichmentResult && enrichmentResult.quality_score < 80 && (
              <Button
                onClick={handleRequestVerification}
                disabled={verificationMutation.isPending}
                className="bg-amber-500 hover:bg-amber-600"
              >
                {verificationMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Flag className="w-4 h-4 mr-2" />
                )}
                Request Verification
              </Button>
            )}
            {!enrichmentResult && (
              <Button
                onClick={handleEnrich}
                disabled={enrichMutation.isPending}
                className="bg-purple-500 hover:bg-purple-600"
              >
                {enrichMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 mr-2" />
                )}
                Enrich Entity
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}