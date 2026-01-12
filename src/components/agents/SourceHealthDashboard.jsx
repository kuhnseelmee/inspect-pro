import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  FileText,
  Loader2,
  AlertCircle,
  TrendingUp,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';

export default function SourceHealthDashboard({ knowledgeSources }) {
  const queryClient = useQueryClient();
  const [scanResults, setScanResults] = useState(null);

  const scanMutation = useMutation({
    mutationFn: async (sourceId) => {
      const response = await dataClient.functions.invoke('scanKnowledgeSources', {
        source_id: sourceId
      });
      return response.data;
    },
    onSuccess: (data) => {
      setScanResults(data);
      queryClient.invalidateQueries({ queryKey: ['knowledge-sources'] });
      if (data.tasks_created > 0) {
        toast.success(`Scan complete: ${data.tasks_created} task(s) created`);
      } else {
        toast.success('Scan complete: No issues found');
      }
    },
    onError: (error) => {
      toast.error('Scan failed: ' + error.message);
    }
  });

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'text-red-400 bg-red-500/20';
      case 'high': return 'text-orange-400 bg-orange-500/20';
      case 'medium': return 'text-amber-400 bg-amber-500/20';
      case 'low': return 'text-blue-400 bg-blue-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getHealthColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-4">
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="border-b border-[#2d3748]">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white">Source Health Monitor</CardTitle>
            <Button
              onClick={() => scanMutation.mutate(null)}
              disabled={scanMutation.isPending}
              size="sm"
              className="bg-purple-500 hover:bg-purple-600"
            >
              {scanMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Scan All Sources
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {!scanResults ? (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 mb-4">Run a scan to check source health</p>
              <p className="text-xs text-gray-500">
                Scans check for missing embeddings, expired documents, low quality, and outdated content
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-[#1a2128] p-3 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">Avg Health</p>
                  <p className={`text-2xl font-bold ${getHealthColor(scanResults.average_health_score)}`}>
                    {scanResults.average_health_score}%
                  </p>
                </div>
                <div className="bg-[#1a2128] p-3 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">Total Issues</p>
                  <p className="text-2xl font-bold text-white">{scanResults.total_issues}</p>
                </div>
                <div className="bg-[#1a2128] p-3 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">Critical</p>
                  <p className="text-2xl font-bold text-red-400">{scanResults.critical_issues}</p>
                </div>
                <div className="bg-[#1a2128] p-3 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">Tasks</p>
                  <p className="text-2xl font-bold text-emerald-400">{scanResults.tasks_created}</p>
                </div>
              </div>

              {/* Source Results */}
              <div className="space-y-3">
                {scanResults.results.map((result) => (
                  <Card key={result.source_id} className="bg-[#1a2128] border-[#2d3748]">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-white font-semibold">{result.source_name}</h4>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">Health:</span>
                          <span className={`text-lg font-bold ${getHealthColor(result.health_score)}`}>
                            {result.health_score}%
                          </span>
                        </div>
                      </div>

                      <Progress 
                        value={result.health_score} 
                        className="h-2 mb-3"
                      />

                      {result.issues.length === 0 ? (
                        <div className="flex items-center gap-2 text-sm text-green-400">
                          <CheckCircle2 className="w-4 h-4" />
                          No issues found
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {result.issues.map((issue, idx) => (
                            <div 
                              key={idx}
                              className={`flex items-start gap-2 p-2 rounded-lg ${getSeverityColor(issue.severity)}`}
                            >
                              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                              <div className="flex-1">
                                <p className="text-sm font-medium">{issue.message}</p>
                                <p className="text-xs opacity-75 mt-1">
                                  Severity: {issue.severity} • Type: {issue.type}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {result.recommendations.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-[#2d3748] space-y-2">
                          <p className="text-xs font-semibold text-gray-400">RECOMMENDATIONS</p>
                          {result.recommendations.map((rec, idx) => (
                            <div key={idx} className="bg-blue-500/10 p-2 rounded-lg">
                              <p className="text-sm text-blue-400">{rec.message}</p>
                              {rec.documents && (
                                <div className="mt-2 space-y-1">
                                  {rec.documents.slice(0, 3).map(doc => (
                                    <div key={doc.id} className="text-xs text-gray-400">
                                      • {doc.title}
                                      {doc.relevance_reason && (
                                        <span className="text-gray-500"> - {doc.relevance_reason}</span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                              {rec.gaps && (
                                <div className="mt-2 space-y-1">
                                  {rec.gaps.map((gap, gIdx) => (
                                    <div key={gIdx} className="text-xs text-gray-400">
                                      • {gap.gap_type}: {gap.description}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              {scanResults.tasks_created > 0 && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <p className="text-sm font-semibold text-emerald-400">
                      {scanResults.tasks_created} task(s) created for review
                    </p>
                  </div>
                  <Link 
                    to={createPageUrl('Dashboard')}
                    className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    View tasks in Dashboard
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              )}

              <p className="text-xs text-gray-500 text-center">
                Last scanned: {new Date(scanResults.scan_timestamp).toLocaleString()}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}