import React, { useState, useEffect, useCallback } from 'react';
import { data as dataClient } from '@/api/dataClient';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Loader2, 
  GitCompare, 
  AlertTriangle, 
  TrendingUp, 
  DollarSign,
  Users,
  FileText,
  ChevronRight,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import MobileDialog from '@/components/mobile/MobileDialog';

export default function DocumentComparisonDialog({ isOpen, onClose, currentDocument, previousDocument }) {
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadComparison = useCallback(async () => {
    // Check if comparison is cached
    if (currentDocument.ai_analysis?.version_comparison?.compared_with_id === previousDocument.id) {
      setComparison(currentDocument.ai_analysis.version_comparison);
      return;
    }

    setLoading(true);

    try {
      const { data: result } = await dataClient.functions.invoke('compareDocumentVersions', {
        document_id: currentDocument.id,
        previous_document_id: previousDocument.id
      });

      if (result.success) {
        setComparison(result.comparison);
      } else {
        toast.error(result.error || 'Comparison failed');
      }
    } catch (error) {
      console.error('Comparison error:', error);
      toast.error('Failed to compare documents: ' + error.message);
    } finally {
      setLoading(false);
    }
  }, [currentDocument, previousDocument]);

  useEffect(() => {
    if (isOpen && currentDocument && previousDocument) {
      loadComparison();
    }
  }, [isOpen, currentDocument, previousDocument, loadComparison]);

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'medium': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'low': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getChangeTypeIcon = (changeType) => {
    switch (changeType) {
      case 'added': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'removed': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'modified': return <GitCompare className="w-4 h-4 text-amber-500" />;
      default: return <FileText className="w-4 h-4 text-gray-500" />;
    }
  };

  if (!currentDocument || !previousDocument) return null;

  return (
    <MobileDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Document Version Comparison"
    >
      <div className="space-y-6">
        {/* Version Info */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-[#1a2128] border-[#2d3748]">
            <CardContent className="p-4">
              <p className="text-xs text-gray-500 mb-1">Previous Version</p>
              <p className="text-sm font-semibold text-white truncate">{previousDocument.title}</p>
              <p className="text-xs text-gray-400 mt-1">
                {previousDocument.created_date && format(new Date(previousDocument.created_date), 'MMM d, yyyy')}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#1a2128] border-emerald-500/30">
            <CardContent className="p-4">
              <p className="text-xs text-gray-500 mb-1">Current Version</p>
              <p className="text-sm font-semibold text-white truncate">{currentDocument.title}</p>
              <p className="text-xs text-gray-400 mt-1">
                {currentDocument.created_date && format(new Date(currentDocument.created_date), 'MMM d, yyyy')}
              </p>
            </CardContent>
          </Card>
        </div>

        {loading ? (
          <div className="py-12 text-center">
            <Loader2 className="w-12 h-12 text-emerald-500 mx-auto mb-4 animate-spin" />
            <p className="text-gray-400">Analyzing differences with AI...</p>
          </div>
        ) : comparison ? (
          <div className="space-y-6">
            {/* Overall Impact */}
            {comparison.overall_impact && (
              <Card className="bg-[#1a2128] border-[#2d3748]">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Overall Impact</span>
                    <Badge className={getImpactColor(comparison.overall_impact)}>
                      {comparison.overall_impact.toUpperCase()}
                    </Badge>
                  </div>
                  {comparison.change_summary && (
                    <p className="text-sm text-gray-300 mt-3">{comparison.change_summary}</p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Major Changes */}
            {comparison.major_changes?.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                  Major Changes
                </h3>
                <div className="space-y-3">
                  {comparison.major_changes.map((change, idx) => (
                    <Card key={idx} className="bg-[#1a2128] border-[#2d3748]">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          {getChangeTypeIcon(change.change_type)}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-xs border-[#2d3748]">
                                {change.change_type}
                              </Badge>
                              <span className="text-sm font-semibold text-white">{change.section}</span>
                            </div>
                            <p className="text-sm text-gray-400 mb-2">{change.description}</p>
                            {change.impact && (
                              <p className="text-xs text-gray-500 italic">Impact: {change.impact}</p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Financial Changes */}
            {comparison.financial_changes?.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-500" />
                  Financial Changes
                </h3>
                <div className="space-y-2">
                  {comparison.financial_changes.map((change, idx) => (
                    <Card key={idx} className="bg-[#1a2128] border-[#2d3748]">
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-400">{change.field}</span>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-gray-500">{change.old_value}</span>
                            <ChevronRight className="w-4 h-4 text-gray-600" />
                            <span className="text-emerald-400 font-semibold">{change.new_value}</span>
                          </div>
                        </div>
                        {change.impact && (
                          <p className="text-xs text-gray-500 mt-2">{change.impact}</p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Party Changes */}
            {comparison.party_changes?.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                  <Users className="w-5 h-5 text-purple-500" />
                  Party Changes
                </h3>
                <div className="space-y-2">
                  {comparison.party_changes.map((change, idx) => (
                    <Card key={idx} className="bg-[#1a2128] border-[#2d3748]">
                      <CardContent className="p-3">
                        <div className="flex items-start gap-2">
                          <Badge variant="outline" className="text-xs border-[#2d3748] mt-0.5">
                            {change.change_type}
                          </Badge>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-white">{change.party_name}</p>
                            <p className="text-xs text-gray-400 mt-1">{change.details}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Risk Implications */}
            {comparison.risk_implications?.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  Risk Implications
                </h3>
                <div className="space-y-3">
                  {comparison.risk_implications.map((risk, idx) => (
                    <Card key={idx} className="bg-[#1a2128] border-[#2d3748]">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <p className="text-sm font-semibold text-white">{risk.risk}</p>
                          <Badge className={getImpactColor(risk.severity)}>
                            {risk.severity}
                          </Badge>
                        </div>
                        {risk.recommendation && (
                          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 mt-2">
                            <p className="text-xs text-emerald-400 font-semibold mb-1">Recommendation:</p>
                            <p className="text-xs text-gray-300">{risk.recommendation}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Minor Changes */}
            {comparison.minor_changes?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Minor Changes ({comparison.minor_changes.length})
                </h3>
                <div className="space-y-1">
                  {comparison.minor_changes.slice(0, 5).map((change, idx) => (
                    <div key={idx} className="text-xs text-gray-500 flex items-start gap-2">
                      <span className="text-gray-600">•</span>
                      <span><strong>{change.section}:</strong> {change.description}</span>
                    </div>
                  ))}
                  {comparison.minor_changes.length > 5 && (
                    <p className="text-xs text-gray-600 mt-2">
                      + {comparison.minor_changes.length - 5} more minor changes
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {comparison.recommendations?.length > 0 && (
              <Card className="bg-emerald-500/10 border-emerald-500/30">
                <CardContent className="p-4">
                  <p className="text-sm font-semibold text-emerald-400 mb-2">Recommendations:</p>
                  <ul className="space-y-1">
                    {comparison.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-xs text-gray-300 flex items-start gap-2">
                        <ChevronRight className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <div className="py-8 text-center text-gray-500">
            No comparison data available
          </div>
        )}
      </div>
    </MobileDialog>
  );
}
