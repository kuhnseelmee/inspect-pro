import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Database,
  CheckCircle2,
  XCircle,
  Loader2,
  Upload,
  PlayCircle,
  RefreshCw,
  Table,
  FileDown
} from 'lucide-react';
import { toast } from 'sonner';

export default function SnowflakeIntegration() {
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [customQuery, setCustomQuery] = useState('SELECT CURRENT_TIMESTAMP()');
  const [queryResults, setQueryResults] = useState(null);
  const [tables, setTables] = useState([]);
  const [selectedEntity, setSelectedEntity] = useState('Property');
  const [tableName, setTableName] = useState('INSPECT_PRO_PROPERTIES');

  const testConnectionMutation = useMutation({
    mutationFn: async () => {
      const { data: result } = await dataClient.functions.invoke('snowflakeIntegration', {
        action: 'test_connection'
      });
      return result;
    },
    onSuccess: (data) => {
      setConnectionStatus(data);
      toast.success('Connected to Snowflake successfully');
    },
    onError: (error) => {
      toast.error('Connection failed: ' + error.message);
      setConnectionStatus({ success: false, error: error.message });
    }
  });

  const executeQueryMutation = useMutation({
    mutationFn: async (query) => {
      const { data: result } = await dataClient.functions.invoke('snowflakeIntegration', {
        action: 'execute_query',
        query
      });
      return result;
    },
    onSuccess: (data) => {
      setQueryResults(data);
      toast.success(`Query executed: ${data.row_count} rows returned`);
    },
    onError: (error) => {
      toast.error('Query failed: ' + error.message);
    }
  });

  const listTablesMutation = useMutation({
    mutationFn: async () => {
      const { data: result } = await dataClient.functions.invoke('snowflakeIntegration', {
        action: 'list_tables'
      });
      return result;
    },
    onSuccess: (data) => {
      setTables(data.tables || []);
      toast.success(`Found ${data.count} tables`);
    }
  });

  const exportEntityMutation = useMutation({
    mutationFn: async ({ entityName, tableName }) => {
      const { data: result } = await dataClient.functions.invoke('snowflakeIntegration', {
        action: 'export_entity',
        entity_name: entityName,
        table_name: tableName
      });
      return result;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      listTablesMutation.mutate();
    },
    onError: (error) => {
      toast.error('Export failed: ' + error.message);
    }
  });

  const syncAllMutation = useMutation({
    mutationFn: async () => {
      const { data: result } = await dataClient.functions.invoke('snowflakeIntegration', {
        action: 'sync_all_entities'
      });
      return result;
    },
    onSuccess: (data) => {
      toast.success(`Synced ${data.total_synced} total rows`);
      listTablesMutation.mutate();
    }
  });

  const entities = [
    'Property',
    'Document',
    'WorkOrder',
    'Inspection',
    'Staff',
    'Lease',
    'EntryNotice'
  ];

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Snowflake Integration</h1>
          <p className="text-gray-400">Export InspectPro data to Snowflake for analytics and reporting</p>
        </div>

        {/* Connection Test */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-500" />
              Connection Status
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {connectionStatus === null ? (
              <div>
                <p className="text-gray-400 mb-4">Test your Snowflake connection before syncing data</p>
                <Button
                  onClick={() => testConnectionMutation.mutate()}
                  disabled={testConnectionMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {testConnectionMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                  )}
                  Test Connection
                </Button>
              </div>
            ) : connectionStatus.success ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="text-green-400 font-semibold">Connected Successfully</span>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Account</p>
                    <p className="text-sm text-white">{connectionStatus.connection_info?.account}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Warehouse</p>
                    <p className="text-sm text-white">{connectionStatus.connection_info?.warehouse}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Database</p>
                    <p className="text-sm text-white">{connectionStatus.connection_info?.database}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => testConnectionMutation.mutate()}
                  className="border-[#2d3748] text-gray-400"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retest
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-500" />
                  <span className="text-red-400 font-semibold">Connection Failed</span>
                </div>
                <p className="text-sm text-gray-400">{connectionStatus.error}</p>
                <Button
                  size="sm"
                  onClick={() => testConnectionMutation.mutate()}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Retry
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Sync */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-emerald-500" />
              Quick Data Export
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Entity to Export</label>
                <select
                  value={selectedEntity}
                  onChange={(e) => {
                    setSelectedEntity(e.target.value);
                    setTableName(`INSPECT_PRO_${e.target.value.toUpperCase()}`);
                  }}
                  className="w-full px-3 py-2 bg-[#1a2128] border-2 border-[#2d3748] rounded-lg text-white"
                >
                  {entities.map(entity => (
                    <option key={entity} value={entity}>{entity}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Snowflake Table Name</label>
                <Input
                  value={tableName}
                  onChange={(e) => setTableName(e.target.value)}
                  className="bg-[#1a2128] border-[#2d3748] text-white"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => exportEntityMutation.mutate({ entityName: selectedEntity, tableName })}
                disabled={exportEntityMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {exportEntityMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <FileDown className="w-4 h-4 mr-2" />
                )}
                Export {selectedEntity}
              </Button>

              <Button
                onClick={() => syncAllMutation.mutate()}
                disabled={syncAllMutation.isPending}
                variant="outline"
                className="border-purple-500/30 text-purple-400"
              >
                {syncAllMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                Sync All Entities
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Custom Query */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <PlayCircle className="w-5 h-5 text-cyan-500" />
              Custom SQL Query
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <Textarea
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
              placeholder="Enter SQL query..."
              className="bg-[#1a2128] border-[#2d3748] text-white font-mono text-sm"
              rows={4}
            />
            <Button
              onClick={() => executeQueryMutation.mutate(customQuery)}
              disabled={executeQueryMutation.isPending}
              className="bg-cyan-600 hover:bg-cyan-700"
            >
              {executeQueryMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <PlayCircle className="w-4 h-4 mr-2" />
              )}
              Execute Query
            </Button>

            {queryResults && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <Badge className="bg-cyan-500/20 text-cyan-400">
                    {queryResults.row_count} rows
                  </Badge>
                </div>
                <div className="overflow-x-auto">
                  <pre className="bg-[#0a0e14] p-4 rounded-lg text-xs text-gray-300 overflow-auto max-h-96">
                    {JSON.stringify(queryResults.rows, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Table List */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2">
                <Table className="w-5 h-5 text-amber-500" />
                Snowflake Tables ({tables.length})
              </CardTitle>
              <Button
                size="sm"
                onClick={() => listTablesMutation.mutate()}
                disabled={listTablesMutation.isPending}
                variant="outline"
                className="border-[#2d3748] text-gray-400"
              >
                {listTablesMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {tables.length === 0 ? (
              <p className="text-gray-400 text-center py-8">
                No tables found. Export data to create tables.
              </p>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tables.map((table, idx) => (
                  <Card key={idx} className="bg-[#1a2128] border-[#2d3748]">
                    <CardContent className="p-4">
                      <h4 className="text-white font-semibold mb-2">{table.name}</h4>
                      <div className="space-y-1 text-xs">
                        <p className="text-gray-400">
                          <span className="text-gray-500">Schema:</span> {table.schema}
                        </p>
                        <p className="text-gray-400">
                          <span className="text-gray-500">Rows:</span> {table.rows || 0}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
