import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { isAdmin } from '@/components/utils/permissions';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileText,
  RefreshCw,
  PlayCircle,
  Sparkles
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function RAGProcessingQueue() {
  const queryClient = useQueryClient();
  const { user, loading } = useAuth();

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['rag-documents'],
    queryFn: () => dataClient.entities.Document.list('-created_date'),
    refetchInterval: 30000, // Refresh every 30 seconds to reduce performance impact
    initialData: [],
  });

  const processMutation = useMutation({
    mutationFn: async (documentId) => {
      const doc = documents.find(d => d.id === documentId);
      const { data: result } = await dataClient.functions.invoke('invokeRAG', {
        action: 'ingest',
        document_id: documentId,
        file_url: doc.file_url,
        file_name: doc.file_name,
        document_meta: {
          title: doc.title,
          document_type: doc.document_type,
          uploaded_by: doc.uploaded_by,
          created_date: doc.created_date || doc.uploaded_at,
          related_entity_type: doc.related_entity_type,
          related_entity_id: doc.related_entity_id,
        },
      });
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rag-documents'] });
      toast.success('RAG processing started');
    },
    onError: (error) => {
      toast.error('Failed to start processing: ' + error.message);
    }
  });

  const batchProcessMutation = useMutation({
    mutationFn: async (documentIds) => {
      const results = await Promise.allSettled(
        documentIds.map(id => {
          const doc = documents.find(d => d.id === id);
          return dataClient.functions.invoke('invokeRAG', {
            action: 'ingest',
            document_id: id,
            file_url: doc.file_url,
            file_name: doc.file_name,
            document_meta: {
              title: doc.title,
              document_type: doc.document_type,
              uploaded_by: doc.uploaded_by,
              created_date: doc.created_date || doc.uploaded_at,
              related_entity_type: doc.related_entity_type,
              related_entity_id: doc.related_entity_id,
            },
          });
        })
      );
      return results;
    },
    onSuccess: (results) => {
      queryClient.invalidateQueries({ queryKey: ['rag-documents'] });
      const successful = results.filter(r => r.status === 'fulfilled').length;
      toast.success(`Batch processing started: ${successful}/${results.length} documents`);
    },
    onError: (error) => {
      toast.error('Batch processing failed: ' + error.message);
    }
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!isAdmin(user)) {
    return (
      <div className="min-h-screen bg-[#0a0e14] p-8 flex items-center justify-center">
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-gray-400">Admin access required</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingDocs = documents.filter(d => !d.ai_analysis?.rag_status || d.ai_analysis?.rag_status === 'pending');
  const processingDocs = documents.filter(d => d.ai_analysis?.rag_status === 'processing');
  const completedDocs = documents.filter(d => d.ai_analysis?.rag_status === 'completed');
  const failedDocs = documents.filter(d => d.ai_analysis?.rag_status === 'failed');

  const stats = {
    pending: pendingDocs.length,
    processing: processingDocs.length,
    completed: completedDocs.length,
    failed: failedDocs.length,
    total: documents.length
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-emerald-600 text-white"><CheckCircle2 className="w-3 h-3 mr-1" />Completed</Badge>;
      case 'processing':
        return <Badge className="bg-blue-600 text-white"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Processing</Badge>;
      case 'failed':
        return <Badge className="bg-red-600 text-white"><AlertCircle className="w-3 h-3 mr-1" />Failed</Badge>;
      default:
        return <Badge className="bg-gray-600 text-white"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-emerald-500" />
              RAG Processing Queue
            </h1>
            <p className="text-gray-400">Monitor and manage RAG-Anything document processing</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => queryClient.invalidateQueries({ queryKey: ['rag-documents'] })}
              className="border-emerald-500/30 text-emerald-400"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            {pendingDocs.length > 0 && (
              <Button
                size="sm"
                onClick={() => batchProcessMutation.mutate(pendingDocs.slice(0, 10).map(d => d.id))}
                disabled={batchProcessMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {batchProcessMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <PlayCircle className="w-4 h-4 mr-2" />
                )}
                Process Next 10
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <p className="text-xs text-gray-400 mb-1">Total</p>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </CardContent>
          </Card>
          <Card className="bg-[#151b23] border-gray-500/30">
            <CardContent className="p-4">
              <p className="text-xs text-gray-400 mb-1">Pending</p>
              <p className="text-2xl font-bold text-white">{stats.pending}</p>
            </CardContent>
          </Card>
          <Card className="bg-[#151b23] border-blue-500/30">
            <CardContent className="p-4">
              <p className="text-xs text-gray-400 mb-1">Processing</p>
              <p className="text-2xl font-bold text-white">{stats.processing}</p>
            </CardContent>
          </Card>
          <Card className="bg-[#151b23] border-emerald-500/30">
            <CardContent className="p-4">
              <p className="text-xs text-gray-400 mb-1">Completed</p>
              <p className="text-2xl font-bold text-white">{stats.completed}</p>
            </CardContent>
          </Card>
          <Card className="bg-[#151b23] border-red-500/30">
            <CardContent className="p-4">
              <p className="text-xs text-gray-400 mb-1">Failed</p>
              <p className="text-2xl font-bold text-white">{stats.failed}</p>
            </CardContent>
          </Card>
        </div>

        {/* Document Queue */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Processing Queue</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center">
                <Loader2 className="w-8 h-8 text-emerald-500 mx-auto mb-4 animate-spin" />
                <p className="text-gray-400">Loading documents...</p>
              </div>
            ) : documents.length === 0 ? (
              <div className="p-8 text-center">
                <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No documents found</p>
              </div>
            ) : (
              <div className="divide-y divide-[#2d3748]">
                {documents.map((doc) => {
                  const ragStatus = doc.ai_analysis?.rag_status || 'pending';
                  return (
                    <div key={doc.id} className="p-4 hover:bg-[#1a2128] transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="w-4 h-4 text-gray-500" />
                            <h3 className="font-semibold text-white">{doc.title}</h3>
                          </div>
                          <p className="text-sm text-gray-400 mb-2">{doc.description || 'No description'}</p>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                            <span>Type: {doc.document_type}</span>
                            {doc.ai_analysis?.rag_last_processed_at && (
                              <span>
                                • Last processed: {format(new Date(doc.ai_analysis.rag_last_processed_at), 'MMM d, h:mm a')}
                              </span>
                            )}
                          </div>
                          {doc.ai_analysis?.rag_error && (
                            <p className="text-xs text-red-400 mt-2">Error: {doc.ai_analysis.rag_error}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(ragStatus)}
                          {(ragStatus === 'pending' || ragStatus === 'failed') && (
                            <Button
                              size="sm"
                              onClick={() => processMutation.mutate(doc.id)}
                              disabled={processMutation.isPending}
                              className="bg-emerald-600 hover:bg-emerald-700"
                            >
                              {processMutation.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <PlayCircle className="w-4 h-4" />
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
