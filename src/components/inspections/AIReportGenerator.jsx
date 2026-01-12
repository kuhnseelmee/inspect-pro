import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Loader2, AlertTriangle, CheckCircle2, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function AIReportGenerator({ inspection, onReportGenerated }) {
  const [generating, setGenerating] = useState(false);
  const [report, setReport] = useState(null);
  const [editing, setEditing] = useState(false);

  const generateReport = async () => {
    setGenerating(true);
    try {
      // Prepare inspection data for AI
      const issuesList = [];
      const areasSummary = inspection.areas_data?.map(area => {
        const areaIssues = area.items?.filter(item => 
          item.condition === 'minor_issue' || item.condition === 'major_issue'
        ) || [];
        
        areaIssues.forEach(item => {
          issuesList.push({
            area: area.area_name,
            item: item.item_name,
            condition: item.condition,
            notes: item.notes,
            ai_analysis: item.ai_suggestions
          });
        });

        return {
          area: area.area_name,
          total_items: area.items?.length || 0,
          issues: areaIssues.length,
          ok_items: area.items?.filter(i => i.condition === 'ok').length || 0
        };
      }) || [];

      const prompt = `You are a professional property inspection report writer. Generate a comprehensive, formal inspection report based on the following data:

INSPECTION DETAILS:
- Type: ${inspection.inspection_type} inspection
- Date: ${new Date(inspection.scheduled_date).toLocaleDateString()}
- Status: ${inspection.status}

AREAS INSPECTED: ${areasSummary.length} areas
${areasSummary.map(a => `- ${a.area}: ${a.total_items} items (${a.ok_items} OK, ${a.issues} issues)`).join('\n')}

IDENTIFIED ISSUES:
${issuesList.map(issue => `
Area: ${issue.area} - Item: ${issue.item}
Condition: ${issue.condition.replace('_', ' ')}
Notes: ${issue.notes || 'No notes'}
AI Analysis: ${issue.ai_analysis ? JSON.stringify(issue.ai_analysis.detected_issues) : 'None'}
`).join('\n')}

Generate a professional report with the following sections:
1. Executive Summary (brief overview)
2. Inspection Overview (what was inspected)
3. Key Findings (major issues and concerns)
4. Detailed Area Reports (breakdown by area)
5. Risk Assessment (safety concerns, urgent repairs needed)
6. Recommendations (prioritized action items)
7. Conclusion

Use clear, professional language suitable for property managers and landlords. Be specific and factual.`;

      const aiResponse = await dataClient.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            executive_summary: { type: "string" },
            inspection_overview: { type: "string" },
            key_findings: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  severity: { type: "string", enum: ["low", "medium", "high", "critical"] },
                  description: { type: "string" },
                  location: { type: "string" }
                }
              }
            },
            area_reports: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  area_name: { type: "string" },
                  summary: { type: "string" },
                  issues: { type: "array", items: { type: "string" } }
                }
              }
            },
            risk_assessment: {
              type: "object",
              properties: {
                overall_risk_level: { type: "string", enum: ["low", "medium", "high"] },
                safety_concerns: { type: "array", items: { type: "string" } },
                urgent_repairs: { type: "array", items: { type: "string" } }
              }
            },
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  priority: { type: "string", enum: ["immediate", "short-term", "long-term"] },
                  action: { type: "string" },
                  estimated_cost_range: { type: "string" }
                }
              }
            },
            conclusion: { type: "string" }
          }
        }
      });

      setReport(aiResponse);
      if (onReportGenerated) {
        onReportGenerated(aiResponse);
      }
      toast.success('AI report generated successfully!');
    } catch (error) {
      toast.error('Failed to generate report: ' + error.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveEdits = () => {
    setEditing(false);
    if (onReportGenerated) {
      onReportGenerated(report);
    }
    toast.success('Report updated');
  };

  if (!report) {
    return (
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-emerald-500" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">AI Report Generation</h3>
          <p className="text-gray-400 mb-6">
            Generate a comprehensive professional report with AI analysis, risk assessment, and recommendations.
          </p>
          <Button
            onClick={generateReport}
            disabled={generating}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating Report...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate AI Report
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const severityConfig = {
    low: { color: 'bg-blue-500/20 text-blue-500', icon: FileText },
    medium: { color: 'bg-amber-500/20 text-amber-500', icon: AlertTriangle },
    high: { color: 'bg-red-500/20 text-red-500', icon: AlertTriangle },
    critical: { color: 'bg-red-600/20 text-red-600', icon: AlertTriangle }
  };

  return (
    <div className="space-y-6">
      {/* Executive Summary */}
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="border-b border-[#2d3748]">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-500" />
              Executive Summary
            </CardTitle>
            <Button
              onClick={() => setEditing(!editing)}
              variant="outline"
              size="sm"
              className="border-emerald-500/30 text-emerald-500"
            >
              {editing ? 'View Mode' : 'Edit Report'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {editing ? (
            <Textarea
              value={report.executive_summary}
              onChange={(e) => setReport({ ...report, executive_summary: e.target.value })}
              className="bg-[#1a2128] border-[#2d3748] text-white min-h-32"
            />
          ) : (
            <p className="text-gray-300 leading-relaxed">{report.executive_summary}</p>
          )}
        </CardContent>
      </Card>

      {/* Key Findings */}
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="border-b border-[#2d3748]">
          <CardTitle className="text-lg text-white">Key Findings</CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          {report.key_findings?.map((finding, idx) => {
            const config = severityConfig[finding.severity] || severityConfig.low;
            const Icon = config.icon;
            return (
              <div key={idx} className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${config.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-white">{finding.title}</h4>
                      <Badge className={config.color}>
                        {finding.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-400 mb-2">{finding.description}</p>
                    <p className="text-xs text-gray-500">Location: {finding.location}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Risk Assessment */}
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="border-b border-[#2d3748]">
          <CardTitle className="text-lg text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Risk Assessment
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-gray-400">Overall Risk Level:</span>
            <Badge className={`${
              report.risk_assessment?.overall_risk_level === 'high' ? 'bg-red-500/20 text-red-500' :
              report.risk_assessment?.overall_risk_level === 'medium' ? 'bg-amber-500/20 text-amber-500' :
              'bg-green-500/20 text-green-500'
            }`}>
              {report.risk_assessment?.overall_risk_level?.toUpperCase()}
            </Badge>
          </div>

          {report.risk_assessment?.safety_concerns?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-white mb-2">Safety Concerns:</h4>
              <ul className="space-y-1">
                {report.risk_assessment.safety_concerns.map((concern, idx) => (
                  <li key={idx} className="text-sm text-gray-400 flex items-start gap-2">
                    <span className="text-red-500 mt-1">•</span>
                    <span>{concern}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {report.risk_assessment?.urgent_repairs?.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-white mb-2">Urgent Repairs:</h4>
              <ul className="space-y-1">
                {report.risk_assessment.urgent_repairs.map((repair, idx) => (
                  <li key={idx} className="text-sm text-gray-400 flex items-start gap-2">
                    <span className="text-amber-500 mt-1">•</span>
                    <span>{repair}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="border-b border-[#2d3748]">
          <CardTitle className="text-lg text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-3">
          {report.recommendations?.map((rec, idx) => (
            <div key={idx} className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
              <div className="flex items-start gap-3">
                <Badge className={`${
                  rec.priority === 'immediate' ? 'bg-red-500/20 text-red-500' :
                  rec.priority === 'short-term' ? 'bg-amber-500/20 text-amber-500' :
                  'bg-blue-500/20 text-blue-500'
                }`}>
                  {rec.priority}
                </Badge>
                <div className="flex-1">
                  <p className="text-white mb-1">{rec.action}</p>
                  {rec.estimated_cost_range && (
                    <p className="text-xs text-gray-500">Est. Cost: {rec.estimated_cost_range}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {editing && (
        <div className="flex justify-end gap-3">
          <Button
            onClick={() => setEditing(false)}
            variant="outline"
            className="border-[#2d3748] text-gray-300"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveEdits}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            Save Changes
          </Button>
        </div>
      )}
    </div>
  );
}