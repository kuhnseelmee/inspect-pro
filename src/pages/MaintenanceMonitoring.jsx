import React from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { isAdmin } from '@/components/utils/permissions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  Calendar,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function MaintenanceMonitoring() {
  const { user } = useAuth();

  const { data: executionLogs = [], isLoading, refetch } = useQuery({
    queryKey: ['cronExecutionLogs'],
    queryFn: async () => {
      const logs = await dataClient.entities.CronExecutionLog.list('-execution_time');
      return logs;
    },
    refetchInterval: 60000, // Refresh every minute
    initialData: []
  });

  const { data: healthStatus, isLoading: healthLoading } = useQuery({
    queryKey: ['automationHealth'],
    queryFn: async () => {
      const result = await dataClient.functions.invoke('getAutomationHealth', {});
      return result.data;
    },
    refetchInterval: 60000,
    initialData: null
  });

  // Group logs by job type
  const notificationLogs = executionLogs.filter(log => log.job_name === 'checkMaintenanceNotifications');
  const instanceLogs = executionLogs.filter(log => log.job_name === 'ensureRecurringInstances');

  // Calculate statistics
  const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentLogs = executionLogs.filter(log => new Date(log.execution_time) >= last24Hours);
  const successRate = recentLogs.length > 0
    ? Math.round((recentLogs.filter(l => l.status === 'success').length / recentLogs.length) * 100)
    : 0;

  const avgDuration = recentLogs.length > 0
    ? Math.round(recentLogs.reduce((sum, log) => sum + (log.execution_duration_ms || 0), 0) / recentLogs.length)
    : 0;

  if (!isAdmin(user)) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center p-4">
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Access Denied</h2>
            <p className="text-gray-400">Admin access required</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <Activity className="w-8 h-8 text-emerald-500" />
              Automation Monitoring
            </h1>
            <p className="text-gray-400">Real-time status of maintenance automation jobs</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => refetch()} variant="outline" className="border-[#2d3748] text-gray-300">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Link to={createPageUrl('MaintenanceSettings')}>
              <Button variant="outline" className="border-emerald-500/30 text-emerald-500">
                <ExternalLink className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </Link>
          </div>
        </div>

        {/* Health Status Alert */}
        {healthStatus && (
          <Alert className={
            healthStatus.status === 'healthy'
              ? 'bg-green-500/10 border-green-500/30'
              : healthStatus.status === 'degraded'
                ? 'bg-amber-500/10 border-amber-500/30'
                : 'bg-red-500/10 border-red-500/30'
          }>
            <AlertDescription className="flex items-start gap-3">
              {healthStatus.status === 'healthy' ? (
                <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
              )}
              <div className="flex-1">
                <p className={
                  healthStatus.status === 'healthy' ? 'text-green-200 font-medium' : 'text-amber-200 font-medium'
                }>
                  System Status: {healthStatus.status.toUpperCase()}
                </p>
                {healthStatus.warnings?.length > 0 && (
                  <ul className="mt-2 space-y-1 text-sm text-amber-200">
                    {healthStatus.warnings.map((warning, idx) => (
                      <li key={idx}>• {warning}</li>
                    ))}
                  </ul>
                )}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Statistics Cards */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">24h Success Rate</span>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-3xl font-bold text-white">{successRate}%</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Executions (24h)</span>
                <Activity className="w-4 h-4 text-blue-500" />
              </div>
              <p className="text-3xl font-bold text-white">{recentLogs.length}</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Avg Duration</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-3xl font-bold text-white">{avgDuration}ms</p>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Uptime (7d)</span>
                <CheckCircle2 className="w-4 h-4 text-green-500" />
              </div>
              <p className="text-3xl font-bold text-white">{healthStatus?.uptime_percentage || 0}%</p>
            </CardContent>
          </Card>
        </div>

        {/* Job Status Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Notifications Job */}
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                Notification Check
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {notificationLogs[0] ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Last Run</span>
                    <span className="text-white text-sm">
                      {format(new Date(notificationLogs[0].execution_time), 'MMM d, h:mm a')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Status</span>
                    <Badge className={
                      notificationLogs[0].status === 'success'
                        ? 'bg-green-500/20 text-green-500'
                        : 'bg-red-500/20 text-red-500'
                    }>
                      {notificationLogs[0].status === 'success' ? (
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                      ) : (
                        <XCircle className="w-3 h-3 mr-1" />
                      )}
                      {notificationLogs[0].status}
                    </Badge>
                  </div>
                  {notificationLogs[0].summary && (
                    <div className="pt-3 border-t border-[#2d3748] space-y-2 text-sm">
                      <p className="text-gray-400">Last Execution Summary:</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-gray-500">Sent:</span>
                          <span className="text-green-400 ml-2">{notificationLogs[0].summary.notifications_sent}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Failed:</span>
                          <span className="text-red-400 ml-2">{notificationLogs[0].summary.notifications_failed}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Overdue:</span>
                          <span className="text-amber-400 ml-2">{notificationLogs[0].summary.overdue}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Upcoming:</span>
                          <span className="text-blue-400 ml-2">
                            {(notificationLogs[0].summary.upcoming_7_days || 0) +
                              (notificationLogs[0].summary.upcoming_3_days || 0) +
                              (notificationLogs[0].summary.upcoming_1_day || 0)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No execution logs yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Instance Generation Job */}
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-purple-500" />
                Instance Generation
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {instanceLogs[0] ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Last Run</span>
                    <span className="text-white text-sm">
                      {format(new Date(instanceLogs[0].execution_time), 'MMM d, h:mm a')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Status</span>
                    <Badge className={
                      instanceLogs[0].status === 'success'
                        ? 'bg-green-500/20 text-green-500'
                        : 'bg-red-500/20 text-red-500'
                    }>
                      {instanceLogs[0].status === 'success' ? (
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                      ) : (
                        <XCircle className="w-3 h-3 mr-1" />
                      )}
                      {instanceLogs[0].status}
                    </Badge>
                  </div>
                  {instanceLogs[0].summary && (
                    <div className="pt-3 border-t border-[#2d3748] space-y-2 text-sm">
                      <p className="text-gray-400">Last Execution Summary:</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-gray-500">WO Created:</span>
                          <span className="text-green-400 ml-2">{instanceLogs[0].summary.work_orders_created}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Insp Created:</span>
                          <span className="text-green-400 ml-2">{instanceLogs[0].summary.inspections_created}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">WO Checked:</span>
                          <span className="text-blue-400 ml-2">{instanceLogs[0].summary.work_orders_checked}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Insp Checked:</span>
                          <span className="text-blue-400 ml-2">{instanceLogs[0].summary.inspections_checked}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <RefreshCw className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No execution logs yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Execution History */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Recent Executions</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-2">
              {executionLogs.slice(0, 20).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]"
                >
                  <div className="flex items-center gap-3 flex-1">
                    {log.status === 'success' ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">
                        {log.job_name === 'checkMaintenanceNotifications' ? 'Notification Check' : 'Instance Generation'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {format(new Date(log.execution_time), 'MMM d, yyyy h:mm a')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">{log.execution_duration_ms}ms</span>
                    <Badge className={
                      log.status === 'success'
                        ? 'bg-green-500/20 text-green-500'
                        : 'bg-red-500/20 text-red-500'
                    }>
                      {log.status}
                    </Badge>
                  </div>
                </div>
              ))}
              {executionLogs.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Activity className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No execution logs yet</p>
                  <p className="text-sm mt-2">Run manual tests from Settings to see logs appear here</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}