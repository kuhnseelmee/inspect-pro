import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  ThumbsUp, 
  ThumbsDown,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

export default function AIMatchSuggestions({ entity, onAccepted, onRejected }) {
  const queryClient = useQueryClient();
  const [expandedCandidate, setExpandedCandidate] = useState(null);
  const [showFeedbackForm, setShowFeedbackForm] = useState(null);
  const [feedbackNotes, setFeedbackNotes] = useState('');

  const acceptMutation = useMutation({
    mutationFn: async (candidateIndex) => {
      const result = await dataClient.functions.invoke('acceptEntityLinkSuggestion', {
        extracted_entity_id: entity.id,
        selected_candidate_index: candidateIndex,
        feedback_notes: feedbackNotes
      });
      return result.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['extracted-entities'] });
      toast.success(`Linked to ${data.linked_to.entity_name}`);
      setFeedbackNotes('');
      setShowFeedbackForm(null);
      if (onAccepted) onAccepted(data);
    },
    onError: (error) => {
      toast.error('Failed to accept suggestion: ' + error.message);
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ candidateIndex, rejectAll, reason }) => {
      const result = await dataClient.functions.invoke('rejectEntityLinkSuggestion', {
        extracted_entity_id: entity.id,
        rejected_candidate_index: candidateIndex,
        reject_all: rejectAll,
        rejection_reason: reason
      });
      return result.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['extracted-entities'] });
      toast.success(data.action === 'rejected_all' 
        ? 'All suggestions rejected' 
        : `Suggestion removed (${data.remaining_candidates} remaining)`
      );
      setFeedbackNotes('');
      setShowFeedbackForm(null);
      if (onRejected) onRejected(data);
    },
    onError: (error) => {
      toast.error('Failed to reject suggestion: ' + error.message);
    }
  });

  if (!entity.match_candidates || entity.match_candidates.length === 0) {
    return null;
  }

  const hasAIAnalysis = entity.match_candidates.some(c => c.ai_analysis);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {hasAIAnalysis && (
            <Sparkles className="w-4 h-4 text-purple-500" />
          )}
          <p className="text-sm font-semibold text-gray-300">
            AI Suggestions ({entity.match_candidates.length})
          </p>
        </div>
        {entity.match_candidates.length > 1 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setShowFeedbackForm('reject_all');
            }}
            className="text-red-400 hover:text-red-300"
          >
            <XCircle className="w-4 h-4 mr-1" />
            Reject All
          </Button>
        )}
      </div>

      {showFeedbackForm === 'reject_all' && (
        <Card className="bg-red-500/10 border-red-500/30 p-3">
          <Textarea
            placeholder="Optional: Why are all these suggestions wrong?"
            value={feedbackNotes}
            onChange={(e) => setFeedbackNotes(e.target.value)}
            className="bg-[#1a2128] border-[#2d3748] text-white mb-2 text-sm"
            rows={2}
          />
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setShowFeedbackForm(null);
                setFeedbackNotes('');
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => rejectMutation.mutate({ rejectAll: true, reason: feedbackNotes })}
              disabled={rejectMutation.isPending}
              className="bg-red-500 hover:bg-red-600"
            >
              {rejectMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <XCircle className="w-4 h-4 mr-1" />
              )}
              Confirm Reject All
            </Button>
          </div>
        </Card>
      )}

      {entity.match_candidates.map((candidate, idx) => (
        <Card 
          key={idx}
          className={`bg-[#0a0e14] border-2 transition-all ${
            candidate.match_score >= 0.8 
              ? 'border-emerald-500/40 hover:border-emerald-500/60' 
              : candidate.match_score >= 0.7
              ? 'border-blue-500/40 hover:border-blue-500/60'
              : 'border-amber-500/40 hover:border-amber-500/60'
          }`}
        >
          <div className="p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-gray-500">#{idx + 1}</span>
                  <h4 className="text-sm font-semibold text-white truncate">
                    {candidate.entity_name}
                  </h4>
                  <Badge className="text-xs bg-gray-700 text-gray-300">
                    {candidate.entity_type}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <Badge className={`text-xs ${
                    candidate.match_score >= 0.8 
                      ? 'bg-emerald-500/20 text-emerald-400' 
                      : candidate.match_score >= 0.7
                      ? 'bg-blue-500/20 text-blue-400'
                      : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {Math.round(candidate.match_score * 100)}% confidence
                  </Badge>
                  {candidate.ai_analysis && (
                    <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                      <Sparkles className="w-3 h-3 mr-1" />
                      AI Enhanced
                    </Badge>
                  )}
                </div>

                <p className="text-xs text-gray-400 mb-2">
                  {candidate.match_reason}
                </p>

                {/* AI Analysis Details */}
                {candidate.ai_analysis && expandedCandidate === idx && (
                  <div className="mt-2 space-y-2 text-xs">
                    {candidate.ai_analysis.supporting_factors?.length > 0 && (
                      <div className="p-2 bg-emerald-500/10 rounded border border-emerald-500/30">
                        <div className="flex items-center gap-1 mb-1">
                          <ThumbsUp className="w-3 h-3 text-emerald-500" />
                          <span className="font-semibold text-emerald-400">Supporting Factors:</span>
                        </div>
                        <ul className="text-gray-300 space-y-0.5 ml-4 list-disc">
                          {candidate.ai_analysis.supporting_factors.map((factor, i) => (
                            <li key={i}>{factor}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {candidate.ai_analysis.contradicting_factors?.length > 0 && (
                      <div className="p-2 bg-red-500/10 rounded border border-red-500/30">
                        <div className="flex items-center gap-1 mb-1">
                          <AlertTriangle className="w-3 h-3 text-red-500" />
                          <span className="font-semibold text-red-400">Concerns:</span>
                        </div>
                        <ul className="text-gray-300 space-y-0.5 ml-4 list-disc">
                          {candidate.ai_analysis.contradicting_factors.map((factor, i) => (
                            <li key={i}>{factor}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {candidate.ai_analysis.original_score !== candidate.match_score && (
                      <p className="text-gray-500 italic">
                        Original score: {Math.round(candidate.ai_analysis.original_score * 100)}% → 
                        AI adjusted: {Math.round(candidate.match_score * 100)}%
                      </p>
                    )}
                  </div>
                )}

                {candidate.ai_analysis && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setExpandedCandidate(expandedCandidate === idx ? null : idx)}
                    className="text-purple-400 hover:text-purple-300 mt-1 h-auto py-1 text-xs"
                  >
                    {expandedCandidate === idx ? (
                      <>
                        <ChevronUp className="w-3 h-3 mr-1" />
                        Hide AI Analysis
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3 h-3 mr-1" />
                        View AI Analysis
                      </>
                    )}
                  </Button>
                )}
              </div>

              <div className="flex flex-col gap-2 shrink-0">
                <Button
                  size="sm"
                  onClick={() => {
                    setShowFeedbackForm(`accept_${idx}`);
                  }}
                  disabled={acceptMutation.isPending || rejectMutation.isPending}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setShowFeedbackForm(`reject_${idx}`);
                  }}
                  disabled={acceptMutation.isPending || rejectMutation.isPending}
                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                >
                  <XCircle className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Feedback Form */}
            {showFeedbackForm === `accept_${idx}` && (
              <div className="mt-3 p-2 bg-emerald-500/10 border border-emerald-500/30 rounded">
                <Textarea
                  placeholder="Optional: Add notes about why this is correct"
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  className="bg-[#1a2128] border-[#2d3748] text-white mb-2 text-sm"
                  rows={2}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setShowFeedbackForm(null);
                      setFeedbackNotes('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => acceptMutation.mutate(idx)}
                    disabled={acceptMutation.isPending}
                    className="bg-emerald-500 hover:bg-emerald-600"
                  >
                    {acceptMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    ) : (
                      <ThumbsUp className="w-4 h-4 mr-1" />
                    )}
                    Confirm Link
                  </Button>
                </div>
              </div>
            )}

            {showFeedbackForm === `reject_${idx}` && (
              <div className="mt-3 p-2 bg-red-500/10 border border-red-500/30 rounded">
                <Textarea
                  placeholder="Optional: Why is this suggestion wrong?"
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  className="bg-[#1a2128] border-[#2d3748] text-white mb-2 text-sm"
                  rows={2}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setShowFeedbackForm(null);
                      setFeedbackNotes('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => rejectMutation.mutate({ candidateIndex: idx, rejectAll: false, reason: feedbackNotes })}
                    disabled={rejectMutation.isPending}
                    className="bg-red-500 hover:bg-red-600"
                  >
                    {rejectMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    ) : (
                      <ThumbsDown className="w-4 h-4 mr-1" />
                    )}
                    Confirm Reject
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}