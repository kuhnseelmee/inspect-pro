import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Button component to trigger RAG-Anything processing for a document
 */
export default function RAGProcessButton({ document, onProcessComplete }) {
  const [processing, setProcessing] = useState(false);

  const ragStatus = document?.ai_analysis?.rag_status || 'pending';
  const isProcessed = ragStatus === 'completed';
  const isFailed = ragStatus === 'failed';
  const isProcessing = ragStatus === 'processing' || processing;

  const handleProcess = async () => {
    setProcessing(true);

    try {
      const { data: result } = await dataClient.functions.invoke('invokeRAG', {
        action: 'ingest',
        document_id: document.id,
        file_url: document.file_url,
        file_name: document.file_name,
        document_meta: {
          title: document.title,
          document_type: document.document_type,
          uploaded_by: document.uploaded_by,
          created_date: document.created_date || document.uploaded_at,
          related_entity_type: document.related_entity_type,
          related_entity_id: document.related_entity_id,
        },
      });

      if (result.success) {
        toast.success('Document processed with RAG-Anything');
        onProcessComplete && onProcessComplete();
      } else {
        toast.error(result.error || 'RAG processing failed');
      }
    } catch (error) {
      console.error('RAG processing error:', error);
      toast.error('Failed to process document: ' + error.message);
    } finally {
      setProcessing(false);
    }
  };

  if (isProcessed) {
    return (
      <Badge className="bg-emerald-600 text-white">
        <CheckCircle2 className="w-3 h-3 mr-1" />
        RAG Processed
      </Badge>
    );
  }

  if (isFailed) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="border-red-500/30 text-red-400">
          <AlertCircle className="w-3 h-3 mr-1" />
          Processing Failed
        </Badge>
        <Button
          size="sm"
          variant="outline"
          onClick={handleProcess}
          disabled={isProcessing}
          className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <Button
      size="sm"
      onClick={handleProcess}
      disabled={isProcessing}
      className="bg-emerald-600 hover:bg-emerald-700"
    >
      {isProcessing ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <Sparkles className="w-4 h-4 mr-2" />
          Process with RAG
        </>
      )}
    </Button>
  );
}
