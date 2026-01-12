import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  FileText,
  Upload,
  Search,
  Sparkles,
  Zap,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  BarChart3,
  Plus,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import FormSubmissionCard from '@/components/forms/FormSubmissionCard';
import FormTemplateManager from '@/components/forms/FormTemplateManager';
import FormAnalytics from '@/components/forms/FormAnalytics';
import FormUploadDialog from '@/components/forms/FormUploadDialog';
import AITemplateSuggestion from '@/components/forms/AITemplateSuggestion';
import TemplateImprovements from '@/components/forms/TemplateImprovements';
import TemplateOptimizer from '@/components/agents/TemplateOptimizer';

export default function FormProcessing() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [bulkProcessing, setBulkProcessing] = useState(false);

  const { data: submissions = [], isLoading } = useQuery({
    queryKey: ['form-submissions'],
    queryFn: () => dataClient.entities.FormSubmission.list('-created_date'),
    initialData: [],
    refetchInterval: 5000
  });

  const {
    data: templates = [],
    isLoading: templatesLoading,
    error: templatesError,
    refetch: refetchTemplates,
  } = useQuery({
    queryKey: ['form-templates'],
    queryFn: () => dataClient.entities.FormTemplate.list(),
    initialData: []
  });

  const seedMutation = useMutation({
    mutationFn: () => dataClient.functions.invoke('seedFormTemplates', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['form-templates'] });
      toast.success('Templates seeded successfully');
    },
    onError: (error) => {
      toast.error('Seed failed: ' + error.message);
    }
  });

  const bulkProcessMutation = useMutation({
    mutationFn: async () => {
      // Process both pending (needs extraction) and extracted (needs enrichment)
      const toProcess = submissions.filter(s => 
        s.submission_status === 'pending' || 
        (s.submission_status === 'extracted' && !s.enriched)
      );
      const results = [];
      
      for (const sub of toProcess.slice(0, 10)) {
        try {
          if (sub.submission_status === 'pending') {
            // Extract data
            const res = await dataClient.functions.invoke('extractFormData', {
              submission_id: sub.id,
              template_id: sub.template_id,
              file_url: sub.file_url
            });
            results.push({ id: sub.id, success: true, action: 'extracted', data: res.data });
          } else if (sub.submission_status === 'extracted' && !sub.enriched) {
            // Enrich data
            await dataClient.entities.FormSubmission.update(sub.id, {
              submission_status: 'stored',
              enriched: true,
              enriched_at: new Date().toISOString()
            });
            results.push({ id: sub.id, success: true, action: 'enriched' });
          }
        } catch (error) {
          results.push({ id: sub.id, success: false, error: error.message });
        }
      }
      
      return results;
    },
    onSuccess: (results) => {
      queryClient.invalidateQueries({ queryKey: ['form-submissions'] });
      const successful = results.filter(r => r.success).length;
      const extracted = results.filter(r => r.action === 'extracted').length;
      const enriched = results.filter(r => r.action === 'enriched').length;
      
      if (extracted > 0 && enriched > 0) {
        toast.success(`Extracted ${extracted} and enriched ${enriched} submissions`);
      } else if (extracted > 0) {
        toast.success(`Extracted ${extracted} submissions`);
      } else if (enriched > 0) {
        toast.success(`Enriched ${enriched} submissions`);
      } else {
        toast.success(`Processed ${successful}/${results.length} submissions`);
      }
      setBulkProcessing(false);
    },
    onError: (error) => {
      toast.error('Bulk processing failed: ' + error.message);
      setBulkProcessing(false);
    }
  });

  const filteredSubmissions = submissions.filter(s => {
    const matchesSearch = s.file_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         s.template_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || s.submission_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: submissions.length,
    pending: submissions.filter(s => s.submission_status === 'pending').length,
    needs_review: submissions.filter(s => s.submission_status === 'needs_review').length,
    completed: submissions.filter(s => s.submission_status === 'stored').length,
    avg_confidence: submissions.length > 0
      ? Math.round((submissions.reduce((sum, s) => sum + (s.confidence_score || 0), 0) / submissions.length) * 100)
      : 0
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-2">
              <FileText className="w-8 h-8 text-purple-500" />
              Form Processing
            </h1>
            <p className="text-gray-400">AI-powered PDF form extraction for NDIS and property documents</p>
          </div>
          <div className="flex gap-2">
            {templates.length === 0 && (
              <Button
                onClick={() => seedMutation.mutate()}
                disabled={seedMutation.isPending}
                variant="outline"
                className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
              >
                <Zap className="w-4 h-4 mr-2" />
                Seed Templates
              </Button>
            )}
            <Button
              onClick={() => bulkProcessMutation.mutate()}
              disabled={bulkProcessMutation.isPending || (stats.pending === 0 && submissions.filter(s => s.submission_status === 'extracted' && !s.enriched).length === 0)}
              variant="outline"
              className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {bulkProcessMutation.isPending ? 'Processing...' : 'Bulk Process'}
            </Button>
            <Button
              onClick={() => setUploadDialogOpen(true)}
              className="bg-purple-500 hover:bg-purple-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Process New Form
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-400">Total Submissions</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-blue-500" />
                <span className="text-xs text-gray-400">Pending</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.pending}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <span className="text-xs text-gray-400">Needs Review</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.needs_review}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-xs text-gray-400">Completed</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.completed}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span className="text-xs text-gray-400">Avg Confidence</span>
              </div>
              <p className="text-2xl font-bold text-white">{stats.avg_confidence}%</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="submissions" className="space-y-4">
          <TabsList className="bg-[#151b23] border border-[#2d3748]">
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Submissions Tab */}
          <TabsContent value="submissions" className="space-y-4">
            <Card className="bg-[#151b23] border-[#2d3748]">
              <CardHeader className="border-b border-[#2d3748]">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">Form Submissions</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <Input
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-[#1a2128] border-[#2d3748] text-white w-48"
                      />
                    </div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="bg-[#1a2128] border border-[#2d3748] text-white px-3 py-2 rounded-md text-sm"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="extracting">Extracting</option>
                      <option value="extracted">Extracted</option>
                      <option value="needs_review">Needs Review</option>
                      <option value="stored">Stored</option>
                      <option value="failed">Failed</option>
                    </select>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto"></div>
                  </div>
                ) : filteredSubmissions.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 mb-4">No submissions found</p>
                    <Button
                      onClick={() => setUploadDialogOpen(true)}
                      variant="outline"
                      className="border-purple-500/30 text-purple-400"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload First Form
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredSubmissions.map((submission) => (
                      <FormSubmissionCard key={submission.id} submission={submission} />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-6">
            {templatesError ? (
              <Card className="bg-[#151b23] border-[#2d3748]">
                <CardContent className="p-8 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-white">Failed to load form templates</h3>
                      <p className="text-sm text-gray-400 break-all">{templatesError.message}</p>
                    </div>
                    <Button
                      variant="outline"
                      className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                      onClick={() => refetchTemplates()}
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Retry
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <AITemplateSuggestion />
                  <TemplateImprovements />
                </div>

                {/* Template Optimizers */}
                {templates.filter(t => t.usage_stats?.total_uses >= 3).length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-white mb-4">Template Optimization</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {templates
                        .filter(t => t.usage_stats?.total_uses >= 3)
                        .map(template => (
                          <TemplateOptimizer
                            key={template.id}
                            template={template}
                            onOptimized={() => queryClient.invalidateQueries({ queryKey: ['form-templates'] })}
                          />
                        ))}
                    </div>
                  </div>
                )}

                <FormTemplateManager templates={templates} />
              </>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <FormAnalytics submissions={submissions} templates={templates} />
          </TabsContent>
        </Tabs>
      </div>

      <FormUploadDialog
        isOpen={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        templates={templates}
      />
    </div>
  );
}