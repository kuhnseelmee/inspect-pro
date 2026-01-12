import React, { useState } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  Calendar,
  DollarSign,
  Users,
  XCircle,
  Loader2,
  RefreshCw,
  Wrench,
  Plus
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import MobileSelect from '@/components/mobile/MobileSelect';

export default function AIDocumentAnalysis({ document, onReanalyze }) {
  const analysis = document?.ai_analysis;
  const queryClient = useQueryClient();
  const [creatingWorkOrder, setCreatingWorkOrder] = useState(null);
  const [workOrderNotes, setWorkOrderNotes] = useState('');

  const createWorkOrderMutation = useMutation({
    mutationFn: async ({ issue, propertyId }) => {
      const workOrderData = {
        title: issue.description?.substring(0, 100) || 'Issue from document analysis',
        description: `${issue.description}\n\nDetected from document: ${document.title}\nAI Reasoning: ${issue.reasoning || 'N/A'}${workOrderNotes ? '\n\nAdditional Notes: ' + workOrderNotes : ''}`,
        property_id: propertyId,
        category: issue.suggested_category || 'general_maintenance',
        priority: issue.suggested_priority || 'medium',
        status: 'draft',
        document_ids: [document.id]
      };
      return await dataClient.entities.WorkOrder.create(workOrderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workOrders'] });
      toast.success('Work order created from AI-detected issue');
      setCreatingWorkOrder(null);
      setWorkOrderNotes('');
    },
    onError: (error) => {
      toast.error('Failed to create work order: ' + error.message);
    }
  });

  if (!document?.ai_enabled) {
    return null;
  }

  if (analysis?.extraction_status === 'processing') {
    return (
      <Card className="bg-[#151b23] border-purple-500/30">
        <CardContent className="p-6 text-center">
          <Loader2 className="w-8 h-8 text-purple-500 mx-auto mb-3 animate-spin" />
          <p className="text-gray-400 text-sm">AI is analyzing document...</p>
        </CardContent>
      </Card>
    );
  }

  if (analysis?.extraction_status === 'failed') {
    return (
      <Card className="bg-red-500/10 border-red-500/30">
        <CardContent className="p-6 text-center">
          <XCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
          <p className="text-red-400 text-sm mb-3">AI analysis failed</p>
          {onReanalyze && (
            <Button
              onClick={onReanalyze}
              size="sm"
              variant="outline"
              className="border-red-500/30 text-red-400"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry Analysis
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  if (analysis?.extraction_status !== 'completed') {
    return null;
  }

  const severityConfig = {
    critical: { color: 'bg-red-500/20 text-red-400', icon: AlertTriangle },
    high: { color: 'bg-orange-500/20 text-orange-400', icon: AlertTriangle },
    medium: { color: 'bg-amber-500/20 text-amber-400', icon: AlertTriangle },
    low: { color: 'bg-blue-500/20 text-blue-400', icon: AlertTriangle }
  };

  return (
    <div className="space-y-4">
      {/* AI Summary */}
      <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20">
        <CardHeader className="border-b border-purple-500/20">
          <CardTitle className="text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            AI Analysis
            <Badge className="bg-purple-500/20 text-purple-400 ml-auto">
              {Math.round((analysis.confidence_score || 0) * 100)}% Confidence
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          {analysis.summary && (
            <div>
              <h4 className="text-sm font-semibold text-gray-300 mb-2">Summary</h4>
              <p className="text-gray-300 leading-relaxed">{analysis.summary}</p>
            </div>
          )}

          {analysis.suggested_category && (
            <div className={`p-3 rounded ${
              analysis.category_confidence >= 0.7 && analysis.suggested_category === document.document_type
                ? 'bg-green-500/10 border border-green-500/30'
                : 'bg-blue-500/10 border border-blue-500/30'
            }`}>
              <p className={`text-sm ${
                analysis.category_confidence >= 0.7 && analysis.suggested_category === document.document_type
                  ? 'text-green-400'
                  : 'text-blue-400'
              }`}>
                {analysis.category_confidence >= 0.7 && analysis.suggested_category === document.document_type ? (
                  <>✅ AI auto-categorized as <strong>{analysis.suggested_category}</strong></>
                ) : (
                  <>💡 AI suggests category: <strong>{analysis.suggested_category}</strong></>
                )}
                {' '}({Math.round((analysis.category_confidence || 0) * 100)}% confident)
              </p>
            </div>
          )}

          {analysis.analyzed_at && (() => {
            try {
              const date = new Date(analysis.analyzed_at);
              if (!isNaN(date.getTime())) {
                return (
                  <p className="text-xs text-gray-500">
                    Analyzed {format(date, 'MMM d, yyyy h:mm a')}
                  </p>
                );
              }
            } catch {}
            return null;
          })()}
        </CardContent>
      </Card>

      {/* Potential Issues */}
      {analysis.potential_issues?.length > 0 && (
        <Card className="bg-[#151b23] border-red-500/30">
          <CardHeader className="border-b border-red-500/30 bg-red-500/5">
            <CardTitle className="text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Potential Issues ({analysis.potential_issues.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3">
            {analysis.potential_issues.map((issue, idx) => {
              const severity = severityConfig[issue.severity] || severityConfig.medium;
              const SeverityIcon = severity.icon;
              return (
                <div key={idx} className="p-4 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                  <div className="flex items-start gap-3">
                    <SeverityIcon className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-white">{issue.issue}</h4>
                        <Badge className={severity.color + ' text-xs'}>
                          {issue.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-400">{issue.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Missing Details */}
      {analysis.missing_details?.length > 0 && (
        <Card className="bg-[#151b23] border-amber-500/30">
          <CardHeader className="border-b border-amber-500/30 bg-amber-500/5">
            <CardTitle className="text-white flex items-center gap-2 text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Missing Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <ul className="space-y-2">
              {analysis.missing_details.map((detail, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="text-amber-500 mt-0.5">•</span>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Extracted Information Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Dates */}
        {analysis.extracted_dates && typeof analysis.extracted_dates === 'object' && Object.keys(analysis.extracted_dates).some(k => analysis.extracted_dates[k]) && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="pb-3 border-b border-[#2d3748]">
              <CardTitle className="text-white text-sm flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-500" />
                Extracted Dates
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-2 text-sm">
              {analysis.extracted_dates.issue_date && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Issue Date:</span>
                  <span className="text-white">{analysis.extracted_dates.issue_date}</span>
                </div>
              )}
              {analysis.extracted_dates.expiry_date && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Expiry Date:</span>
                  <span className="text-white">{analysis.extracted_dates.expiry_date}</span>
                </div>
              )}
              {analysis.extracted_dates.effective_date && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Effective Date:</span>
                  <span className="text-white">{analysis.extracted_dates.effective_date}</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Amounts */}
        {analysis.extracted_amounts?.length > 0 && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="pb-3 border-b border-[#2d3748]">
              <CardTitle className="text-white text-sm flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                Financial Amounts
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-2 text-sm">
              {analysis.extracted_amounts.map((amount, idx) => (
                <div key={idx} className="flex justify-between">
                  <span className="text-gray-400">{amount.description}:</span>
                  <span className="text-emerald-400 font-mono">
                    {amount.currency} ${amount.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Parties */}
        {analysis.extracted_parties?.length > 0 && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="pb-3 border-b border-[#2d3748]">
              <CardTitle className="text-white text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-500" />
                Parties Involved
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              {analysis.extracted_parties.map((party, idx) => (
                <div key={idx} className="text-sm">
                  <p className="font-medium text-white">{party.name}</p>
                  <p className="text-xs text-gray-400">{party.role}</p>
                  {party.contact && (
                    <p className="text-xs text-gray-500">{party.contact}</p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Key Entities */}
        {analysis.key_entities?.length > 0 && (
          <Card className="bg-[#151b23] border-[#2d3748]">
            <CardHeader className="pb-3 border-b border-[#2d3748]">
              <CardTitle className="text-white text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-500" />
                Key Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="flex flex-wrap gap-2">
                {analysis.key_entities.slice(0, 10).map((entity, idx) => (
                  <Badge key={idx} className="bg-blue-500/20 text-blue-400 text-xs">
                    {entity.type}: {entity.value}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}