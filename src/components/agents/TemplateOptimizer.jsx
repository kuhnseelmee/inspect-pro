import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  TrendingUp,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Loader2,
  FileText,
  Target,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

export default function TemplateOptimizer({ template, onOptimized }) {
  const queryClient = useQueryClient();
  const [showOptimization, setShowOptimization] = useState(false);
  const [optimization, setOptimization] = useState(null);

  const { data: submissions = [] } = useQuery({
    queryKey: ['template-submissions', template.id],
    queryFn: () => dataClient.entities.FormSubmission.filter({ template_id: template.id }),
    enabled: !!template.id
  });

  const optimizeMutation = useMutation({
    mutationFn: async () => {
      const response = await dataClient.functions.invoke('optimizeTemplate', {
        template_id: template.id
      });
      return response.data;
    },
    onSuccess: (data) => {
      setOptimization(data);
      setShowOptimization(true);
      toast.success('Optimization analysis complete');
    },
    onError: (error) => {
      toast.error('Optimization failed: ' + error.message);
    }
  });

  const applyOptimizationMutation = useMutation({
    mutationFn: async () => {
      await dataClient.entities.FormTemplate.update(template.id, {
        extraction_prompt: optimization.optimized_template.extraction_prompt,
        extraction_schema: optimization.optimized_template.extraction_schema,
        version: optimization.optimized_template.version,
        optimization_metadata: optimization.optimized_template.optimization_metadata
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['form-templates'] });
      toast.success('Template optimized successfully');
      setShowOptimization(false);
      if (onOptimized) onOptimized();
    },
    onError: (error) => {
      toast.error('Failed to apply optimization: ' + error.message);
    }
  });

  const avgConfidence = submissions.length > 0
    ? Math.round((submissions.reduce((sum, s) => sum + (s.confidence_score || 0), 0) / submissions.length) * 100)
    : 0;

  const canOptimize = submissions.length >= 3;

  return (
    <>
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="border-b border-[#2d3748]">
          <CardTitle className="text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-500" />
            Template Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#1a2128] p-4 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">Submissions</p>
              <p className="text-2xl font-bold text-white">{submissions.length}</p>
            </div>
            <div className="bg-[#1a2128] p-4 rounded-lg">
              <p className="text-xs text-gray-400 mb-1">Avg Confidence</p>
              <p className={`text-2xl font-bold ${
                avgConfidence >= 80 ? 'text-emerald-500' :
                avgConfidence >= 60 ? 'text-amber-500' :
                'text-red-500'
              }`}>
                {avgConfidence}%
              </p>
            </div>
          </div>

          {/* Optimization Button */}
          {!canOptimize ? (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-amber-400 font-semibold">Not enough data</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Need at least 3 submissions to analyze performance. Current: {submissions.length}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <Button
              onClick={() => optimizeMutation.mutate()}
              disabled={optimizeMutation.isPending}
              className="w-full bg-purple-500 hover:bg-purple-600"
            >
              {optimizeMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing Performance...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Optimize Template with AI
                </>
              )}
            </Button>
          )}

          {/* Performance Indicators */}
          {avgConfidence > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <Target className="w-4 h-4 text-gray-500" />
                <span className="text-gray-400">Extraction Accuracy</span>
                <div className="flex-1 h-2 bg-[#1a2128] rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      avgConfidence >= 80 ? 'bg-emerald-500' :
                      avgConfidence >= 60 ? 'bg-amber-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${avgConfidence}%` }}
                  />
                </div>
                <span className="text-gray-400 font-mono">{avgConfidence}%</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Optimization Results Dialog */}
      {showOptimization && optimization && (
        <Dialog open={showOptimization} onOpenChange={setShowOptimization}>
          <DialogContent className="bg-[#151b23] border-[#2d3748] text-white max-w-4xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                Template Optimization Results
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              {/* Performance Summary */}
              <Card className="bg-[#1a2128] border-[#2d3748]">
                <CardContent className="p-4">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Submissions</p>
                      <p className="text-lg font-bold text-white">
                        {optimization.performance_summary.submissions_analyzed}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Current Accuracy</p>
                      <p className="text-lg font-bold text-amber-500">
                        {optimization.performance_summary.avg_confidence}%
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Expected Improvement</p>
                      <p className="text-lg font-bold text-emerald-500">
                        +{Math.round(optimization.optimization.estimated_accuracy_improvement * 100)}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Optimized Prompt */}
              <div>
                <Label className="text-gray-300 mb-2 block">Optimized Extraction Prompt</Label>
                <Textarea
                  value={optimization.optimization.optimized_extraction_prompt}
                  readOnly
                  className="bg-[#0a0e14] border-[#2d3748] text-gray-300 h-32 font-mono text-xs"
                />
              </div>

              {/* Field Improvements */}
              {optimization.optimization.field_improvements.length > 0 && (
                <div>
                  <Label className="text-gray-300 mb-2 block">
                    Field Improvements ({optimization.optimization.field_improvements.length})
                  </Label>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {optimization.optimization.field_improvements.map((field, idx) => (
                      <div key={idx} className="bg-[#1a2128] p-3 rounded-lg border border-[#2d3748]">
                        <div className="flex items-center gap-2 mb-2">
                          <code className="text-sm text-emerald-400">{field.field_name}</code>
                          {field.should_be_required !== undefined && (
                            <Badge className={field.should_be_required ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}>
                              {field.should_be_required ? 'Required' : 'Optional'}
                            </Badge>
                          )}
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className="flex gap-2">
                            <span className="text-gray-500">Before:</span>
                            <span className="text-gray-400">{field.current_description}</span>
                          </div>
                          <div className="flex gap-2 items-start">
                            <ArrowRight className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />
                            <div className="flex-1">
                              <span className="text-emerald-400">{field.improved_description}</span>
                              <p className="text-gray-500 mt-1 italic">{field.reasoning}</p>
                            </div>
                          </div>
                          {field.example_value && (
                            <div className="pt-2 border-t border-[#2d3748] mt-2">
                              <span className="text-gray-500">Example: </span>
                              <span className="text-blue-400">{field.example_value}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {optimization.optimization.overall_recommendations.length > 0 && (
                <div>
                  <Label className="text-gray-300 mb-2 block">Recommendations</Label>
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 space-y-2">
                    {optimization.optimization.overall_recommendations.map((rec, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-sm text-blue-400">
                        <Zap className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Apply Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowOptimization(false)}
                  className="flex-1 border-[#2d3748] text-gray-300"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => applyOptimizationMutation.mutate()}
                  disabled={applyOptimizationMutation.isPending}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                >
                  {applyOptimizationMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Applying...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Apply Optimization
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}