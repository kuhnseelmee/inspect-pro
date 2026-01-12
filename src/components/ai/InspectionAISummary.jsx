import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Loader2, AlertTriangle, CheckCircle2, TrendingUp, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

export default function InspectionAISummary({ inspectionId }) {
  const [summary, setSummary] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateSummary = async () => {
    setIsGenerating(true);
    try {
      const response = await dataClient.functions.invoke('summarizeInspection', {
        inspection_id: inspectionId
      });

      if (response.data.success) {
        setSummary(response.data.summary);
        toast.success('AI summary generated');
      } else {
        toast.error(response.data.error || 'Failed to generate summary');
      }
    } catch (error) {
      console.error('Error generating summary:', error);
      toast.error('Failed to generate summary');
    } finally {
      setIsGenerating(false);
    }
  };

  if (!summary) {
    return (
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardContent className="p-6 text-center">
          <Sparkles className="w-12 h-12 text-purple-500 mx-auto mb-3" />
          <h3 className="font-semibold text-white mb-2">AI-Powered Summary</h3>
          <p className="text-sm text-gray-400 mb-4">
            Get an instant executive summary with critical issues, recommendations, and cost estimates
          </p>
          <Button
            onClick={generateSummary}
            disabled={isGenerating}
            className="bg-purple-500 hover:bg-purple-600"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing Inspection...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate AI Summary
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const ratingConfig = {
    excellent: { color: 'bg-green-500/20 text-green-400', icon: CheckCircle2 },
    good: { color: 'bg-emerald-500/20 text-emerald-400', icon: CheckCircle2 },
    fair: { color: 'bg-amber-500/20 text-amber-400', icon: AlertTriangle },
    poor: { color: 'bg-orange-500/20 text-orange-400', icon: AlertTriangle },
    critical: { color: 'bg-red-500/20 text-red-400', icon: AlertTriangle }
  };

  const rating = ratingConfig[summary.overall_condition_rating] || ratingConfig.fair;
  const RatingIcon = rating.icon;

  return (
    <div className="space-y-4">
      {/* Executive Summary */}
      <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20">
        <CardHeader className="border-b border-purple-500/20">
          <CardTitle className="text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            AI Executive Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Badge className={rating.color + ' text-lg px-3 py-1'}>
              <RatingIcon className="w-4 h-4 mr-2" />
              {summary.overall_condition_rating.toUpperCase()}
            </Badge>
            <Badge className="bg-blue-500/20 text-blue-400">
              {summary.condition_percentage}% Good Condition
            </Badge>
          </div>
          
          <p className="text-gray-300 leading-relaxed">
            {summary.executive_summary}
          </p>

          <div className="grid grid-cols-4 gap-3 pt-3 border-t border-purple-500/20">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{summary.statistics.total_items}</p>
              <p className="text-xs text-gray-400">Total Items</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-400">{summary.statistics.ok_items}</p>
              <p className="text-xs text-gray-400">Good</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-400">{summary.statistics.minor_issues}</p>
              <p className="text-xs text-gray-400">Minor</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-400">{summary.statistics.major_issues}</p>
              <p className="text-xs text-gray-400">Major</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Critical Issues */}
      {summary.critical_issues?.length > 0 && (
        <Card className="bg-[#151b23] border-red-500/30">
          <CardHeader className="border-b border-red-500/30 bg-red-500/5">
            <CardTitle className="text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Critical Issues ({summary.critical_issues.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3">
            {summary.critical_issues.map((issue, idx) => (
              <div key={idx} className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h4 className="font-semibold text-white">{issue.issue}</h4>
                  <Badge className={
                    issue.severity === 'high' 
                      ? 'bg-red-500/20 text-red-400'
                      : issue.severity === 'medium'
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-blue-500/20 text-blue-400'
                  }>
                    {issue.severity}
                  </Badge>
                </div>
                <p className="text-sm text-gray-400 mb-2">📍 {issue.location}</p>
                <p className="text-sm text-gray-300 mb-2">{issue.recommended_action}</p>
                {issue.estimated_cost && (
                  <div className="flex items-center gap-2 text-sm text-emerald-400">
                    <DollarSign className="w-4 h-4" />
                    Estimated Cost: {issue.estimated_cost}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Positive Findings */}
      {summary.positive_findings?.length > 0 && (
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              Positive Findings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ul className="space-y-2">
              {summary.positive_findings.map((finding, idx) => (
                <li key={idx} className="flex items-start gap-2 text-gray-300">
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  <span className="text-sm">{finding}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {summary.recommendations?.length > 0 && (
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3">
            {summary.recommendations.map((rec, idx) => (
              <div key={idx} className="p-3 bg-[#1a2128] rounded border border-[#2d3748]">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="font-medium text-white text-sm">{rec.category}</h4>
                  <Badge className={
                    rec.priority === 'immediate' 
                      ? 'bg-red-500/20 text-red-400 text-xs'
                      : rec.priority === 'short_term'
                      ? 'bg-amber-500/20 text-amber-400 text-xs'
                      : 'bg-blue-500/20 text-blue-400 text-xs'
                  }>
                    {rec.priority.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-sm text-gray-300 mb-1">{rec.recommendation}</p>
                {rec.estimated_cost && (
                  <p className="text-xs text-gray-400">Est. Cost: {rec.estimated_cost}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Compliance Notes */}
      {summary.compliance_notes && (
        <Card className="bg-[#151b23] border-amber-500/30">
          <CardHeader className="border-b border-amber-500/30 bg-amber-500/5">
            <CardTitle className="text-white flex items-center gap-2 text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Compliance & Safety Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <p className="text-sm text-gray-300">{summary.compliance_notes}</p>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button
          onClick={generateSummary}
          disabled={isGenerating}
          variant="outline"
          size="sm"
          className="border-[#2d3748] text-gray-300"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Regenerate Summary
        </Button>
      </div>
    </div>
  );
}