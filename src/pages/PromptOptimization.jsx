import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  Zap, 
  CheckCircle2, 
  XCircle, 
  RefreshCw,
  Lightbulb,
  BarChart3,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';

export default function PromptOptimization() {
  const queryClient = useQueryClient();
  const [selectedModule, setSelectedModule] = useState(null);

  const { data: feedback = [] } = useQuery({
    queryKey: ['all-feedback'],
    queryFn: () => dataClient.entities.AIEnrichmentFeedback.list('-created_date', 500)
  });

  const optimizeMutation = useMutation({
    mutationFn: async (moduleName) => {
      const result = await dataClient.functions.invoke('promptOptimizer', {
        module_name: moduleName,
        min_feedback_count: 20
      });
      return result.data;
    },
    onSuccess: (data) => {
      setSelectedModule(data);
      toast.success('Optimization analysis complete');
    },
    onError: (error) => {
      toast.error('Optimization failed: ' + error.message);
    }
  });

  // Group feedback by module
  const moduleStats = React.useMemo(() => {
    const stats = {};
    for (const f of feedback) {
      if (!stats[f.module_name]) {
        stats[f.module_name] = {
          total: 0,
          accepted: 0,
          rejected: 0,
          modified: 0,
          auto_applied: 0
        };
      }
      stats[f.module_name].total++;
      stats[f.module_name][f.feedback_type]++;
    }
    return stats;
  }, [feedback]);

  const modules = Object.keys(moduleStats);

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-indigo-500" />
            <div>
              <h1 className="text-3xl font-bold text-white">Prompt Optimization</h1>
              <p className="text-gray-400">Continuous learning and improvement for AI modules</p>
            </div>
          </div>
        </div>

        {/* Module Selection */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Module Performance</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {modules.map(module => {
                const stats = moduleStats[module];
                const acceptanceRate = ((stats.accepted + stats.auto_applied) / stats.total) * 100;
                
                return (
                  <button
                    key={module}
                    onClick={() => optimizeMutation.mutate(module)}
                    disabled={optimizeMutation.isPending || stats.total < 20}
                    className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748] hover:border-indigo-500/50 transition text-left"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <Zap className="w-5 h-5 text-indigo-500" />
                      <Badge className={`${
                        acceptanceRate >= 80 ? 'bg-emerald-500/20 text-emerald-400' :
                        acceptanceRate >= 60 ? 'bg-blue-500/20 text-blue-400' :
                        'bg-amber-500/20 text-amber-400'
                      }`}>
                        {acceptanceRate.toFixed(0)}%
                      </Badge>
                    </div>
                    <h3 className="text-white font-medium mb-2 text-sm">{module}</h3>
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                      <div>Total: {stats.total}</div>
                      <div>Auto: {stats.auto_applied}</div>
                      <div>Accepted: {stats.accepted}</div>
                      <div>Rejected: {stats.rejected}</div>
                    </div>
                    {stats.total < 20 && (
                      <div className="mt-2 text-xs text-amber-400">
                        Need {20 - stats.total} more samples
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Optimization Results */}
        {selectedModule && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="border-b border-[#2d3748]">
              <CardTitle className="text-white flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                Optimization Analysis: {selectedModule.module_name || 'Module'}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Acceptance Rate */}
              <div className="p-4 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/30 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Overall Acceptance Rate</span>
                  <span className="text-3xl font-bold text-indigo-400">
                    {(selectedModule.acceptance_rate * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Confidence Analysis */}
              <div>
                <h3 className="text-sm font-semibold text-gray-400 mb-3">Confidence Calibration</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {Object.entries(selectedModule.confidence_analysis || {}).map(([range, data]) => {
                    const rate = data.total > 0 ? (data.accepted / data.total) * 100 : 0;
                    return (
                      <div key={range} className="p-3 bg-[#1a2128] rounded-lg">
                        <div className="text-xs text-gray-500 mb-1">
                          {range.replace(/_/g, ' ').toUpperCase()}
                        </div>
                        <div className="text-2xl font-bold text-white mb-1">
                          {rate.toFixed(0)}%
                        </div>
                        <div className="text-xs text-gray-400">
                          {data.accepted}/{data.total} accepted
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recommendations */}
              {selectedModule.recommendations && selectedModule.recommendations.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 mb-3">AI Recommendations</h3>
                  <div className="space-y-2">
                    {selectedModule.recommendations.map((rec, idx) => (
                      <div key={idx} className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                        <div className="flex items-start gap-2 mb-2">
                          <Badge className={`${
                            rec.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                            rec.priority === 'medium' ? 'bg-amber-500/20 text-amber-400' :
                            'bg-blue-500/20 text-blue-400'
                          }`}>
                            {rec.priority}
                          </Badge>
                          <span className="text-xs text-gray-500">{rec.category}</span>
                        </div>
                        <p className="text-sm text-white mb-1">{rec.recommendation}</p>
                        <p className="text-xs text-gray-400">Impact: {rec.impact}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested Thresholds */}
              {selectedModule.suggested_thresholds && (
                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <h3 className="text-sm font-semibold text-blue-400 mb-3">Suggested Threshold Adjustments</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-gray-400">Auto-Apply Threshold</span>
                      <p className="text-2xl font-bold text-white">
                        {selectedModule.suggested_thresholds.auto_apply_threshold}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-gray-400">Suggestion Threshold</span>
                      <p className="text-2xl font-bold text-white">
                        {selectedModule.suggested_thresholds.suggestion_threshold}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Prompt Improvements */}
              {selectedModule.prompt_improvements && selectedModule.prompt_improvements.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 mb-3">Prompt Improvement Suggestions</h3>
                  <ul className="space-y-2">
                    {selectedModule.prompt_improvements.map((improvement, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        <span>{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}