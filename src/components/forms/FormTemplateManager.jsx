import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, RefreshCw, Eye } from 'lucide-react';

export default function FormTemplateManager({ templates }) {
  const getCategoryColor = (category) => {
    if (category.includes('ndis')) return 'bg-purple-500/20 text-purple-400';
    if (category.includes('property')) return 'bg-blue-500/20 text-blue-400';
    return 'bg-gray-500/20 text-gray-400';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {templates.map((template) => (
        <Card key={template.id} className="bg-[#151b23] border-[#2d3748]">
          <CardHeader className="border-b border-[#2d3748]">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-white text-sm mb-2">{template.template_name}</CardTitle>
                <Badge className={getCategoryColor(template.category)}>
                  {template.category.replace('_', ' ')}
                </Badge>
              </div>
              <Badge variant="outline" className="border-gray-500/30 text-gray-400">
                {template.version}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            <p className="text-xs text-gray-400">{template.description}</p>
            
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">Fields</span>
              <span className="text-white">{template.extraction_schema?.fields?.length || 0}</span>
            </div>

            {template.usage_stats && (
              <div className="space-y-2 pt-2 border-t border-[#2d3748]">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Uses</span>
                  <span className="text-white">{template.usage_stats.total_uses || 0}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Success Rate</span>
                  <span className="text-emerald-400">
                    {template.usage_stats.total_uses > 0
                      ? Math.round((template.usage_stats.successful_extractions / template.usage_stats.total_uses) * 100)
                      : 0}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Avg Confidence</span>
                  <span className="text-blue-400">
                    {Math.round((template.usage_stats.avg_confidence || 0) * 100)}%
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}