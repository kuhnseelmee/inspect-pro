import React, { useState, useEffect } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  FileText, 
  AlertTriangle, 
  TrendingUp, 
  DollarSign,
  CheckCircle2,
  Loader2,
  Sparkles,
  BarChart3,
  Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function DocumentInsights() {
  const { data: insights, isLoading, error } = useQuery({
    queryKey: ['document-insights'],
    queryFn: async () => {
      const { data: result } = await dataClient.functions.invoke('getDocumentInsights', {});
      return result.insights;
    },
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  if (isLoading) {
    return (
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardContent className="p-12 text-center">
          <Loader2 className="w-12 h-12 text-emerald-500 mx-auto mb-4 animate-spin" />
          <p className="text-gray-400">Loading document insights...</p>
        </CardContent>
      </Card>
    );
  }

  if (error || !insights) {
    return (
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardContent className="p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
          <p className="text-gray-400 text-sm">Failed to load insights</p>
        </CardContent>
      </Card>
    );
  }

  const overview = insights.overview || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-emerald-500" />
          Document Intelligence
        </h2>
        <Link to={createPageUrl('Documents')}>
          <Button variant="outline" size="sm" className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10">
            View All Documents
          </Button>
        </Link>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 mb-1">Total Documents</p>
                <p className="text-2xl font-bold text-white">{overview.total_documents || 0}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 mb-1">AI Processed</p>
                <p className="text-2xl font-bold text-emerald-400">{overview.processed_documents || 0}</p>
                <Badge className="bg-emerald-500/20 text-emerald-400 text-xs mt-1">
                  {overview.processing_coverage || 0}%
                </Badge>
              </div>
              <Sparkles className="w-8 h-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 mb-1">Expiring Soon</p>
                <p className="text-2xl font-bold text-amber-400">{overview.expiring_soon || 0}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-amber-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 mb-1">Compliance Rate</p>
                <p className="text-2xl font-bold text-green-400">{overview.compliance_rate || 0}%</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Issues */}
      {insights.issues?.top_issues?.length > 0 && (
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Common Issues Detected by AI
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3">
              {insights.issues.top_issues.slice(0, 5).map((issue, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
                  <p className="text-sm text-gray-300 flex-1">{issue.issue}</p>
                  <Badge className="bg-amber-500/20 text-amber-400 ml-2">
                    {issue.count} {issue.count === 1 ? 'occurrence' : 'occurrences'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Property Compliance */}
      {insights.property_compliance?.length > 0 && (
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              Property Compliance Scores
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3">
              {insights.property_compliance.map((prop, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-300">{prop.property_name}</span>
                    <Badge className={
                      prop.compliance_score >= 90 ? 'bg-green-500/20 text-green-400' :
                      prop.compliance_score >= 70 ? 'bg-amber-500/20 text-amber-400' :
                      'bg-red-500/20 text-red-400'
                    }>
                      {Math.round(prop.compliance_score)}%
                    </Badge>
                  </div>
                  <div className="w-full bg-[#1a2128] rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        prop.compliance_score >= 90 ? 'bg-green-500' :
                        prop.compliance_score >= 70 ? 'bg-amber-500' :
                        'bg-red-500'
                      }`}
                      style={{ width: `${prop.compliance_score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      {insights.recent_activity?.length > 0 && (
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-500" />
              Recent AI Processing
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-2">
              {insights.recent_activity.map((activity, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 hover:bg-[#1a2128] rounded-lg transition-colors">
                  <div className="flex-1">
                    <p className="text-sm text-gray-300 truncate">{activity.title}</p>
                    <p className="text-xs text-gray-500">
                      {activity.processed_at && new Date(activity.processed_at).toLocaleString()}
                    </p>
                  </div>
                  <Badge className={
                    activity.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                    activity.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                    'bg-amber-500/20 text-amber-400'
                  }>
                    {activity.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
