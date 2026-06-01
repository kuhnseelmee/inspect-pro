import React from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function AuditReportView({ isOpen, onClose, audit }) {
  const { data: auditItems = [] } = useQuery({
    queryKey: ['audit-items', audit?.id],
    queryFn: () => dataClient.entities.ComplianceAuditItem.filter({ audit_id: audit.id }),
    initialData: [],
    enabled: isOpen && !!audit
  });

  const { data: documents = [] } = useQuery({
    queryKey: ['audit-documents', audit?.id],
    queryFn: async () => {
      if (!audit?.audit_scope?.document_ids) return [];
      const docs = await dataClient.entities.Document.filter({
        id: { $in: audit.audit_scope.document_ids }
      });
      return docs;
    },
    initialData: [],
    enabled: isOpen && !!audit
  });

  if (!audit) return null;

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pass': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'fail': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'partial': return <AlertCircle className="w-5 h-5 text-amber-500" />;
      default: return <AlertTriangle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/20 text-red-500';
      case 'high': return 'bg-amber-500/20 text-amber-500';
      case 'medium': return 'bg-blue-500/20 text-blue-500';
      case 'low': return 'bg-gray-500/20 text-gray-500';
      default: return 'bg-gray-500/20 text-gray-500';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-500/20 text-red-500 border-red-500';
      case 'high': return 'bg-amber-500/20 text-amber-500 border-amber-500';
      case 'medium': return 'bg-blue-500/20 text-blue-500 border-blue-500';
      case 'low': return 'bg-gray-500/20 text-gray-500 border-gray-500';
      default: return 'bg-gray-500/20 text-gray-500 border-gray-500';
    }
  };

  return (
    <MobileDialog isOpen={isOpen} onClose={onClose} title="Compliance Audit Report">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white mb-2">{audit.audit_name}</h2>
          <p className="text-sm text-gray-400">
            Completed {format(new Date(audit.completed_at || audit.created_date), 'MMM d, yyyy • h:mm a')}
          </p>
        </div>

        <Card className="bg-[#1a2128] border-2 border-emerald-500/30">
          <CardContent className="p-6 text-center">
            <p className="text-sm text-gray-400 mb-2">Overall Compliance Score</p>
            <p className="text-5xl font-bold text-emerald-500 mb-1">
              {audit.audit_results?.overall_compliance_score || 0}%
            </p>
            <div className="grid grid-cols-3 gap-3 mt-4">
              <div>
                <p className="text-xl font-bold text-emerald-400">
                  {audit.audit_results?.requirements_passed || 0}
                </p>
                <p className="text-xs text-gray-500">Passed</p>
              </div>
              <div>
                <p className="text-xl font-bold text-red-400">
                  {audit.audit_results?.requirements_failed || 0}
                </p>
                <p className="text-xs text-gray-500">Failed</p>
              </div>
              <div>
                <p className="text-xl font-bold text-amber-400">
                  {audit.audit_results?.requirements_partial || 0}
                </p>
                <p className="text-xs text-gray-500">Partial</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {audit.key_findings && audit.key_findings.length > 0 && (
          <Card className="bg-[#1a2128] border-2 border-red-500/30">
            <CardHeader className="border-b-2 border-[#2d3748]">
              <CardTitle className="text-white text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                Critical Findings
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-3">
                {audit.key_findings.map((finding, idx) => (
                  <div key={idx} className="p-3 bg-[#0a0e14] rounded-lg border border-[#2d3748]">
                    <Badge className={getSeverityColor(finding.severity)}>
                      {finding.severity}
                    </Badge>
                    <p className="text-sm text-white mt-2">{finding.description}</p>
                    {finding.corrective_action && (
                      <div className="mt-2 p-2 bg-emerald-500/10 rounded border border-emerald-500/30">
                        <p className="text-xs font-semibold text-emerald-400 mb-1">Action:</p>
                        <p className="text-xs text-gray-300">{finding.corrective_action}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {audit.corrective_actions && audit.corrective_actions.length > 0 && (
          <Card className="bg-[#1a2128] border-2 border-[#2d3748]">
            <CardHeader className="border-b-2 border-[#2d3748]">
              <CardTitle className="text-white text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                Corrective Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-2">
                {audit.corrective_actions.slice(0, 10).map((action, idx) => (
                  <div key={idx} className="p-3 bg-[#0a0e14] rounded-lg border border-[#2d3748]">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge className={getPriorityColor(action.priority)} variant="outline">
                        {action.priority}
                      </Badge>
                      <Badge className={
                        action.status === 'completed' ? 'bg-emerald-500/20 text-emerald-500' :
                        'bg-gray-500/20 text-gray-500'
                      }>
                        {action.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-white">{action.action_description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-[#1a2128] border-2 border-[#2d3748]">
          <CardHeader className="border-b-2 border-[#2d3748]">
            <CardTitle className="text-white text-sm">Detailed Findings</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {auditItems.filter(item => item.compliance_status === 'fail' || item.compliance_status === 'partial').map((item) => {
                const doc = documents.find(d => d.id === item.document_id);
                return (
                  <div key={item.id} className="p-3 bg-[#0a0e14] rounded-lg border border-[#2d3748]">
                    <div className="flex items-start gap-2 mb-2">
                      {getStatusIcon(item.compliance_status)}
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-white">{item.requirement_name}</p>
                        {doc && (
                          <p className="text-xs text-gray-500 mt-1">Document: {doc.title}</p>
                        )}
                      </div>
                      <Badge className={getSeverityColor(item.severity)}>
                        {item.severity}
                      </Badge>
                    </div>
                    
                    {item.finding_details?.issue_description && (
                      <p className="text-sm text-gray-300 mb-2">
                        {item.finding_details.issue_description}
                      </p>
                    )}

                    {item.recommendation && (
                      <div className="mt-2 p-2 bg-emerald-500/10 rounded border border-emerald-500/30">
                        <p className="text-xs font-semibold text-emerald-400 mb-1">Recommendation:</p>
                        <p className="text-xs text-gray-300">{item.recommendation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </MobileDialog>
  );
}