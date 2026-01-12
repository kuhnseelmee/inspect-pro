import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Zap,
  Play,
  RefreshCw,
  CheckCircle2,
  Clock,
  TrendingUp,
  Search,
  AlertTriangle,
  Loader2,
  Activity,
  Target,
  Lightbulb,
  List
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function AgentAutomationDashboard() {
  const queryClient = useQueryClient();
  const [automationSettings, setAutomationSettings] = useState({
    health_monitor: true,
    retraining: true,
    proactive_search: true
  });

  // Fetch automation-related tasks
  const { data: automationTasks = [] } = useQuery({
    queryKey: ['automation-tasks'],
    queryFn: async () => {
      const allTasks = await dataClient.entities.Task.list('-created_date');
      return allTasks.filter(t => 
        ['ai_retraining', 'ai_proactive_search', 'data_quality_review', 'compliance_review'].includes(t.task_type)
      ).slice(0, 20);
    },
    refetchInterval: 30000
  });

  const runWorkflowMutation = useMutation({
    mutationFn: async (workflows) => {
      const response = await dataClient.functions.invoke('automatedWorkflowOrchestrator', {
        workflows: workflows || Object.keys(automationSettings).filter(k => automationSettings[k])
      });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['automation-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['knowledge-sources'] });
      
      const summary = `${data.workflows_executed.length} workflows completed. ${data.total_tasks_created} tasks created. ${data.total_alerts_sent} alerts sent.`;
      
      if (data.errors.length > 0) {
        toast.warning(summary + ` ${data.errors.length} errors occurred.`);
      } else {
        toast.success(summary);
      }
    },
    onError: (error) => {
      toast.error('Workflow execution failed: ' + error.message);
    }
  });

  const runIndividualWorkflowMutation = useMutation({
    mutationFn: async ({ workflow, params }) => {
      const functionMap = {
        health_monitor: 'scheduledHealthMonitor',
        retraining: 'agentRetrainingTrigger',
        proactive_search: 'proactiveSearchAutomation'
      };
      
      const response = await dataClient.functions.invoke(functionMap[workflow], params || {});
      return { workflow, data: response.data };
    },
    onSuccess: ({ workflow, data }) => {
      queryClient.invalidateQueries({ queryKey: ['automation-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['knowledge-sources'] });
      
      if (workflow === 'health_monitor') {
        toast.success(`Health check: ${data.monitored_sources} sources, ${data.average_health_score}% avg health`);
      } else if (workflow === 'retraining') {
        toast.success(`Retraining: ${data.retraining_triggered} sources, ${data.total_tasks_created} tasks created`);
      } else if (workflow === 'proactive_search') {
        toast.success(`Proactive search: ${data.total_patterns_found} patterns, ${data.total_searches_initiated} searches`);
      }
    },
    onError: (error) => {
      toast.error('Workflow failed: ' + error.message);
    }
  });

  // Calculate stats
  const stats = {
    total_tasks: automationTasks.length,
    new_tasks: automationTasks.filter(t => t.status === 'new').length,
    retraining_tasks: automationTasks.filter(t => t.task_type === 'ai_retraining').length,
    proactive_searches: automationTasks.filter(t => t.task_type === 'ai_proactive_search').length,
    quality_reviews: automationTasks.filter(t => t.task_type === 'data_quality_review').length
  };

  const taskTypeColors = {
    ai_retraining: 'bg-purple-500/20 text-purple-400',
    ai_proactive_search: 'bg-blue-500/20 text-blue-400',
    data_quality_review: 'bg-amber-500/20 text-amber-400',
    compliance_review: 'bg-red-500/20 text-red-400'
  };

  const priorityColors = {
    urgent: 'bg-red-500/20 text-red-400',
    high: 'bg-orange-500/20 text-orange-400',
    medium: 'bg-amber-500/20 text-amber-400',
    low: 'bg-blue-500/20 text-blue-400'
  };

  return (
    <div className="space-y-6">
      {/* Workflow Controls */}
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="border-b border-[#2d3748]">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-500" />
              Automated Workflows
            </CardTitle>
            <Button
              onClick={() => runWorkflowMutation.mutate()}
              disabled={runWorkflowMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {runWorkflowMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Run All Workflows
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          {/* Individual Workflow Toggles */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-500" />
                  <div>
                    <Label className="text-white font-semibold text-sm">Health Monitoring</Label>
                    <p className="text-xs text-gray-400">Check source quality</p>
                  </div>
                </div>
                <Switch
                  checked={automationSettings.health_monitor}
                  onCheckedChange={(checked) => setAutomationSettings(prev => ({ ...prev, health_monitor: checked }))}
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => runIndividualWorkflowMutation.mutate({ workflow: 'health_monitor' })}
                disabled={runIndividualWorkflowMutation.isPending}
                className="w-full border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
              >
                <Play className="w-3 h-3 mr-1" />
                Run Now
              </Button>
            </div>

            <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-purple-500" />
                  <div>
                    <Label className="text-white font-semibold text-sm">Agent Retraining</Label>
                    <p className="text-xs text-gray-400">Detect source changes</p>
                  </div>
                </div>
                <Switch
                  checked={automationSettings.retraining}
                  onCheckedChange={(checked) => setAutomationSettings(prev => ({ ...prev, retraining: checked }))}
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => runIndividualWorkflowMutation.mutate({ workflow: 'retraining' })}
                disabled={runIndividualWorkflowMutation.isPending}
                className="w-full border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
              >
                <Play className="w-3 h-3 mr-1" />
                Run Now
              </Button>
            </div>

            <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Search className="w-5 h-5 text-blue-500" />
                  <div>
                    <Label className="text-white font-semibold text-sm">Proactive Search</Label>
                    <p className="text-xs text-gray-400">Pattern-based queries</p>
                  </div>
                </div>
                <Switch
                  checked={automationSettings.proactive_search}
                  onCheckedChange={(checked) => setAutomationSettings(prev => ({ ...prev, proactive_search: checked }))}
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => runIndividualWorkflowMutation.mutate({ workflow: 'proactive_search' })}
                disabled={runIndividualWorkflowMutation.isPending}
                className="w-full border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
              >
                <Play className="w-3 h-3 mr-1" />
                Run Now
              </Button>
            </div>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4 text-blue-400" />
              <p className="text-sm font-semibold text-blue-400">Automation Schedule</p>
            </div>
            <p className="text-xs text-gray-400">
              These workflows run automatically every 24 hours. Use manual triggers for immediate execution or testing.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Automation Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <List className="w-4 h-4 text-emerald-500" />
              <span className="text-xs text-gray-400">Total Tasks</span>
            </div>
            <p className="text-2xl font-bold text-white">{stats.total_tasks}</p>
          </CardContent>
        </Card>

        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <RefreshCw className="w-4 h-4 text-purple-500" />
              <span className="text-xs text-gray-400">Retraining</span>
            </div>
            <p className="text-2xl font-bold text-white">{stats.retraining_tasks}</p>
          </CardContent>
        </Card>

        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Search className="w-4 h-4 text-blue-500" />
              <span className="text-xs text-gray-400">Proactive Searches</span>
            </div>
            <p className="text-2xl font-bold text-white">{stats.proactive_searches}</p>
          </CardContent>
        </Card>

        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-amber-500" />
              <span className="text-xs text-gray-400">Quality Reviews</span>
            </div>
            <p className="text-2xl font-bold text-white">{stats.quality_reviews}</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Automation Tasks */}
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="border-b border-[#2d3748]">
          <CardTitle className="text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-500" />
            Recent Automation Tasks ({stats.new_tasks} new)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          {automationTasks.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle2 className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No automation tasks generated yet</p>
              <p className="text-xs text-gray-500 mt-2">
                Run workflows to generate automated tasks based on AI analysis
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {automationTasks.map((task) => (
                <div 
                  key={task.id}
                  className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4 hover:border-emerald-500/30 transition-all"
                >
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={taskTypeColors[task.task_type] || 'bg-gray-500/20 text-gray-400'}>
                          {task.task_type?.replace('_', ' ')}
                        </Badge>
                        <Badge className={priorityColors[task.priority] || 'bg-gray-500/20 text-gray-400'}>
                          {task.priority}
                        </Badge>
                        {task.status === 'new' && (
                          <Badge className="bg-emerald-500/20 text-emerald-400 text-xs">New</Badge>
                        )}
                      </div>
                      <h4 className="text-white font-semibold mb-1">{task.title}</h4>
                      <p className="text-sm text-gray-400 line-clamp-2">{task.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {format(new Date(task.created_date), 'MMM d, h:mm a')}
                      </p>
                    </div>
                  </div>

                  {/* Task Metadata */}
                  {task.metadata && (
                    <div className="mt-3 pt-3 border-t border-[#2d3748] flex flex-wrap gap-2">
                      {task.metadata.results_count > 0 && (
                        <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-xs">
                          {task.metadata.results_count} results
                        </Badge>
                      )}
                      {task.metadata.confidence && (
                        <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs">
                          {Math.round(task.metadata.confidence * 100)}% confidence
                        </Badge>
                      )}
                      {task.metadata.agent_name && (
                        <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 text-xs">
                          Agent: {task.metadata.agent_name}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Workflow Execution History */}
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="border-b border-[#2d3748]">
          <CardTitle className="text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            Automation Info
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-3">
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="bg-[#1a2128] p-3 rounded-lg">
              <p className="text-gray-400 mb-1">Health Checks</p>
              <p className="text-white font-semibold">Daily at midnight</p>
            </div>
            <div className="bg-[#1a2128] p-3 rounded-lg">
              <p className="text-gray-400 mb-1">Retraining Scans</p>
              <p className="text-white font-semibold">Every 24 hours</p>
            </div>
            <div className="bg-[#1a2128] p-3 rounded-lg">
              <p className="text-gray-400 mb-1">Pattern Analysis</p>
              <p className="text-white font-semibold">Daily (5+ queries)</p>
            </div>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-emerald-400 mb-1">Automated Workflows Active</p>
                <p className="text-xs text-gray-400">
                  All enabled workflows run automatically in the background. Tasks are created for admin review when issues detected.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}