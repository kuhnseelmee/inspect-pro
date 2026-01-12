import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Check, 
  X, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Filter
} from 'lucide-react';

export default function BatchApprovalPanel({ 
  selectedEntities, 
  allEntities,
  onBulkApprove, 
  onBulkReject, 
  onClear,
  isProcessing 
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.7);

  const selectedData = allEntities.filter(e => selectedEntities.includes(e.id));
  
  const stats = {
    total: selectedData.length,
    highConfidence: selectedData.filter(e => e.confidence >= 0.8).length,
    mediumConfidence: selectedData.filter(e => e.confidence >= 0.6 && e.confidence < 0.8).length,
    lowConfidence: selectedData.filter(e => e.confidence < 0.6).length,
    withMatches: selectedData.filter(e => e.match_candidates?.length > 0).length,
    avgConfidence: selectedData.length > 0 
      ? (selectedData.reduce((sum, e) => sum + e.confidence, 0) / selectedData.length)
      : 0
  };

  const handleSmartApprove = () => {
    const highConfidenceIds = selectedData
      .filter(e => e.confidence >= confidenceThreshold && e.match_candidates?.length > 0)
      .map(e => e.id);
    
    if (highConfidenceIds.length === 0) {
      return;
    }
    
    onBulkApprove(highConfidenceIds);
  };

  return (
    <Card className="bg-gradient-to-r from-emerald-500/10 to-blue-500/10 border-emerald-500/30 sticky top-4 z-30">
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Check className="w-5 h-5 text-emerald-500" />
              <span className="text-white font-semibold">
                {stats.total} selected
              </span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={onClear}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              {stats.highConfidence} high confidence (≥80%)
            </Badge>
            <Badge className="bg-amber-500/20 text-amber-400">
              <AlertCircle className="w-3 h-3 mr-1" />
              {stats.mediumConfidence} medium (60-80%)
            </Badge>
            <Badge className="bg-red-500/20 text-red-400">
              <XCircle className="w-3 h-3 mr-1" />
              {stats.lowConfidence} low (&lt;60%)
            </Badge>
            <Badge className="bg-blue-500/20 text-blue-400">
              <TrendingUp className="w-3 h-3 mr-1" />
              Avg: {Math.round(stats.avgConfidence * 100)}%
            </Badge>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={() => onBulkApprove(selectedEntities)}
              disabled={isProcessing || stats.withMatches === 0}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4 mr-1" />
              )}
              Approve All ({stats.withMatches})
            </Button>
            
            <Button
              size="sm"
              onClick={handleSmartApprove}
              disabled={isProcessing || stats.highConfidence === 0}
              className="bg-blue-500 hover:bg-blue-600"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <Filter className="w-4 h-4 mr-1" />
              )}
              Approve High Conf. ({stats.highConfidence})
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => onBulkReject(selectedEntities)}
              disabled={isProcessing}
              className="border-red-500/30 text-red-400"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
              ) : (
                <XCircle className="w-4 h-4 mr-1" />
              )}
              Reject All
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-gray-400"
            >
              {showAdvanced ? 'Hide' : 'Advanced'}
            </Button>
          </div>

          {/* Advanced Options */}
          {showAdvanced && (
            <div className="pt-3 border-t border-[#2d3748]">
              <label className="text-xs text-gray-400 block mb-2">
                Confidence Threshold for Smart Approve: {Math.round(confidenceThreshold * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>
          )}

          {/* Warning for low confidence */}
          {stats.lowConfidence > 0 && (
            <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
              <p className="text-xs text-amber-400">
                {stats.lowConfidence} entit{stats.lowConfidence !== 1 ? 'ies' : 'y'} with low confidence - review before approving
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}