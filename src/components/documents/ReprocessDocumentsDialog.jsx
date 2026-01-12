import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { RefreshCw, Zap, AlertCircle, Loader2, CheckCircle2, FileText, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import MobileSelect from '@/components/mobile/MobileSelect';

export default function ReprocessDocumentsDialog({ isOpen, onClose, selectedDocuments = [] }) {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState('selected'); // selected, by_type, all
  const [progress, setProgress] = useState({ current: 0, total: 0, status: 'idle' });

  const reprocessMutation = useMutation({
    mutationFn: async () => {
      const docsToProcess = mode === 'selected' ? selectedDocuments.length : 50;
      setProgress({ current: 0, total: docsToProcess, status: 'processing' });
      
      const params = {};
      
      if (mode === 'selected') {
        params.document_ids = selectedDocuments.map(d => d.id);
      } else if (mode === 'all') {
        params.reprocess_all = true;
        params.max_documents = 50;
      }

      const result = await dataClient.functions.invoke('reprocessExistingDocuments', params);
      return result.data;
    },
    onSuccess: (data) => {
      setProgress(prev => ({ ...prev, status: 'completed' }));
      queryClient.invalidateQueries({ queryKey: ['enrichment-pipelines'] });
      queryClient.invalidateQueries({ queryKey: ['all-documents'] });
      
      const message = `Queued ${data.results?.queued || 0} documents. Processing started.`;
      toast.success(message);
      
      setTimeout(() => {
        setProgress({ current: 0, total: 0, status: 'idle' });
        onClose();
      }, 2000);
    },
    onError: (error) => {
      setProgress(prev => ({ ...prev, status: 'error' }));
      toast.error('Processing failed: ' + error.message);
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#151b23] border-[#2d3748] text-white" aria-describedby="batch-analysis-description">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-500" />
            Batch Document Analysis
          </DialogTitle>
        </DialogHeader>
        <p id="batch-analysis-description" className="sr-only">
          Analyze multiple documents with AI for classification, entity extraction, and tag generation
        </p>

        <div className="space-y-4">
          {progress.status === 'idle' && (
            <>
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-400">
                  Batch analyze documents with AI: classification, entity extraction, and tag generation.
                </p>
              </div>

              {selectedDocuments.length > 0 && (
                <Card className="bg-[#1a2128] border-[#2d3748]">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-purple-500" />
                      <span className="text-sm font-semibold text-white">Selected Documents</span>
                    </div>
                    <p className="text-sm text-gray-400">
                      {selectedDocuments.length} document{selectedDocuments.length !== 1 ? 's' : ''} will be analyzed
                    </p>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {progress.status === 'processing' && (
            <Card className="bg-blue-500/10 border-blue-500/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                  <span className="text-white font-semibold">Analyzing Documents...</span>
                </div>
                <div className="w-full bg-[#1a2128] rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full animate-pulse" style={{ width: '60%' }} />
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Processing in background...
                </p>
              </CardContent>
            </Card>
          )}

          {progress.status === 'completed' && (
            <Card className="bg-emerald-500/10 border-emerald-500/30">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <span className="text-white font-semibold">Queued Successfully!</span>
                </div>
                <p className="text-sm text-gray-400">
                  Documents are being processed. Check DSPy Monitoring for progress.
                </p>
              </CardContent>
            </Card>
          )}

          {progress.status === 'idle' && (
            <>
              <MobileSelect
                label="Reprocess Mode"
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'selected', label: `Selected Documents (${selectedDocuments.length})` },
                  { value: 'all', label: 'All Documents (max 50)' }
                ]}
              />

              {mode === 'selected' && selectedDocuments.length === 0 && (
                <p className="text-xs text-red-400">No documents selected</p>
              )}

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="border-[#2d3748] text-gray-300"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => reprocessMutation.mutate()}
                  disabled={
                    reprocessMutation.isPending || 
                    (mode === 'selected' && selectedDocuments.length === 0)
                  }
                  className="bg-indigo-500 hover:bg-indigo-600"
                >
                  {reprocessMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Start Analysis
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}