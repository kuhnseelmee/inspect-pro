import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, 
  FileText, 
  Tag, 
  Zap, 
  CheckCircle2, 
  ArrowRight,
  Settings,
  TrendingUp,
  X
} from 'lucide-react';

export default function AIFeatureGuide({ onClose, onOpenSettings, onStartBatchAnalysis }) {
  return (
    <Card className="bg-gradient-to-br from-purple-500/10 via-indigo-500/10 to-blue-500/10 border-purple-500/30">
      <CardHeader className="border-b border-purple-500/20">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-white">
              <Sparkles className="w-5 h-5 text-purple-500" />
              AI Document Intelligence Overview
            </CardTitle>
            <p className="text-sm text-gray-400 mt-1">
              Automatic document processing with classification, extraction, and tagging
            </p>
          </div>
          {onClose && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Feature 1: Auto-Classification */}
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-blue-500" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-white mb-1">1. Automatic Classification</h3>
            <p className="text-sm text-gray-400 mb-2">
              AI analyzes each document and suggests the correct type from 14 categories including 
              contracts, certifications, NDIS plans, service agreements, and more.
            </p>
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-500/20 text-blue-400 text-xs">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                90%+ accuracy
              </Badge>
              <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                Auto-apply at 85% confidence
              </Badge>
            </div>
          </div>
        </div>

        {/* Feature 2: Entity Extraction */}
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-white mb-1">2. Key Information Extraction</h3>
            <p className="text-sm text-gray-400 mb-2">
              Extracts critical business data in a single AI call: participant names, NDIS numbers, 
              dates, amounts, reference numbers, and key parties.
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                People & Organizations
              </Badge>
              <Badge variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                NDIS Numbers
              </Badge>
              <Badge variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                Dates & Amounts
              </Badge>
              <Badge variant="outline" className="text-xs border-[#2d3748] text-gray-400">
                Reference IDs
              </Badge>
            </div>
          </div>
        </div>

        {/* Feature 3: Tag Generation */}
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
            <Tag className="w-5 h-5 text-amber-500" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-white mb-1">3. Smart Tag Generation</h3>
            <p className="text-sm text-gray-400 mb-2">
              AI suggests 5-10 relevant tags including functional tags (urgent, renewal-required), 
              content tags (mobility-support, plan-managed), and temporal tags (2024, quarterly).
            </p>
            <div className="flex items-center gap-2">
              <Badge className="bg-amber-500/20 text-amber-400 text-xs">
                Auto-apply at 70% relevance
              </Badge>
            </div>
          </div>
        </div>

        {/* How it Works */}
        <div className="pt-4 border-t border-purple-500/20">
          <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-purple-500" />
            How It Works
          </h3>
          <ol className="space-y-2 text-sm text-gray-400">
            <li className="flex items-start gap-2">
              <span className="text-purple-500 font-bold">1.</span>
              <span>Upload a PDF document</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-500 font-bold">2.</span>
              <span>AI automatically analyzes in one unified call (fast & cost-efficient)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-500 font-bold">3.</span>
              <span>High-confidence results are auto-applied based on your settings</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-500 font-bold">4.</span>
              <span>Review and approve remaining suggestions with one click</span>
            </li>
          </ol>
        </div>

        {/* Batch Processing */}
        <div className="pt-4 border-t border-purple-500/20">
          <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            Batch Processing
          </h3>
          <p className="text-sm text-gray-400 mb-3">
            Analyze multiple existing documents at once. Perfect for processing historical documents 
            or catching up on unanalyzed files.
          </p>
          {onStartBatchAnalysis && (
            <Button
              size="sm"
              onClick={onStartBatchAnalysis}
              className="bg-indigo-500 hover:bg-indigo-600"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Start Batch Analysis
            </Button>
          )}
        </div>

        {/* Configuration */}
        <div className="pt-4 border-t border-purple-500/20">
          <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
            <Settings className="w-4 h-4 text-emerald-500" />
            Configuration Options
          </h3>
          <p className="text-sm text-gray-400 mb-3">
            Customize AI behavior with configurable thresholds, auto-apply settings, and batch limits.
          </p>
          {onOpenSettings && (
            <Button
              size="sm"
              variant="outline"
              onClick={onOpenSettings}
              className="border-emerald-500/30 text-emerald-400"
            >
              <Settings className="w-4 h-4 mr-2" />
              Open AI Settings
              <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}