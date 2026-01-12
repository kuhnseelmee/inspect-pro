import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  Loader2, 
  AlertTriangle,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

export default function TemplateImprovements() {
  const [analysis, setAnalysis] = useState(null);

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const response = await dataClient.functions.invoke('analyzeTemplates', {});
      return response.data;
    },
    onSuccess: (data) => {
      setAnalysis(data);
      toast.success('Analysis complete');
    },
    onError: (error) => {
      toast.error('Analysis failed: ' + error.message);
    }
  });

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'bg-red-500/20 text-red-400';
      case 'medium': return 'bg-amber-500/20 text-amber-400';
      case 'low': return 'bg-blue-500/20 text-blue-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <Card className="bg-[#151b23] border-[#2d3748]">
      <CardHeader className="border-b border-[#2d3748]">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            Template Analysis & Improvements
          </CardTitle>
          <Button
            onClick={() => analyzeMutation.mutate()}
            disabled={analyzeMutation.isPending}
            size="sm"
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            {analyzeMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Analyze Templates
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {!analysis ? (
          <div className="text-center py-8">
            <TrendingUp className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 mb-2">Analyze existing templates for improvements</p>
            <p className="text-xs text-gray-500">
              Detects low performers, duplicates, and optimization opportunities
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Summary */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="bg-[#1a2128] p-3 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Templates</p>
                <p className="text-2xl font-bold text-white">{analysis.summary.total_templates}</p>
              </div>
              <div className="bg-[#1a2128] p-3 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Active</p>
                <p className="text-2xl font-bold text-emerald-400">{analysis.summary.active_templates}</p>
              </div>
              <div className="bg-[#1a2128] p-3 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Issues Found</p>
                <p className="text-2xl font-bold text-amber-400">{analysis.summary.total_recommendations}</p>
              </div>
              <div className="bg-[#1a2128] p-3 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Success Rate</p>
                <p className="text-2xl font-bold text-white">{analysis.summary.avg_success_rate}%</p>
              </div>
              <div className="bg-[#1a2128] p-3 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Submissions</p>
                <p className="text-2xl font-bold text-blue-400">{analysis.summary.total_submissions || 0}</p>
              </div>
            </div>

            {/* Recommendations */}
            {analysis.recommendations.length === 0 ? (
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-center">
                <CheckCircle2 className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <p className="text-sm text-green-400">All templates are optimized!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {analysis.recommendations.map((rec, idx) => (
                  <Card key={idx} className={`bg-[#1a2128] border-[#2d3748]`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3 mb-3">
                        <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className={getSeverityColor(rec.severity)}>
                              {rec.severity}
                            </Badge>
                            <span className="text-white font-semibold text-sm">{rec.message}</span>
                          </div>
                          {rec.action && (
                            <p className="text-xs text-gray-400 mt-1">Action: {rec.action}</p>
                          )}
                        </div>
                      </div>

                      {rec.templates && (
                        <div className="mt-3 space-y-2">
                          {rec.templates.map((t, tIdx) => (
                            <div key={tIdx} className="bg-[#0a0e14] p-2 rounded text-xs">
                              <div className="flex items-center justify-between">
                                <span className="text-white">{t.name}</span>
                                <div className="flex gap-2">
                                  {t.success_rate !== undefined && (
                                    <span className="text-emerald-400">{t.success_rate}% success</span>
                                  )}
                                  {t.avg_confidence !== undefined && (
                                    <span className="text-blue-400">{t.avg_confidence}% conf</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {rec.duplicates && (
                        <div className="mt-3 space-y-1">
                          {rec.duplicates.map((dup, dIdx) => (
                            <div key={dIdx} className="bg-[#0a0e14] p-2 rounded text-xs">
                              <p className="text-white">
                                {dup.template1} ↔ {dup.template2}
                              </p>
                              <p className="text-gray-400">
                                {dup.similarity}% similar • {dup.shared_fields.length} shared fields
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {rec.improvements && (
                        <div className="mt-3 space-y-2">
                          {rec.improvements.missing_fields?.length > 0 && (
                            <div className="bg-emerald-500/10 p-2 rounded">
                              <p className="text-xs text-emerald-400 font-semibold mb-1">
                                Suggested Fields to Add:
                              </p>
                              {rec.improvements.missing_fields.map((f, fIdx) => (
                                <p key={fIdx} className="text-xs text-gray-400">
                                  • {f.field_name} ({f.field_type}): {f.justification}
                                </p>
                              ))}
                            </div>
                          )}
                          {rec.improvements.improved_prompt && (
                            <div className="bg-blue-500/10 p-2 rounded">
                              <p className="text-xs text-blue-400 font-semibold mb-1">Improved Prompt:</p>
                              <p className="text-xs text-gray-400">{rec.improvements.improved_prompt}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {rec.categories && (
                        <div className="mt-3">
                          <p className="text-xs text-gray-400">
                            Missing: {rec.categories.join(', ')}
                          </p>
                        </div>
                      )}

                      {rec.insights && (
                        <div className="mt-3 space-y-2">
                          {rec.insights.map((insight, iIdx) => (
                            <div key={iIdx} className="bg-blue-500/10 p-2 rounded">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-blue-400 font-semibold">{insight.category}</span>
                                <div className="flex gap-2 text-xs">
                                  <span className="text-emerald-400">{insight.submission_count} submissions</span>
                                  <span className="text-amber-400">{insight.avg_confidence}% avg</span>
                                </div>
                              </div>
                              <p className="text-xs text-gray-400">{insight.suggestion}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <Button
              onClick={() => {
                setAnalysis(null);
                setSelectedFile(null);
              }}
              variant="outline"
              size="sm"
              className="w-full border-[#2d3748] text-gray-300"
            >
              Reset
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}