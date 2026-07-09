import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSignalLedger } from '@/contexts/SignalLedgerContext';
import { data as dataClient } from '@/api/dataClient';
import {
  canAccessSignalLedgerView,
  canManageSignalLedgerConnection,
  canWriteSignalLedgerView,
  getSignalLedgerAllowedViews,
  getSignalLedgerRoleLabel,
} from '@/utils/signalLedger';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Link2,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Plug2,
  Unplug,
  Clock3,
  FileText,
  TriangleAlert,
  CheckCircle2,
  ListTodo,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';

const formatTimestamp = (value) => {
  if (!value) return 'Unavailable';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
};

const previewItems = (items, limit = 5) => (Array.isArray(items) ? items.slice(0, limit) : []);

const CardList = ({ items, emptyLabel, error, renderItem }) => {
  const visibleItems = previewItems(items);

  if (error) {
    return (
      <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
        {error}
      </div>
    );
  }

  if (visibleItems.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#2d3748] bg-[#11161d] p-4 text-sm text-gray-400">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {visibleItems.map((item, index) => (
        <div key={item.id || item.event_id || item.evidence_id || index} className="rounded-lg border border-[#2d3748] bg-[#11161d] p-4">
          {renderItem(item)}
        </div>
      ))}
    </div>
  );
};

const VIEW_CONFIG = [
  { id: 'timeline', label: 'Timeline' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'audits', label: 'Audits' },
  { id: 'status', label: 'Status' },
  { id: 'tasks', label: 'Tasks' },
];

