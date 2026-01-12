import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Bell,
  BellOff,
  Clock,
  TrendingDown,
  TrendingUp,
  Activity,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Mail
} from 'lucide-react';
import { toast } from 'sonner';

export default function ProactiveHealthMonitor({ knowledgeSources }) {
  const queryClient = useQueryClient();
  const [autoMonitorEnabled, setAutoMonitorEnabled] = useState(true);

  const runMonitorMutation = useMutation({
    mutationFn: async () => {
      const response = await dataClient.functions.invoke('scheduledHealthMonitor', {});
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['knowledge-sources'] });
      if (data.critical_issues > 0) {
        toast.error(`Critical: ${data.critical_issues} source${data.critical_issues !== 1 ? 's' : ''} need attention`);
      } else if (data.alerts_sent > 0) {
        toast.warning(`${data.alerts_sent} alert${data.alerts_sent !== 1 ? 's' : ''} generated`);
      } else {
        toast.success(`All sources healthy (${data.average_health_score}% avg)`);
      }
    },
    onError: (error) => {
      toast.error('Health monitoring failed: ' + error.message);
    }
  });

  // Calculate current health stats
  const healthStats = knowledgeSources.reduce((acc, source) => {
    const health = source.usage_stats?.health_score || 100;
    const issueCount = source.usage_stats?.issue_count || 0;
    
    if (health < 60) acc.critical++;
    else if (health < 80) acc.warning++;
    else acc.healthy++;
    
    acc.totalIssues += issueCount;
    acc.avgHealth += health;
    
    return acc;
  }, { critical: 0, warning: 0, healthy: 0, totalIssues: 0, avgHealth: 0 });

  if (knowledgeSources.length > 0) {
    healthStats.avgHealth = Math.round(healthStats.avgHealth / knowledgeSources.length);
  }

  const lastCheckTime = knowledgeSources[0]?.usage_stats?.last_health_check;

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-500" />
            Proactive Health Monitoring
          </CardTitle>
          <Button
            onClick={() => runMonitorMutation.mutate()}
            disabled={runMonitorMutation.isPending}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            {runMonitorMutation.isPending ? (
              <>
                <Activity className="w-4 h-4 mr-2 animate-pulse" />
                Monitoring...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2" />
                Run Health Check
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {/* Health Overview */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4 text-center">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{healthStats.healthy}</p>
            <p className="text-xs text-gray-400">Healthy</p>
          </div>
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 text-center">
            <AlertTriangle className="w-6 h-6 text-amber-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{healthStats.warning}</p>
            <p className="text-xs text-gray-400">Warning</p>
          </div>
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
            <TrendingDown className="w-6 h-6 text-red-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{healthStats.critical}</p>
            <p className="text-xs text-gray-400">Critical</p>
          </div>
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 text-center">
            <TrendingUp className="w-6 h-6 text-blue-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{healthStats.avgHealth}%</p>
            <p className="text-xs text-gray-400">Avg Health</p>
          </div>
        </div>

        {/* Automation Settings */}
        <div className="bg-[#1a2128] border border-[#2d3748] rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {autoMonitorEnabled ? (
                <Bell className="w-5 h-5 text-emerald-500" />
              ) : (
                <BellOff className="w-5 h-5 text-gray-500" />
              )}
              <div>
                <Label className="text-white font-semibold">Automated Monitoring</Label>
                <p className="text-xs text-gray-400">Daily health checks with email alerts</p>
              </div>
            </div>
            <Switch
              checked={autoMonitorEnabled}
              onCheckedChange={setAutoMonitorEnabled}
            />
          </div>

          {autoMonitorEnabled && (
            <div className="space-y-2 pt-3 border-t border-[#2d3748]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Alert on critical issues</span>
                <Badge className="bg-red-500/20 text-red-400">Enabled</Badge>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Alert on health drop &lt;60%</span>
                <Badge className="bg-amber-500/20 text-amber-400">Enabled</Badge>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Email notifications</span>
                <Mail className="w-3 h-3 text-emerald-500" />
              </div>
              {lastCheckTime && (
                <div className="flex items-center gap-2 text-xs text-gray-500 mt-3 pt-3 border-t border-[#2d3748]">
                  <Clock className="w-3 h-3" />
                  Last check: {new Date(lastCheckTime).toLocaleString()}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        {healthStats.totalIssues > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <p className="text-sm font-semibold text-amber-400">
                {healthStats.totalIssues} active issue{healthStats.totalIssues !== 1 ? 's' : ''} detected
              </p>
            </div>
            <p className="text-xs text-gray-400">
              Run health check to generate detailed analysis and recommendations
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}