import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Activity,
  TrendingUp,
  Zap,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  BarChart3,
  AlertTriangle,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import EventProcessingStats from '@/components/enrichment/EventProcessingStats';

export default function DSPyMonitoring() {
  const [timeRange, setTimeRange] = useState('24h');
  const [processing, setProcessing] = useState(false);

  const { data: pipelines = [], isLoading: pipelinesLoading, refetch: refetchPipelines } = useQuery({
    queryKey: ['enrichment-pipelines'],
    queryFn: () => dataClient.entities.EnrichmentPipeline.list('-created_date', 50),
    refetchInterval: 60000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const { data: feedback = [], isLoading: feedbackLoading } = useQuery({
    queryKey: ['enrichment-feedback'],
    queryFn: () => dataClient.entities.AIEnrichmentFeedback.list('-created_date', 100),
    refetchInterval: 120000,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
  });

  const { data: queuedCount = 0 } = useQuery({
    queryKey: ['queued-pipelines-count'],
    queryFn: async () => {
      const queued = await dataClient.entities.EnrichmentPipeline.filter({ status: 'queued' });
      return queued.length;
    },
    refetchInterval: 30000,
    retry: 3
  });

  const { data: pendingEvents = [] } = useQuery({
    queryKey: ['pending-events'],
    queryFn: async () => {
      const events = await dataClient.entities.EntityChangeEvent.filter({ processing_status: 'pending' });
      return events;
    },
    refetchInterval: 30000,
    retry: 3
  });

  const handleProcessQueue = async () => {
    setProcessing(true);
    try {
      const response = await dataClient.functions.invoke('processDocumentQueue', {});
      toast.success(`Processed ${response.data.processed} documents from queue`);
      refetchPipelines();
    } catch (error) {
      toast.error('Queue processing failed: ' + error.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleProcessEvents = async () => {
    setProcessing(true);
    try {
      let processed = 0;
      for (const event of pendingEvents.slice(0, 10)) {
        try {
          await dataClient.functions.invoke('eventDrivenEnrichment', {
            entity_type: event.entity_type,
            entity_id: event.entity_id,
            change_type: event.change_type,
            changed_fields: event.changed_fields || []
          });
          processed++;
        } catch (error) {
          console.error(`Failed to process event ${event.id}:`, error);
        }
      }
      toast.success(`Processed ${processed} pending events`);
      refetchPipelines();
    } catch (error) {
      toast.error('Event processing failed: ' + error.message);
    } finally {
      setProcessing(false);
    }
  };

  // Calculate metrics
  const metrics = React.useMemo(() => {
    const now = Date.now();
    const rangeMs = timeRange === '24h' ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
    
    const recentPipelines = pipelines.filter(p => 
      (now - new Date(p.created_date).getTime()) <= rangeMs
    );

    const recentFeedback = feedback.filter(f =>
      (now - new Date(f.created_date).getTime()) <= rangeMs
    );

    const completed = recentPipelines.filter(p => p.status === 'completed').length;
    const failed = recentPipelines.filter(p => p.status === 'failed').length;
    const avgDuration = recentPipelines
      .filter(p => p.total_duration_seconds)
      .reduce((sum, p) => sum + p.total_duration_seconds, 0) / (completed || 1);

    const totalCost = recentPipelines.reduce((sum, p) => sum + (p.total_cost_usd || 0), 0);
    const totalLLMCalls = recentPipelines.reduce((sum, p) => sum + (p.llm_calls_made || 0), 0);

    const acceptedSuggestions = recentFeedback.filter(f => f.feedback_type === 'accepted').length;
    const rejectedSuggestions = recentFeedback.filter(f => f.feedback_type === 'rejected').length;
    const autoApplied = recentFeedback.filter(f => f.feedback_type === 'auto_applied').length;
    const acceptanceRate = (acceptedSuggestions + autoApplied) / (recentFeedback.length || 1) * 100;

    // Module performance
    const moduleStats = {};
    for (const f of recentFeedback) {
      if (!moduleStats[f.module_name]) {
        moduleStats[f.module_name] = { total: 0, accepted: 0, auto: 0 };
      }
      moduleStats[f.module_name].total++;
      if (f.feedback_type === 'accepted') moduleStats[f.module_name].accepted++;
      if (f.feedback_type === 'auto_applied') moduleStats[f.module_name].auto++;
    }

    return {
      total: recentPipelines.length,
      completed,
      failed,
      queued: recentPipelines.filter(p => p.status === 'queued').length,
      processing: recentPipelines.filter(p => !['completed', 'failed', 'queued'].includes(p.status)).length,
      avgDuration,
      totalCost,
      totalLLMCalls,
      acceptedSuggestions,
      rejectedSuggestions,
      autoApplied,
      acceptanceRate,
      moduleStats
    };
  }, [pipelines, feedback, timeRange]);

  if (pipelinesLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-purple-500" />
            <div>
              <h1 className="text-3xl font-bold text-white">Enrichment Pipeline Monitoring</h1>
              <p className="text-gray-400">Real-time DSPy-inspired modular enrichment system</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-purple-500/20 text-purple-400 px-3 py-1">
              <Clock className="w-3 h-3 mr-1" />
              {queuedCount} documents queued
            </Badge>
            {pendingEvents.length > 0 && (
              <Badge className="bg-amber-500/20 text-amber-400 px-3 py-1">
                <Zap className="w-3 h-3 mr-1" />
                {pendingEvents.length} events pending
              </Badge>
            )}
            <Button
              size="sm"
              onClick={handleProcessQueue}
              disabled={processing || queuedCount === 0}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {processing ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Zap className="w-4 h-4 mr-2" />
              )}
              Process Queue
            </Button>
            {pendingEvents.length > 0 && (
              <Button
                size="sm"
                onClick={handleProcessEvents}
                disabled={processing}
                className="bg-indigo-500 hover:bg-indigo-600"
              >
                {processing ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Activity className="w-4 h-4 mr-2" />
                )}
                Process Events
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTimeRange(timeRange === '24h' ? '7d' : '24h')}
              className="border-[#2d3748] text-gray-300"
            >
              {timeRange === '24h' ? 'Last 24 Hours' : 'Last 7 Days'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                refetchPipelines();
              }}
              className="border-[#2d3748] text-gray-300"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Pipelines</p>
                  <p className="text-3xl font-bold text-white">{metrics.total}</p>
                </div>
                <Activity className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Success Rate</p>
                  <p className="text-3xl font-bold text-emerald-400">
                    {metrics.total > 0 ? Math.round((metrics.completed / metrics.total) * 100) : 0}%
                  </p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Avg Duration</p>
                  <p className="text-3xl font-bold text-blue-400">
                    {metrics.avgDuration.toFixed(1)}s
                  </p>
                </div>
                <Clock className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Cost</p>
                  <p className="text-3xl font-bold text-amber-400">
                    ${metrics.totalCost.toFixed(2)}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-amber-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Suggestions Performance */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              AI Suggestions Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="p-4 bg-[#1a2128] rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Acceptance Rate</p>
                <p className="text-2xl font-bold text-emerald-400">
                  {metrics.acceptanceRate.toFixed(1)}%
                </p>
              </div>
              <div className="p-4 bg-[#1a2128] rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Auto-Applied</p>
                <p className="text-2xl font-bold text-purple-400">{metrics.autoApplied}</p>
              </div>
              <div className="p-4 bg-[#1a2128] rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Accepted</p>
                <p className="text-2xl font-bold text-blue-400">{metrics.acceptedSuggestions}</p>
              </div>
              <div className="p-4 bg-[#1a2128] rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Rejected</p>
                <p className="text-2xl font-bold text-red-400">{metrics.rejectedSuggestions}</p>
              </div>
            </div>

            {/* Module Breakdown */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-gray-400 mb-3">Module Performance</h3>
              {Object.entries(metrics.moduleStats).map(([module, stats]) => {
                const successRate = ((stats.accepted + stats.auto) / stats.total) * 100;
                return (
                  <div key={module} className="flex items-center gap-3 p-3 bg-[#1a2128] rounded-lg">
                    <Zap className="w-4 h-4 text-purple-500 shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-white">{module}</span>
                        <Badge className={`${
                          successRate >= 80 ? 'bg-emerald-500/20 text-emerald-400' :
                          successRate >= 60 ? 'bg-blue-500/20 text-blue-400' :
                          'bg-amber-500/20 text-amber-400'
                        }`}>
                          {successRate.toFixed(0)}% success
                        </Badge>
                      </div>
                      <div className="flex gap-4 text-xs text-gray-400">
                        <span>Total: {stats.total}</span>
                        <span>Auto: {stats.auto}</span>
                        <span>Accepted: {stats.accepted}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Event Processing */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-500" />
              Real-Time Event Processing
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <EventProcessingStats />
          </CardContent>
        </Card>

        {/* Recent Pipelines */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-500" />
              Recent Pipeline Executions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-2">
              {pipelines.slice(0, 10).map(pipeline => (
                <div key={pipeline.id} className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge className={`${
                        pipeline.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                        pipeline.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                        pipeline.status === 'queued' ? 'bg-gray-500/20 text-gray-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {pipeline.status}
                      </Badge>
                      <span className="text-sm text-gray-400">
                        {new Date(pipeline.created_date).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      {pipeline.total_duration_seconds && (
                        <span>{pipeline.total_duration_seconds.toFixed(1)}s</span>
                      )}
                      {pipeline.llm_calls_made > 0 && (
                        <span>{pipeline.llm_calls_made} LLM calls</span>
                      )}
                      {pipeline.total_cost_usd > 0 && (
                        <span>${pipeline.total_cost_usd.toFixed(3)}</span>
                      )}
                    </div>
                  </div>
                  
                  {pipeline.modules_executed && pipeline.modules_executed.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {pipeline.modules_executed.map((module, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                          {module}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {pipeline.error_message && (
                    <div className="flex items-start gap-2 text-xs text-red-400 bg-red-500/10 p-2 rounded">
                      <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                      <span>{pipeline.error_message}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-4 gap-2 text-xs mt-2">
                    <div className="text-purple-400">
                      <span className="text-gray-500">Suggestions:</span> {pipeline.suggestions_generated || 0}
                    </div>
                    <div className="text-emerald-400">
                      <span className="text-gray-500">Auto-Applied:</span> {pipeline.auto_applied_count || 0}
                    </div>
                    <div className="text-blue-400">
                      <span className="text-gray-500">Manual:</span> {pipeline.manual_review_count || 0}
                    </div>
                    <div className="text-amber-400">
                      <span className="text-gray-500">Enriched:</span> {pipeline.entities_enriched?.length || 0}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Module Analytics */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-500" />
                Pipeline Stage Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3">
                {pipelines.slice(0, 5).map(pipeline => {
                  const stages = pipeline.stages_completed || [];
                  return (
                    <div key={pipeline.id} className="space-y-1">
                      <div className="text-xs text-gray-500">
                        Pipeline {pipeline.id.slice(0, 8)}...
                      </div>
                      <div className="flex gap-1">
                        {stages.map((stage, idx) => (
                          <div
                            key={idx}
                            className={`flex-1 h-8 rounded flex items-center justify-center text-xs ${
                              stage.success 
                                ? 'bg-emerald-500/20 text-emerald-400' 
                                : 'bg-red-500/20 text-red-400'
                            }`}
                            title={`${stage.stage_name}: ${stage.duration_seconds?.toFixed(1)}s`}
                          >
                            {stage.success ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-amber-500" />
                Cost Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Total LLM Calls</span>
                  <span className="text-xl font-bold text-white">{metrics.totalLLMCalls}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Avg Cost per Pipeline</span>
                  <span className="text-xl font-bold text-amber-400">
                    ${metrics.total > 0 ? (metrics.totalCost / metrics.total).toFixed(3) : '0.000'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Cost per Suggestion</span>
                  <span className="text-xl font-bold text-amber-400">
                    ${feedback.length > 0 ? (metrics.totalCost / feedback.length).toFixed(3) : '0.000'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}