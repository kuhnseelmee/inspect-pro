import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Settings, TrendingUp, Zap, ArrowRight, HelpCircle } from 'lucide-react';

export default function AIQuickActions({ 
  aiAnalyzedCount, 
  totalCount, 
  onOpenSettings,
  onBatchAnalyze,
  onAISearch,
  onShowGuide
}) {
  const percentAnalyzed = totalCount > 0 ? Math.round((aiAnalyzedCount / totalCount) * 100) : 0;
  const needsAnalysis = totalCount - aiAnalyzedCount;

  return (
    <Card className="bg-gradient-to-br from-purple-500/10 via-indigo-500/10 to-blue-500/10 border-purple-500/30">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              <h3 className="font-semibold text-white">AI Document Intelligence</h3>
            </div>
            <p className="text-sm text-gray-400">
              Automatic classification, entity extraction, and tag generation
            </p>
          </div>
          <Badge className="bg-purple-500/20 text-purple-400">
            {percentAnalyzed}% analyzed
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
            <p className="text-xs text-gray-400 mb-1">AI Analyzed</p>
            <p className="text-2xl font-bold text-white">{aiAnalyzedCount}</p>
          </div>
          <div className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
            <p className="text-xs text-gray-400 mb-1">Needs Analysis</p>
            <p className="text-2xl font-bold text-amber-400">{needsAnalysis}</p>
          </div>
          <div className="p-3 bg-[#1a2128] rounded-lg border border-[#2d3748]">
            <p className="text-xs text-gray-400 mb-1">Total Documents</p>
            <p className="text-2xl font-bold text-blue-400">{totalCount}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {onShowGuide && (
            <Button
              size="sm"
              variant="outline"
              onClick={onShowGuide}
              className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              How It Works
            </Button>
          )}
          {needsAnalysis > 0 && (
            <Button
              size="sm"
              onClick={onBatchAnalyze}
              className="bg-indigo-500 hover:bg-indigo-600"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Analyze {needsAnalysis} Documents
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={onOpenSettings}
            className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
          >
            <Settings className="w-4 h-4 mr-2" />
            Configure AI
          </Button>
          {aiAnalyzedCount > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={onAISearch}
              className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              AI Search
              <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          )}
        </div>

        {percentAnalyzed === 100 && (
          <div className="mt-3 p-2 bg-emerald-500/10 border border-emerald-500/30 rounded text-xs text-emerald-400 flex items-center gap-2">
            <Zap className="w-3 h-3" />
            All documents analyzed. AI search and insights are fully powered.
          </div>
        )}
      </CardContent>
    </Card>
  );
}