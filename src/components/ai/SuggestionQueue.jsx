import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, FileText, Clock, Sparkles, AlertTriangle, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function SuggestionQueue({ suggestions }) {
  const queryClient = useQueryClient();
  const [reviewingSuggestion, setReviewingSuggestion] = React.useState(null);
  const [rejectionReason, setRejectionReason] = React.useState('');

  const approveMutation = useMutation({
    mutationFn: async (suggestionId) => {
      const suggestion = suggestions.find(s => s.id === suggestionId);
      
      if (suggestion.suggestion_type === 'entry_notice') {
        // Create actual entry notice
        const entryNotice = await dataClient.entities.EntryNotice.create({
          ...suggestion.suggested_data,
          status: 'pending_review'
        });
        
        // Update suggestion
        await dataClient.entities.AIGeneratedSuggestion.update(suggestionId, {
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          created_entity_id: entryNotice.id,
          created_entity_type: 'EntryNotice'
        });
        
        return entryNotice;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-suggestions'] });
      queryClient.invalidateQueries({ queryKey: ['entryNotices'] });
      toast.success('Suggestion approved and entry notice created');
      setReviewingSuggestion(null);
    },
    onError: (error) => {
      toast.error('Failed to approve: ' + error.message);
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ suggestionId, reason }) => {
      await dataClient.entities.AIGeneratedSuggestion.update(suggestionId, {
        status: 'rejected',
        reviewed_at: new Date().toISOString(),
        rejection_reason: reason
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai-suggestions'] });
      toast.success('Suggestion rejected');
      setReviewingSuggestion(null);
      setRejectionReason('');
    },
    onError: (error) => {
      toast.error('Failed to reject: ' + error.message);
    }
  });

  const { data: properties = [] } = useQuery({
    queryKey: ['properties'],
    queryFn: () => dataClient.entities.Property.list(),
    initialData: []
  });

  return (
    <>
      <Card className="bg-[#151b23] border-[#2d3748] h-[600px] flex flex-col">
        <CardHeader className="border-b border-[#2d3748] shrink-0">
          <CardTitle className="text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Pending Approval
            {suggestions.length > 0 && (
              <Badge className="bg-amber-500/20 text-amber-400 ml-auto">
                {suggestions.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-3">
          {suggestions.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle2 className="w-12 h-12 text-green-500/50 mx-auto mb-3" />
              <p className="text-sm text-gray-400">No pending suggestions</p>
            </div>
          ) : (
            suggestions.map(suggestion => {
              const property = properties.find(p => p.id === suggestion.suggested_data?.property_id);
              
              return (
                <div key={suggestion.id} className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748] space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-purple-500 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-white">
                          {suggestion.suggestion_type === 'entry_notice' && 'Entry Notice'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {format(new Date(suggestion.created_date), 'MMM d, h:mm a')}
                        </p>
                      </div>
                    </div>
                    <Badge className={
                      suggestion.confidence_score >= 0.8 
                        ? 'bg-green-500/20 text-green-400'
                        : suggestion.confidence_score >= 0.6
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-red-500/20 text-red-400'
                    }>
                      {(suggestion.confidence_score * 100).toFixed(0)}%
                    </Badge>
                  </div>

                  {property && (
                    <p className="text-xs text-gray-400">
                      📍 {property.address || property.name}
                    </p>
                  )}

                  {suggestion.suggested_data?.entry_datetime_utc && (
                    <p className="text-xs text-gray-400">
                      🗓️ {format(new Date(suggestion.suggested_data.entry_datetime_utc), 'MMM d, yyyy h:mm a')}
                    </p>
                  )}

                  {suggestion.validation_warnings?.length > 0 && (
                    <div className="flex items-start gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-500 mt-0.5 shrink-0" />
                      <p className="text-xs text-amber-400">{suggestion.validation_warnings[0]}</p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      onClick={() => setReviewingSuggestion(suggestion)}
                      variant="outline"
                      className="flex-1 border-[#2d3748] text-gray-300 text-xs h-8"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Review
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={!!reviewingSuggestion} onOpenChange={() => setReviewingSuggestion(null)}>
        <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Review AI Suggestion
            </DialogTitle>
          </DialogHeader>

          {reviewingSuggestion && (
            <div className="space-y-4 mt-4">
              <div className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-white">AI Reasoning</h3>
                  <Badge className={
                    reviewingSuggestion.confidence_score >= 0.8 
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-amber-500/20 text-amber-400'
                  }>
                    {(reviewingSuggestion.confidence_score * 100).toFixed(0)}% Confidence
                  </Badge>
                </div>
                <p className="text-sm text-gray-300">{reviewingSuggestion.ai_reasoning}</p>
              </div>

              {reviewingSuggestion.source_text && (
                <div>
                  <Label className="text-gray-300">Source Text</Label>
                  <div className="mt-2 p-3 bg-[#1a2128] rounded border border-[#2d3748] max-h-32 overflow-y-auto">
                    <p className="text-sm text-gray-400 whitespace-pre-wrap">{reviewingSuggestion.source_text}</p>
                  </div>
                </div>
              )}

              <div>
                <Label className="text-gray-300">Extracted Data</Label>
                <div className="mt-2 p-3 bg-[#1a2128] rounded border border-[#2d3748] max-h-64 overflow-y-auto">
                  <pre className="text-xs text-gray-400 whitespace-pre-wrap">
                    {JSON.stringify(reviewingSuggestion.suggested_data, null, 2)}
                  </pre>
                </div>
              </div>

              {reviewingSuggestion.validation_warnings?.length > 0 && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                    <div className="space-y-1">
                      {reviewingSuggestion.validation_warnings.map((warning, idx) => (
                        <p key={idx} className="text-sm text-amber-400">{warning}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => approveMutation.mutate(reviewingSuggestion.id)}
                  disabled={approveMutation.isPending}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Approve & Create Entry Notice
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    if (!rejectionReason.trim()) {
                      toast.error('Please provide a rejection reason');
                      return;
                    }
                    rejectMutation.mutate({ 
                      suggestionId: reviewingSuggestion.id, 
                      reason: rejectionReason 
                    });
                  }}
                  disabled={rejectMutation.isPending}
                  className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/10"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </Button>
              </div>

              <div>
                <Label className="text-gray-300">Rejection Reason (if rejecting)</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Why is this suggestion incorrect or inappropriate?"
                  className="bg-[#1a2128] border-[#2d3748] text-white mt-2"
                  rows={2}
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}