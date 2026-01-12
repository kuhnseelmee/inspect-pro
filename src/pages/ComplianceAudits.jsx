import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { data as dataClient } from '@/api/dataClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Shield,
  Plus,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  BarChart3,
  Settings,
  Play,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import RunAuditDialog from '../components/compliance/RunAuditDialog';
import AuditReportView from '../components/compliance/AuditReportView';
import ComplianceTrendsChart from '../components/compliance/ComplianceTrendsChart';
import ComplianceChecklistManager from '../components/compliance/ComplianceChecklistManager';

export default function ComplianceAudits() {
  const [selectedAudit, setSelectedAudit] = useState(null);
  const [isRunAuditOpen, setIsRunAuditOpen] = useState(false);
  const [isReportViewOpen, setIsReportViewOpen] = useState(false);
  const [isChecklistManagerOpen, setIsChecklistManagerOpen] = useState(false);
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();

  // Fetch audits
  const { data: audits = [], isLoading } = useQuery({
    queryKey: ['compliance-audits'],
    queryFn: () => dataClient.entities.ComplianceAudit.list('-created_date'),
    initialData: [],
    refetchInterval: 15000 // Auto-refresh every 15 seconds for progress updates
  });

  // Fetch checklists
  const { data: checklists = [] } = useQuery({
    queryKey: ['compliance-checklists'],
    queryFn: () => dataClient.entities.ComplianceChecklist.list(),
    initialData: []
  });

  const handleViewReport = (audit) => {
    setSelectedAudit(audit);
    setIsReportViewOpen(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-emerald-500/20 text-emerald-500';
      case 'in_progress': return 'bg-blue-500/20 text-blue-500';
      case 'failed': return 'bg-red-500/20 text-red-500';
      default: return 'bg-gray-500/20 text-gray-500';
    }
  };

  const getComplianceColor = (score) => {
    if (score >= 90) return 'text-emerald-500';
    if (score >= 70) return 'text-blue-500';
    if (score >= 50) return 'text-amber-500';
    return 'text-red-500';
  };

  // Calculate summary statistics
  const stats = React.useMemo(() => {
    const completedAudits = audits.filter(a => a.status === 'completed');
    const avgScore = completedAudits.length > 0
      ? Math.round(completedAudits.reduce((sum, a) => sum + (a.audit_results?.overall_compliance_score || 0), 0) / completedAudits.length)
      : 0;
    const criticalIssues = completedAudits.reduce((sum, a) => sum + (a.audit_results?.critical_issues_count || 0), 0);
    const activeIssues = completedAudits.reduce((sum, a) => {
      const actions = a.corrective_actions || [];
      return sum + actions.filter(action => action.status === 'pending').length;
    }, 0);

    return { completedAudits: completedAudits.length, avgScore, criticalIssues, activeIssues };
  }, [audits]);

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0e14] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e14] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <Shield className="w-8 h-8 text-emerald-500" />
              Compliance Audits
            </h1>
            <p className="text-gray-400">AI-driven automated compliance monitoring and auditing</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setIsChecklistManagerOpen(true)}
              variant="outline"
              className="border-2 border-blue-500/50 text-blue-500 hover:bg-blue-500/10"
            >
              <Settings className="w-4 h-4 mr-2" />
              Manage Checklists
            </Button>
            <Button
              onClick={() => setIsRunAuditOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Run Audit
            </Button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-[#151b23] border-2 border-emerald-500/30">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-semibold mb-1">Avg Compliance</p>
                  <p className={`text-2xl font-bold ${getComplianceColor(stats.avgScore)}`}>
                    {stats.avgScore}%
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-emerald-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-2 border-blue-500/30">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-semibold mb-1">Total Audits</p>
                  <p className="text-2xl font-bold text-blue-400">{stats.completedAudits}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-2 border-red-500/30">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-semibold mb-1">Critical Issues</p>
                  <p className="text-2xl font-bold text-red-400">{stats.criticalIssues}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#151b23] border-2 border-amber-500/30">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-semibold mb-1">Active Actions</p>
                  <p className="text-2xl font-bold text-amber-400">{stats.activeIssues}</p>
                </div>
                <Clock className="w-8 h-8 text-amber-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Compliance Trends */}
        <Card className="bg-[#151b23] border-2 border-[#2d3748]">
          <CardHeader className="border-b-2 border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-500" />
              Compliance Trends Over Time
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ComplianceTrendsChart audits={audits} />
          </CardContent>
        </Card>

        {/* Audit History */}
        <Card className="bg-[#151b23] border-2 border-[#2d3748]">
          <CardHeader className="border-b-2 border-[#2d3748]">
            <CardTitle className="text-white">Audit History</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {audits.length === 0 ? (
              <div className="text-center py-12">
                <Shield className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 mb-2">No audits run yet</p>
                <Button onClick={() => setIsRunAuditOpen(true)} variant="outline">
                  <Play className="w-4 h-4 mr-2" />
                  Run Your First Audit
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {audits.map((audit) => (
                  <div
                    key={audit.id}
                    className="p-4 bg-[#1a2128] rounded-lg border-2 border-[#2d3748] hover:border-emerald-500/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-white mb-1">{audit.audit_name}</h3>
                        <p className="text-sm text-gray-400">
                          {format(new Date(audit.created_date), 'MMM d, yyyy • h:mm a')}
                        </p>
                      </div>
                      <Badge className={getStatusColor(audit.status)}>
                        {audit.status}
                      </Badge>
                    </div>

                    {audit.status === 'in_progress' && audit.progress && (
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                          <span>Processing...</span>
                          <span>{audit.progress.percentage}%</span>
                        </div>
                        <div className="w-full bg-[#0a0e14] rounded-full h-2">
                          <div 
                            className="bg-emerald-500 h-2 rounded-full transition-all"
                            style={{ width: `${audit.progress.percentage}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {audit.status === 'completed' && audit.audit_results && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                        <div className="text-center p-2 bg-[#0a0e14] rounded">
                          <p className={`text-xl font-bold ${getComplianceColor(audit.audit_results.overall_compliance_score)}`}>
                            {audit.audit_results.overall_compliance_score}%
                          </p>
                          <p className="text-xs text-gray-500">Compliance</p>
                        </div>
                        <div className="text-center p-2 bg-[#0a0e14] rounded">
                          <p className="text-xl font-bold text-emerald-400">
                            {audit.audit_results.requirements_passed}
                          </p>
                          <p className="text-xs text-gray-500">Passed</p>
                        </div>
                        <div className="text-center p-2 bg-[#0a0e14] rounded">
                          <p className="text-xl font-bold text-red-400">
                            {audit.audit_results.requirements_failed}
                          </p>
                          <p className="text-xs text-gray-500">Failed</p>
                        </div>
                        <div className="text-center p-2 bg-[#0a0e14] rounded">
                          <p className="text-xl font-bold text-amber-400">
                            {audit.audit_results.critical_issues_count}
                          </p>
                          <p className="text-xs text-gray-500">Critical</p>
                        </div>
                      </div>
                    )}

                    {audit.status === 'completed' && (
                      <Button
                        onClick={() => handleViewReport(audit)}
                        variant="outline"
                        size="sm"
                        className="w-full border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Full Report
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <RunAuditDialog
        isOpen={isRunAuditOpen}
        onClose={() => setIsRunAuditOpen(false)}
        checklists={checklists}
      />

      <AuditReportView
        isOpen={isReportViewOpen}
        onClose={() => setIsReportViewOpen(false)}
        audit={selectedAudit}
      />

      <ComplianceChecklistManager
        isOpen={isChecklistManagerOpen}
        onClose={() => setIsChecklistManagerOpen(false)}
      />
    </div>
  );
}