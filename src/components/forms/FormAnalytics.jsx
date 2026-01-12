import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, PieChart } from 'lucide-react';

export default function FormAnalytics({ submissions, templates }) {
  // Calculate analytics
  const totalSubmissions = submissions.length;
  const avgConfidence = submissions.length > 0
    ? Math.round((submissions.reduce((sum, s) => sum + (s.confidence_score || 0), 0) / submissions.length) * 100)
    : 0;

  const successRate = submissions.length > 0
    ? Math.round((submissions.filter(s => s.submission_status === 'stored' || s.submission_status === 'extracted').length / submissions.length) * 100)
    : 0;

  // Category breakdown
  const categoryStats = submissions.reduce((acc, s) => {
    const cat = s.category || 'unknown';
    if (!acc[cat]) acc[cat] = 0;
    acc[cat]++;
    return acc;
  }, {});

  const categoryColors = {
    ndis_service: { bg: 'bg-purple-500', text: 'text-purple-500' },
    ndis_participant: { bg: 'bg-indigo-500', text: 'text-indigo-500' },
    ndis_medical: { bg: 'bg-pink-500', text: 'text-pink-500' },
    ndis_funding: { bg: 'bg-violet-500', text: 'text-violet-500' },
    property_management: { bg: 'bg-emerald-500', text: 'text-emerald-500' },
    property_lease: { bg: 'bg-blue-500', text: 'text-blue-500' },
    property_maintenance: { bg: 'bg-amber-500', text: 'text-amber-500' },
    property_compliance: { bg: 'bg-orange-500', text: 'text-orange-500' }
  };

  // Template usage
  const templateUsage = templates.map(t => ({
    name: t.template_name,
    uses: t.usage_stats?.total_uses || 0,
    success: t.usage_stats?.successful_extractions || 0,
    confidence: Math.round((t.usage_stats?.avg_confidence || 0) * 100)
  })).sort((a, b) => b.uses - a.uses);

  const topTemplates = templateUsage.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-5 h-5 text-purple-500" />
              <span className="text-sm text-gray-400">Total Templates</span>
            </div>
            <p className="text-3xl font-bold text-white">{templates.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              <span className="text-sm text-gray-400">Total Submissions</span>
            </div>
            <p className="text-3xl font-bold text-white">{totalSubmissions}</p>
          </CardContent>
        </Card>

        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <span className="text-sm text-gray-400">Success Rate</span>
            </div>
            <p className="text-3xl font-bold text-white">{successRate}%</p>
          </CardContent>
        </Card>

        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              <span className="text-sm text-gray-400">Avg Confidence</span>
            </div>
            <p className="text-3xl font-bold text-white">{avgConfidence}%</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Usage by Template */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Usage by Template</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3">
              {topTemplates.map((template, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-300">{template.name}</span>
                    <span className="text-white font-semibold">{template.uses}</span>
                  </div>
                  <div className="h-2 bg-[#1a2128] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-500"
                      style={{ width: `${(template.uses / (topTemplates[0]?.uses || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Submissions by Category */}
        <Card className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <CardTitle className="text-white">Submissions by Category</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3">
              {Object.entries(categoryStats).map(([cat, count]) => {
                const colors = categoryColors[cat] || { bg: 'bg-gray-500', text: 'text-gray-500' };
                const percent = Math.round((count / totalSubmissions) * 100);
                
                return (
                  <div key={cat} className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${colors.bg}`} />
                    <span className="text-sm text-gray-300 flex-1">{cat.replace(/_/g, ' ')}</span>
                    <span className={`text-sm font-semibold ${colors.text}`}>{percent}%</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Template Performance Table */}
      <Card className="bg-[#151b23] border-[#2d3748]">
        <CardHeader className="border-b border-[#2d3748]">
          <CardTitle className="text-white">All Template Performance</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1a2128]">
                <tr>
                  <th className="text-left text-xs text-gray-400 p-3">Template</th>
                  <th className="text-center text-xs text-gray-400 p-3">Uses</th>
                  <th className="text-center text-xs text-gray-400 p-3">Success</th>
                  <th className="text-center text-xs text-gray-400 p-3">Failed</th>
                  <th className="text-center text-xs text-gray-400 p-3">Success Rate</th>
                  <th className="text-center text-xs text-gray-400 p-3">Avg Confidence</th>
                  <th className="text-center text-xs text-gray-400 p-3">Avg Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2d3748]">
                {templateUsage.map((template, idx) => {
                  const successRate = template.uses > 0
                    ? Math.round((template.success / template.uses) * 100)
                    : 0;
                  
                  return (
                    <tr key={idx} className="hover:bg-[#1a2128]">
                      <td className="p-3 text-sm text-white">{template.name}</td>
                      <td className="p-3 text-sm text-center text-white">{template.uses}</td>
                      <td className="p-3 text-sm text-center text-green-400">{template.success}</td>
                      <td className="p-3 text-sm text-center text-red-400">{template.uses - template.success}</td>
                      <td className="p-3 text-sm text-center text-white">{successRate}%</td>
                      <td className="p-3 text-sm text-center text-white">{template.confidence}%</td>
                      <td className="p-3 text-sm text-center text-gray-400">
                        {templates.find(t => t.template_name === template.name)?.usage_stats?.avg_processing_time_ms
                          ? `${Math.round(templates.find(t => t.template_name === template.name).usage_stats.avg_processing_time_ms)}ms`
                          : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}