import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Bot,
  Database,
  Link as LinkIcon,
  Plus,
  Trash2,
  Edit,
  CheckCircle2,
  AlertCircle,
  Search,
  FileText,
  Shield,
  Activity
} from 'lucide-react';
import { toast } from 'sonner';
import KnowledgeSourceDialog from '@/components/agents/KnowledgeSourceDialog';
import BindingDialog from '@/components/agents/BindingDialog';
import SourceHealthDashboard from '@/components/agents/SourceHealthDashboard';
import ProactiveHealthMonitor from '@/components/agents/ProactiveHealthMonitor';
import ContextualSearch from '@/components/rag/ContextualSearch';
import AgentAutomationDashboard from '@/components/agents/AgentAutomationDashboard';

export default function AgentKnowledgeManagement() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [sourceDialog, setSourceDialog] = useState(null);
  const [bindingDialog, setBindingDialog] = useState(null);

  const { data: knowledgeSources = [] } = useQuery({
    queryKey: ['knowledge-sources'],
    queryFn: () => dataClient.entities.KnowledgeSource.list('-created_date'),
    initialData: []
  });

  const { data: bindings = [] } = useQuery({
    queryKey: ['agent-rag-bindings'],
    queryFn: () => dataClient.entities.AgentRAGBinding.list('-created_date'),
    initialData: []
  });

  const { data: documents = [] } = useQuery({
    queryKey: ['all-documents'],
    queryFn: () => dataClient.entities.Document.list(),
    initialData: []
  });

  const deleteSourceMutation = useMutation({
    mutationFn: (id) => dataClient.entities.KnowledgeSource.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-sources'] });
      toast.success('Knowledge source deleted');
    }
  });

  const deleteBindingMutation = useMutation({
    mutationFn: (id) => dataClient.entities.AgentRAGBinding.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-rag-bindings'] });
      toast.success('Binding deleted');
    }
  });

  const filteredSources = knowledgeSources.filter(s =>
    s.source_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total_sources: knowledgeSources.length,
    active_sources: knowledgeSources.filter(s => s.is_active).length,
    total_bindings: bindings.length,
    active_bindings: bindings.filter(b => b.is_active).length,
    total_docs_with_embeddings: documents.filter(d => d.embeddings?.chunks?.length > 0).length
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Agent Knowledge Management</h1>
            <p className="text-gray-400">Control agent access to knowledge sources with RAG bindings</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setSourceDialog({ mode: 'create' })}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Source
            </Button>
            <Button
              onClick={() => setBindingDialog({ mode: 'create' })}
              variant="outline"
              className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
            >
              <LinkIcon className="w-4 h-4 mr-2" />
              New Binding
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Database className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Sources</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.total_sources}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-xs text-gray-400">Active</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.active_sources}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <LinkIcon className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Bindings</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.total_bindings}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Active Bindings</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.active_bindings}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-gray-400">Docs w/ Embeddings</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.total_docs_with_embeddings}</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="sources" className="space-y-4">
          <TabsList className="bg-[#151b23] border border-[#2d3748]">
            <TabsTrigger value="sources">Knowledge Sources</TabsTrigger>
            <TabsTrigger value="bindings">Agent Bindings</TabsTrigger>
            <TabsTrigger value="health">Health Monitor</TabsTrigger>
            <TabsTrigger value="search">Contextual Search</TabsTrigger>
            <TabsTrigger value="automation">Automation</TabsTrigger>
          </TabsList>

          {/* Knowledge Sources Tab */}
          <TabsContent value="sources" className="space-y-4">
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">Knowledge Sources</CardTitle>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <Input
                      placeholder="Search sources..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-[#1a2128] border-[#2d3748] text-white w-64"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {filteredSources.length === 0 ? (
                  <div className="p-8 text-center">
                    <Database className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400">No knowledge sources found</p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#2d3748]">
                    {filteredSources.map((source) => (
                      <div key={source.id} className="p-4 hover:bg-[#1a2128] transition-colors">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-white font-semibold">{source.source_name}</h3>
                              {source.is_active ? (
                                <Badge className="bg-green-500/20 text-green-400">Active</Badge>
                              ) : (
                                <Badge className="bg-gray-500/20 text-gray-400">Inactive</Badge>
                              )}
                              <Badge variant="outline" className="border-[#2d3748] text-gray-400">
                                {source.source_type}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-400">{source.description}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setSourceDialog({ mode: 'edit', source })}
                              className="text-blue-400 hover:text-blue-300"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                if (confirm(`Delete "${source.source_name}"?`)) {
                                  deleteSourceMutation.mutate(source.id);
                                }
                              }}
                              className="text-red-400 hover:text-red-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Badge className="bg-purple-500/20 text-purple-400">
                            <Shield className="w-3 h-3 mr-1" />
                            {source.access_level}
                          </Badge>
                          <Badge variant="outline" className="border-[#2d3748] text-gray-400">
                            {source.document_ids?.length || 0} documents
                          </Badge>
                          {source.usage_stats?.total_queries > 0 && (
                            <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                              {source.usage_stats.total_queries} queries
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Agent Bindings Tab */}
          <TabsContent value="bindings" className="space-y-4">
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="text-white">Agent RAG Bindings</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {bindings.length === 0 ? (
                  <div className="p-8 text-center">
                    <LinkIcon className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 mb-4">No bindings created yet</p>
                    <Button
                      onClick={() => setBindingDialog({ mode: 'create' })}
                      variant="outline"
                      className="border-blue-500/30 text-blue-400"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create First Binding
                    </Button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#2d3748]">
                    {bindings.map((binding) => {
                      const source = knowledgeSources.find(s => s.id === binding.knowledge_source_id);
                      return (
                        <div key={binding.id} className="p-4 hover:bg-[#1a2128] transition-colors">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Bot className="w-4 h-4 text-blue-500" />
                                <h3 className="text-white font-semibold">{binding.agent_name}</h3>
                                <span className="text-gray-500">→</span>
                                <Database className="w-4 h-4 text-emerald-500" />
                                <span className="text-gray-300">{binding.source_name || source?.source_name}</span>
                              </div>
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <span>Priority: {binding.priority || 50}</span>
                                <span>•</span>
                                <span>{binding.binding_type}</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setBindingDialog({ mode: 'edit', binding })}
                                className="text-blue-400 hover:text-blue-300"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  if (confirm(`Delete binding for ${binding.agent_name}?`)) {
                                    deleteBindingMutation.mutate(binding.id);
                                  }
                                }}
                                className="text-red-400 hover:text-red-300"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {binding.is_active ? (
                              <Badge className="bg-green-500/20 text-green-400">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                Active
                              </Badge>
                            ) : (
                              <Badge className="bg-gray-500/20 text-gray-400">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                Inactive
                              </Badge>
                            )}
                            {binding.usage_stats?.total_queries > 0 && (
                              <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                                {binding.usage_stats.total_queries} queries
                              </Badge>
                            )}
                            {source && (
                              <Badge variant="outline" className="border-purple-500/30 text-purple-400">
                                {source.document_ids?.length || 0} docs in source
                              </Badge>
                            )}
                          </div>

                          {binding.query_config && (
                            <div className="mt-2 text-xs text-gray-500">
                              Max results: {binding.query_config.max_results || 10} | 
                              Min similarity: {binding.query_config.min_similarity || 0.5}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Health Monitor Tab */}
          <TabsContent value="health" className="space-y-4">
            <ProactiveHealthMonitor knowledgeSources={knowledgeSources} />
            <SourceHealthDashboard knowledgeSources={knowledgeSources} />
          </TabsContent>

          {/* Contextual Search Tab */}
          <TabsContent value="search" className="space-y-4">
            <ContextualSearch />
          </TabsContent>

          {/* Automation Tab */}
          <TabsContent value="automation" className="space-y-4">
            <AgentAutomationDashboard />
          </TabsContent>
        </Tabs>
      </div>

      {sourceDialog && (
        <KnowledgeSourceDialog
          isOpen={!!sourceDialog}
          onClose={() => setSourceDialog(null)}
          source={sourceDialog.source}
          mode={sourceDialog.mode}
        />
      )}

      {bindingDialog && (
        <BindingDialog
          isOpen={!!bindingDialog}
          onClose={() => setBindingDialog(null)}
          binding={bindingDialog.binding}
          mode={bindingDialog.mode}
          knowledgeSources={knowledgeSources}
        />
      )}
    </div>
  );
}