export default function Integrations() {
  const { user } = useAuth();
  const {
    connection,
    loading: connectionLoading,
    error: connectionError,
    isConnected,
    accessLevel,
    roleLabel,
    connect,
    refreshConnection,
    disconnect,
  } = useSignalLedger();
  const allowedViews = connection?.allowedViews || getSignalLedgerAllowedViews(connection);
  const canView = (viewName) => canAccessSignalLedgerView(connection, viewName);
  const canWrite = (viewName) => canWriteSignalLedgerView(connection, viewName);

  const [formData, setFormData] = useState({
    baseUrl: connection?.baseUrl || '',
    tenantId: connection?.tenantId || '',
    accountId: connection?.accountId || '',
    connectionToken: '',
    connectionCode: '',
    label: connection?.label || 'Inspect Pro',
  });

  React.useEffect(() => {
    setFormData((current) => ({
      ...current,
      baseUrl: connection?.baseUrl || current.baseUrl,
      tenantId: connection?.tenantId || current.tenantId,
      accountId: connection?.accountId || current.accountId,
      label: connection?.label || current.label || 'Inspect Pro',
    }));
  }, [connection?.baseUrl, connection?.tenantId, connection?.accountId, connection?.label]);

  const canManageConnection = canManageSignalLedgerConnection(connection || {});

  const connectMutation = useMutation({
    mutationFn: async (payload) => connect(payload),
    onSuccess: () => {
      setFormData((current) => ({
        ...current,
        connectionToken: '',
        connectionCode: '',
      }));
      toast.success('SignalLedger connected successfully');
    },
    onError: (error) => {
      toast.error(`Failed to connect SignalLedger: ${error.message}`);
    },
  });

  const refreshMutation = useMutation({
    mutationFn: async () => refreshConnection(),
    onSuccess: () => {
      toast.success('SignalLedger connection verified');
    },
    onError: (error) => {
      toast.error(`Failed to verify SignalLedger: ${error.message}`);
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async () => disconnect(),
    onSuccess: () => {
      toast.success('SignalLedger disconnected');
    },
    onError: (error) => {
      toast.error(`Failed to disconnect SignalLedger: ${error.message}`);
    },
  });

  const timelineQuery = useQuery({
    queryKey: ['signalledger', 'timeline', connection?.connectionId || connection?.tenantId || user?.id],
    queryFn: () => dataClient.integrations.SignalLedger.timeline.list({ limit: 25 }),
    enabled: isConnected && canView('timeline'),
    retry: false,
    refetchInterval: 30000,
  });

  const evidenceQuery = useQuery({
    queryKey: ['signalledger', 'evidence', connection?.connectionId || connection?.tenantId || user?.id],
    queryFn: () => dataClient.integrations.SignalLedger.evidence.list({ limit: 20 }),
    enabled: isConnected && canView('evidence'),
    retry: false,
  });

  const auditsQuery = useQuery({
    queryKey: ['signalledger', 'audits', connection?.connectionId || connection?.tenantId || user?.id],
    queryFn: () => dataClient.integrations.SignalLedger.audits.list({ limit: 20 }),
    enabled: isConnected && canView('audits'),
    retry: false,
  });

  const statusQuery = useQuery({
    queryKey: ['signalledger', 'status', connection?.connectionId || connection?.tenantId || user?.id],
    queryFn: () => dataClient.integrations.SignalLedger.status.list({ limit: 20 }),
    enabled: isConnected && canView('status'),
    retry: false,
    refetchInterval: 15000,
  });

  const tasksQuery = useQuery({
    queryKey: ['signalledger', 'tasks', connection?.connectionId || connection?.tenantId || user?.id],
    queryFn: () => dataClient.integrations.SignalLedger.tasks.list({ limit: 20 }),
    enabled: isConnected && canView('tasks'),
    retry: false,
  });

  const handleConnect = (event) => {
    event.preventDefault();
    connectMutation.mutate(formData);
  };

  const handleRefresh = () => {
    refreshMutation.mutate();
  };

  const handleDisconnect = () => {
    disconnectMutation.mutate();
  };

  const isBusy = connectMutation.isPending || refreshMutation.isPending || disconnectMutation.isPending || connectionLoading;

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold text-white md:text-4xl">Integrations</h1>
            <p className="max-w-2xl text-gray-400">
              Connect Inspect Pro to SignalLedger for timeline, evidence, audit, and operational status views while keeping local login in Supabase.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="border-[#2d3748] bg-[#151b23] text-gray-300 hover:bg-[#1a2128] hover:text-white"
              onClick={handleRefresh}
              disabled={!isConnected || refreshMutation.isPending}
            >
              {refreshMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
              Verify
            </Button>
            <Button
              variant="outline"
              className="border-[#2d3748] bg-[#151b23] text-gray-300 hover:bg-[#1a2128] hover:text-white"
              onClick={handleDisconnect}
              disabled={!connection || disconnectMutation.isPending}
            >
              {disconnectMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Unplug className="mr-2 h-4 w-4" />}
              Disconnect
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card className="border-[#2d3748] bg-[#151b23]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Connection</p>
                  <p className="mt-1 text-lg font-semibold text-white">{isConnected ? 'Connected' : connection?.status || 'Disconnected'}</p>
                </div>
                <Plug2 className={`h-8 w-8 ${isConnected ? 'text-emerald-400' : 'text-gray-500'}`} />
              </div>
            </CardContent>
          </Card>
          <Card className="border-[#2d3748] bg-[#151b23]">
            <CardContent className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">SignalLedger Role</p>
              <p className="mt-1 text-lg font-semibold text-white">{roleLabel || getSignalLedgerRoleLabel(connection)}</p>
            </CardContent>
          </Card>
          <Card className="border-[#2d3748] bg-[#151b23]">
            <CardContent className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Access Level</p>
              <p className="mt-1 text-lg font-semibold text-white">{accessLevel}</p>
            </CardContent>
          </Card>
          <Card className="border-[#2d3748] bg-[#151b23]">
            <CardContent className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Connected User</p>
              <p className="mt-1 truncate text-lg font-semibold text-white">{user?.email || 'Not signed in'}</p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-[#2d3748] bg-[#151b23]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="flex items-center gap-2 text-white">
              <Link2 className="h-5 w-5 text-emerald-500" />
              SignalLedger Connection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 p-6">
            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <form onSubmit={handleConnect} className="space-y-4 rounded-xl border border-[#2d3748] bg-[#11161d] p-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="baseUrl" className="text-gray-300">SignalLedger URL</Label>
                    <Input
                      id="baseUrl"
                      value={formData.baseUrl}
                      onChange={(event) => setFormData({ ...formData, baseUrl: event.target.value })}
                      placeholder="https://signalledger.example.com"
                      className="border-[#2d3748] bg-[#151b23] text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="label" className="text-gray-300">Connection Label</Label>
                    <Input
                      id="label"
                      value={formData.label}
                      onChange={(event) => setFormData({ ...formData, label: event.target.value })}
                      placeholder="Inspect Pro"
                      className="border-[#2d3748] bg-[#151b23] text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tenantId" className="text-gray-300">Tenant / Account ID</Label>
                    <Input
                      id="tenantId"
                      value={formData.tenantId}
                      onChange={(event) => setFormData({ ...formData, tenantId: event.target.value })}
                      placeholder="tenant_123"
                      className="border-[#2d3748] bg-[#151b23] text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accountId" className="text-gray-300">Account Identifier</Label>
                    <Input
                      id="accountId"
                      value={formData.accountId}
                      onChange={(event) => setFormData({ ...formData, accountId: event.target.value })}
                      placeholder="account_456"
                      className="border-[#2d3748] bg-[#151b23] text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="connectionToken" className="text-gray-300">Connection Token</Label>
                  <Input
                    id="connectionToken"
                    type="password"
                    value={formData.connectionToken}
                    onChange={(event) => setFormData({ ...formData, connectionToken: event.target.value })}
                    placeholder="Paste the SignalLedger connection token"
                    className="border-[#2d3748] bg-[#151b23] text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="connectionCode" className="text-gray-300">Connection Code</Label>
                  <Input
                    id="connectionCode"
                    value={formData.connectionCode}
                    onChange={(event) => setFormData({ ...formData, connectionCode: event.target.value })}
                    placeholder="Optional one-time connection code"
                    className="border-[#2d3748] bg-[#151b23] text-white"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="submit"
                    disabled={isBusy || !formData.baseUrl || (!formData.tenantId && !formData.accountId) || (!formData.connectionToken && !formData.connectionCode)}
                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    {connectMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plug2 className="mr-2 h-4 w-4" />}
                    {isConnected ? 'Reconnect' : 'Connect'}
                  </Button>
                  <p className="text-sm text-gray-500">
                    The bearer token is stored only for the current inspect-pro user and org scope.
                  </p>
                </div>
              </form>

              <div className="space-y-4 rounded-xl border border-[#2d3748] bg-[#11161d] p-4">
                <div className="flex items-center gap-2">
                  {isConnected ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <ShieldAlert className="h-5 w-5 text-amber-500" />}
                  <h3 className="text-lg font-semibold text-white">{isConnected ? 'Verified connection' : 'Setup required'}</h3>
                </div>
                <div className="space-y-3 text-sm text-gray-400">
                  <p>
                    Local Supabase login still controls access to inspect-pro. SignalLedger only supplies connected operational data.
                  </p>
                  <div className="rounded-lg border border-[#2d3748] bg-[#151b23] p-3">
                    <div className="flex items-center justify-between">
                      <span>Tenant</span>
                      <span className="text-white">{connection?.tenantName || connection?.tenantId || 'Not set'}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span>Account</span>
                      <span className="text-white">{connection?.accountName || connection?.accountId || 'Not set'}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span>Verified</span>
                      <span className="text-white">{formatTimestamp(connection?.verifiedAt || connection?.connectedAt)}</span>
                    </div>
                  </div>
                  {connectionError && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-red-200">
                      {connectionError}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className={isConnected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}>
                    {isConnected ? 'Online' : 'Offline'}
                  </Badge>
                  <Badge className="bg-blue-500/20 text-blue-400">
                    {canManageConnection ? 'Management access' : 'Restricted access'}
                  </Badge>
                  {allowedViews.length > 0 && (
                    <Badge className="bg-violet-500/20 text-violet-400">
                      {allowedViews.length} view{allowedViews.length === 1 ? '' : 's'} enabled
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="timeline" className="space-y-4">
          <TabsList className="flex h-auto flex-wrap gap-2 bg-[#151b23] p-2">
            {VIEW_CONFIG.map((view) => (
              <TabsTrigger key={view.id} value={view.id} disabled={!canView(view.id)}>
                {view.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="timeline">
            <Card className="border-[#2d3748] bg-[#151b23]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="flex items-center gap-2 text-white">
                  <Clock3 className="h-5 w-5 text-cyan-400" />
                  Operational Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <CardList
                  items={timelineQuery.data}
                  error={timelineQuery.error?.message}
                  emptyLabel={
                    isConnected
                      ? canView('timeline')
                        ? 'No timeline events returned by SignalLedger yet.'
                        : 'Your SignalLedger role does not grant timeline access.'
                      : 'Connect SignalLedger to load timeline data.'
                  }
                  renderItem={(item) => (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-semibold text-white">{item.title || item.name || item.event_name || 'Timeline event'}</p>
                        <span className="text-xs text-gray-500">{formatTimestamp(item.timestamp || item.created_at || item.createdAt)}</span>
                      </div>
                      <p className="text-sm text-gray-400">{item.summary || item.description || item.message || 'No description provided.'}</p>
                    </div>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="evidence">
            <Card className="border-[#2d3748] bg-[#151b23]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="flex items-center gap-2 text-white">
                  <Eye className="h-5 w-5 text-violet-400" />
                  Evidence
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <CardList
                  items={evidenceQuery.data}
                  error={evidenceQuery.error?.message}
                  emptyLabel={
                    isConnected
                      ? canView('evidence')
                        ? 'No evidence records returned by SignalLedger yet.'
                        : 'Your SignalLedger role does not grant evidence access.'
                      : 'Connect SignalLedger to load evidence data.'
                  }
                  renderItem={(item) => (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-semibold text-white">{item.name || item.title || item.evidence_name || 'Evidence item'}</p>
                        <span className="text-xs text-gray-500">{formatTimestamp(item.captured_at || item.created_at || item.timestamp)}</span>
                      </div>
                      <p className="text-sm text-gray-400">{item.source || item.category || item.description || 'Evidence captured from SignalLedger.'}</p>
                      {item.status && <Badge className="bg-blue-500/20 text-blue-400">{item.status}</Badge>}
                    </div>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audits">
            <Card className="border-[#2d3748] bg-[#151b23]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="flex items-center gap-2 text-white">
                  <FileText className="h-5 w-5 text-emerald-400" />
                  Audit Summaries
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <CardList
                  items={auditsQuery.data}
                  error={auditsQuery.error?.message}
                  emptyLabel={
                    isConnected
                      ? canView('audits')
                        ? 'No audit summaries returned by SignalLedger yet.'
                        : 'Your SignalLedger role does not grant audit access.'
                      : 'Connect SignalLedger to load audit summaries.'
                  }
                  renderItem={(item) => (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-semibold text-white">{item.name || item.audit_name || item.title || 'Audit summary'}</p>
                        <span className="text-xs text-gray-500">{formatTimestamp(item.completed_at || item.created_at || item.timestamp)}</span>
                      </div>
                      <p className="text-sm text-gray-400">{item.summary || item.result || item.notes || 'No summary available.'}</p>
                      {item.score !== undefined && item.score !== null && (
                        <Badge className="bg-emerald-500/20 text-emerald-400">{item.score}%</Badge>
                      )}
                    </div>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="status">
            <Card className="border-[#2d3748] bg-[#151b23]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="flex items-center gap-2 text-white">
                  <TriangleAlert className="h-5 w-5 text-amber-400" />
                  Operational Status
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <CardList
                  items={statusQuery.data}
                  error={statusQuery.error?.message}
                  emptyLabel={
                    isConnected
                      ? canView('status')
                        ? 'No status records returned by SignalLedger yet.'
                        : 'Your SignalLedger role does not grant status access.'
                      : 'Connect SignalLedger to load status data.'
                  }
                  renderItem={(item) => (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-semibold text-white">{item.label || item.name || item.system || 'Status item'}</p>
                        <span className="text-xs text-gray-500">{formatTimestamp(item.updated_at || item.timestamp || item.created_at)}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="bg-blue-500/20 text-blue-400">{item.state || item.status || 'unknown'}</Badge>
                        {item.severity && <Badge className="bg-amber-500/20 text-amber-400">{item.severity}</Badge>}
                      </div>
                      <p className="text-sm text-gray-400">{item.message || item.description || 'No additional details.'}</p>
                    </div>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks">
            <Card className="border-[#2d3748] bg-[#151b23]">
              <CardHeader className="border-b border-[#2d3748]">
                <CardTitle className="flex items-center gap-2 text-white">
                  <ListTodo className="h-5 w-5 text-blue-400" />
                  Tasks and Work Items
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <CardList
                  items={tasksQuery.data}
                  error={tasksQuery.error?.message}
                  emptyLabel={
                    isConnected
                      ? canView('tasks')
                        ? 'No task records returned by SignalLedger yet.'
                        : canWrite('tasks')
                          ? 'You can manage tasks but no task records returned by SignalLedger yet.'
                          : 'Your SignalLedger role does not grant task access.'
                      : 'Connect SignalLedger to load task data.'
                  }
                  renderItem={(item) => (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-semibold text-white">{item.title || item.name || 'Task'}</p>
                        <span className="text-xs text-gray-500">{formatTimestamp(item.due_at || item.updated_at || item.created_at)}</span>
                      </div>
                      <p className="text-sm text-gray-400">{item.assignee || item.owner || item.summary || 'No assignee or summary provided.'}</p>
                      {item.status && <Badge className="bg-blue-500/20 text-blue-400">{item.status}</Badge>}
                    </div>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="border-[#2d3748] bg-[#151b23]">
          <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">Next step</h3>
              <p className="text-sm text-gray-400">
                Use the connected SignalLedger role to decide which data views should be editable versus read-only.
              </p>
            </div>
            <Button asChild className="bg-emerald-600 hover:bg-emerald-700">
              <Link to={createPageUrl('Settings')}>
                Back to Settings
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
